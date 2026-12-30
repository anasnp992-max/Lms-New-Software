import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/api-auth';
import {
  checkCertificateEligibility,
  evaluateQuizSubmission,
  generateVerificationCode,
} from '@/lib/domain-rules';
import { appendAuditLog, writeDb } from '@/lib/store';

const StudentActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('complete_lesson'),
    day: z.number().int().min(1).max(10),
  }),
  z.object({
    action: z.literal('complete_challenge'),
    day: z.number().int().min(1).max(10),
  }),
  z.object({
    action: z.literal('complete_video_lesson'),
    day: z.number().int().min(1).max(10),
    watchPercent: z.number().int().min(0).max(100),
  }),
  z.object({
    action: z.literal('save_video_note'),
    day: z.number().int().min(1).max(10),
    notes: z.string().max(2000),
  }),
  z.object({
    action: z.literal('submit_quiz'),
    day: z.number().int().min(1).max(10),
    answers: z.array(z.number().int().min(0).max(5)).min(1).max(10),
  }),
  z.object({
    action: z.literal('complete_vr_mission'),
    missionId: z.string().min(2).max(50),
    score: z.number().int().min(0).max(100),
    xpReward: z.number().int().min(10).max(300),
  }),
  z.object({
    action: z.literal('update_age_level'),
    ageLevel: z.enum(['level1', 'level2', 'level3']),
  }),
  z.object({
    action: z.literal('toggle_parent_consent'),
    studentId: z.string().optional(),
    approved: z.boolean(),
  }),
  z.object({
    action: z.literal('claim_certificate'),
  }),
]);

