import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/api-auth';
import {
  canAccessTenantResource,
  checkCertificateEligibility,
  generateVerificationCode,
  hasPermission,
} from '@/lib/domain-rules';
import { appendAuditLog, writeDb } from '@/lib/store';

const TeacherActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle_day_unlock'),
    classId: z.string().min(2),
    day: z.number().int().min(1).max(10),
    unlocked: z.boolean(),
  }),
  z.object({
    action: z.literal('record_attendance'),
    classId: z.string().min(2),
    studentId: z.string().min(2),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: z.enum(['present', 'late', 'absent']),
  }),
  z.object({
    action: z.literal('issue_certificate'),
    studentId: z.string().min(2),
  }),
]);

export async function POST(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  if (!hasPermission(user.role, 'manage_class')) {
    return NextResponse.json(
      { error: 'Forbidden: Teacher or admin privileges required' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = TeacherActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid teacher action payload' }, { status: 400 });
    }

    const data = parsed.data;

    if (data.action === 'toggle_day_unlock') {
      const classroom = db.classrooms.find((c) => c.id === data.classId);
      if (!classroom) {
        return NextResponse.json({ error: 'Classroom not found' }, { status: 404 });
      }
      if (!canAccessTenantResource(user, classroom.schoolId)) {
        return NextResponse.json({ error: 'Forbidden: Cross-tenant access blocked' }, { status: 403 });
      }

      const set = new Set(classroom.unlockedDays);
      if (data.unlocked) set.add(data.day);
      else set.delete(data.day);
      classroom.unlockedDays = Array.from(set).sort((a, b) => a - b);

      appendAuditLog(db, {
        schoolId: classroom.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'LESSON_UNLOCK_UPDATED',
        details: `${data.unlocked ? 'Unlocked' : 'Locked'} Day ${data.day} for ${classroom.name.en}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, classroom });
    }

    if (data.action === 'record_attendance') {
      const student = db.users.find((u) => u.id === data.studentId && u.role === 'student');
      if (!student || !canAccessTenantResource(user, student.schoolId)) {
        return NextResponse.json({ error: 'Student not found in your school' }, { status: 404 });
      }

      const existing = db.attendance.find(
        (a) => a.studentId === data.studentId && a.date === data.date
      );
      if (existing) {
        existing.status = data.status;
        existing.recordedBy = user.id;
      } else {
        db.attendance.unshift({
          id: `att-${crypto.randomBytes(4).toString('hex')}`,
          schoolId: student.schoolId!,
          classId: data.classId,
          studentId: data.studentId,
          date: data.date,
          status: data.status,
          recordedBy: user.id,
        });
      }

      appendAuditLog(db, {
        schoolId: student.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'ATTENDANCE_RECORDED',
        details: `Marked ${student.name.en} as ${data.status} on ${data.date}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true });
    }

    if (data.action === 'issue_certificate') {
      const student = db.users.find((u) => u.id === data.studentId && u.role === 'student');
      if (!student || !student.schoolId || !canAccessTenantResource(user, student.schoolId)) {
        return NextResponse.json({ error: 'Student not found in your school' }, { status: 404 });
      }

      const studentProg = db.progress.filter((p) => p.studentId === student.id);
      const vProjs = db.virtualProjects.filter((p) => p.studentId === student.id);
      const tProjs = db.teamProjects.filter((p) => p.studentId === student.id);
      const eligibility = checkCertificateEligibility(studentProg, vProjs, tProjs, 3, 1);

      if (!eligibility.eligible) {
        return NextResponse.json(
          { error: eligibility.reason.en, eligibility },
          { status: 400 }
        );
      }

      const existing = db.certificates.find((c) => c.studentId === student.id);
      if (existing) {
        return NextResponse.json({ ok: true, certificate: existing });
      }

      const school = db.schools.find((s) => s.id === student.schoolId);
      const cert = {
        id: `cert-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: student.schoolId,
        studentId: student.id,
        studentName: student.name,
        schoolName: school?.name ?? { ar: 'أكاديمية فينتريك', en: 'Fyntric Academy' },
        courseName: {
          ar: 'برنامج الذكاء الاصطناعي والروبوتات البشرية المعتمد',
          en: 'Certified AI & Humanoid Robotics Program',
        },
        ageLevel: student.ageLevel ?? 'level2',
        certificateNumber: `FYN-${school?.country ?? 'EG'}-2026-${String(db.certificates.length + 42).padStart(4, '0')}`,
        verificationCode: generateVerificationCode(student.id, student.schoolId, 2026),
        issuedAt: new Date().toISOString().slice(0, 10),
        totalXp: student.xp,
        completedDays: eligibility.completedDaysCount,
      };
      db.certificates.push(cert);
      appendAuditLog(db, {
        schoolId: student.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'CERTIFICATE_ISSUED_BY_TEACHER',
        details: `Issued verified bilingual certificate for ${student.name.en}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, certificate: cert });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    console.error('Teacher action error:', err);
    return NextResponse.json({ error: 'Teacher action failed' }, { status: 500 });
  }
}