export async function POST(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  try {
    const body = await req.json();
    const parsed = StudentActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid student action payload' }, { status: 400 });
    }

    const data = parsed.data;

    if (data.action === 'toggle_parent_consent') {
      const targetId =
        user.role === 'parent'
          ? user.childUserId
          : user.role === 'student'
            ? user.id
            : data.studentId;
      const targetUser = db.users.find(
        (u) => u.id === targetId && (user.role === 'super_admin' || u.schoolId === user.schoolId)
      );
      if (!targetUser) {
        return NextResponse.json({ error: 'Student account not found' }, { status: 404 });
      }
      targetUser.parentConsentApproved = data.approved;
      appendAuditLog(db, {
        schoolId: targetUser.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'PARENT_CONSENT_UPDATED',
        details: `Set AI voice parent consent to ${data.approved} for ${targetUser.name.en}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, parentConsentApproved: targetUser.parentConsentApproved });
    }

    if (user.role !== 'student' || !user.schoolId) {
      return NextResponse.json(
        { error: 'Only student accounts can record student progress' },
        { status: 403 }
      );
    }

    if (data.action === 'update_age_level') {
      user.ageLevel = data.ageLevel;
      writeDb(db);
      return NextResponse.json({ ok: true, ageLevel: user.ageLevel });
    }

    if (data.action === 'complete_vr_mission') {
      const existing = db.vrProgress.find(
        (v) => v.studentId === user.id && v.missionId === data.missionId
      );
      let xpAdded = 0;
      if (existing) {
        existing.score = Math.max(existing.score, data.score);
        existing.completed = true;
        existing.completedAt = new Date().toISOString();
      } else {
        db.vrProgress.push({
          id: `vrp-${crypto.randomBytes(4).toString('hex')}`,
          schoolId: user.schoolId,
          studentId: user.id,
          missionId: data.missionId,
          score: data.score,
          completed: true,
          completedAt: new Date().toISOString(),
        });
        xpAdded = data.xpReward;
        user.xp += xpAdded;
      }
      if (!user.badges.includes('vr_voyager')) {
        user.badges.push('vr_voyager');
      }
      writeDb(db);
      return NextResponse.json({ ok: true, xpAdded, totalXp: user.xp, badges: user.badges });
    }

    if (data.action === 'claim_certificate') {
      const studentProg = db.progress.filter((p) => p.studentId === user.id);
      const vProjs = db.virtualProjects.filter((p) => p.studentId === user.id);
      const tProjs = db.teamProjects.filter((p) => p.studentId === user.id);
      const eligibility = checkCertificateEligibility(studentProg, vProjs, tProjs, 3, 1);

      if (!eligibility.eligible) {
        return NextResponse.json(
          { error: eligibility.reason.en, eligibility },
          { status: 400 }
        );
      }

      const existingCert = db.certificates.find((c) => c.studentId === user.id);
      if (existingCert) {
        return NextResponse.json({ ok: true, certificate: existingCert });
      }

      const school = db.schools.find((s) => s.id === user.schoolId);
      const cert = {
        id: `cert-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: user.schoolId,
        studentId: user.id,
        studentName: user.name,
        schoolName: school?.name ?? { ar: 'أكاديمية فينتريك', en: 'Fyntric Academy' },
        courseName: {
          ar: 'برنامج الذكاء الاصطناعي والروبوتات البشرية المعتمد',
          en: 'Certified AI & Humanoid Robotics Program',
        },
        ageLevel: user.ageLevel ?? 'level2',
        certificateNumber: `FYN-${school?.country ?? 'EG'}-2026-${String(db.certificates.length + 42).padStart(4, '0')}`,
        verificationCode: generateVerificationCode(user.id, user.schoolId, 2026),
        issuedAt: new Date().toISOString().slice(0, 10),
        totalXp: user.xp,
        completedDays: eligibility.completedDaysCount,
      };
      db.certificates.push(cert);
      appendAuditLog(db, {
        schoolId: user.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'CERTIFICATE_ISSUED',
        details: `Issued bilingual certificate ${cert.certificateNumber}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, certificate: cert });
    }

    // Curriculum day actions
    const lesson = db.curriculum.find((c) => c.day === data.day);
    if (!lesson) {
      return NextResponse.json({ error: 'Curriculum day not found' }, { status: 404 });
    }

    let record = db.progress.find(
      (p) => p.studentId === user.id && p.day === data.day
    );
    if (!record) {
      record = {
        id: `prog-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: user.schoolId,
        studentId: user.id,
        day: data.day,
        lessonCompleted: false,
        challengeCompleted: false,
        quizScore: null,
        quizPassed: false,
        xpEarned: 0,
        updatedAt: new Date().toISOString(),
      };
      db.progress.push(record);
    }

    let xpAdded = 0;
    let evaluation = null;

    if (data.action === 'complete_lesson') {
      if (!record.lessonCompleted) {
        record.lessonCompleted = true;
        xpAdded = Math.round(lesson.xpReward * 0.4);
        record.xpEarned += xpAdded;
        user.xp += xpAdded;
      }
      if (data.day === 1 && !user.badges.includes('ai_pioneer')) {
        user.badges.push('ai_pioneer');
      }
    } else if (data.action === 'complete_challenge') {
      if (!record.challengeCompleted) {
        record.challengeCompleted = true;
        xpAdded = lesson.practicalChallenge.xpReward;
        record.xpEarned += xpAdded;
        user.xp += xpAdded;
      }
      if (data.day === 3 && !user.badges.includes('vision_master')) {
        user.badges.push('vision_master');
      }
    } else if (data.action === 'complete_video_lesson') {
      record.videoWatchPercent = Math.max(
        record.videoWatchPercent ?? 0,
        data.watchPercent
      );
      if (!record.videoCompleted) {
        record.videoCompleted = true;
        xpAdded = lesson.videoLesson?.xpReward ?? 30;
        record.xpEarned += xpAdded;
        user.xp += xpAdded;
      }
    } else if (data.action === 'save_video_note') {
      record.videoNotes = data.notes.trim();
    } else if (data.action === 'submit_quiz') {
      evaluation = evaluateQuizSubmission(lesson.quiz, data.answers, lesson.xpReward);
      const prevPassed = record.quizPassed;
      record.quizScore = Math.max(record.quizScore ?? 0, evaluation.scorePercent);
      record.quizPassed = prevPassed || evaluation.passed;
      if (evaluation.passed && !prevPassed) {
        record.lessonCompleted = true;
        xpAdded = evaluation.xpAwarded;
        record.xpEarned += xpAdded;
        user.xp += xpAdded;
      }
    }

    record.updatedAt = new Date().toISOString();
    writeDb(db);

    return NextResponse.json({
      ok: true,
      progress: record,
      evaluation,
      xpAdded,
      totalXp: user.xp,
      badges: user.badges,
    });
  } catch (err) {
    console.error('Student progress error:', err);
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}
