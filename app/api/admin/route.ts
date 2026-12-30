import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/api-auth';
import { hashPassword } from '@/lib/auth';
import {
  canAccessTenantResource,
  hasPermission,
  parseSafeVideoUrl,
} from '@/lib/domain-rules';
import { appendAuditLog, writeDb } from '@/lib/store';
import { resolveVideoLesson } from '@/lib/video-lessons-data';

const AdminActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('add_school_member'),
    schoolId: z.string().min(2),
    role: z.enum(['student', 'teacher']),
    nameAr: z.string().min(2).max(80),
    nameEn: z.string().min(2).max(80),
    email: z.string().email().max(120),
    ageLevel: z.enum(['level1', 'level2', 'level3']).optional(),
    classId: z.string().optional(),
  }),
  z.object({
    action: z.literal('create_classroom'),
    schoolId: z.string().min(2),
    nameAr: z.string().min(2).max(100),
    nameEn: z.string().min(2).max(100),
    ageLevel: z.enum(['level1', 'level2', 'level3']),
    teacherId: z.string().min(2),
    scheduleAr: z.string().min(2).max(100),
    scheduleEn: z.string().min(2).max(100),
  }),
  z.object({
    action: z.literal('register_school'),
    nameAr: z.string().min(2).max(120),
    nameEn: z.string().min(2).max(120),
    country: z.enum(['EG', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM']),
    cityAr: z.string().min(2).max(80),
    cityEn: z.string().min(2).max(80),
    plan: z.enum(['pilot', 'school_monthly', 'school_annual', 'enterprise_gcc']),
    billingCycle: z.enum(['monthly', 'annual']),
    currency: z.enum(['EGP', 'SAR', 'AED', 'USD']),
    monthlyFee: z.number().positive(),
    maxStudents: z.number().int().min(10).max(5000),
  }),
  z.object({
    action: z.literal('update_school_status'),
    schoolId: z.string().min(2),
    status: z.enum(['active', 'pending', 'suspended']),
    plan: z.enum(['pilot', 'school_monthly', 'school_annual', 'enterprise_gcc']).optional(),
  }),
  z.object({
    action: z.literal('generate_invoice'),
    schoolId: z.string().min(2),
    periodLabelAr: z.string().min(2).max(100),
    periodLabelEn: z.string().min(2).max(100),
  }),
  z.object({
    action: z.literal('update_cms_lesson'),
    day: z.number().int().min(1).max(10),
    titleAr: z.string().min(3).max(140),
    titleEn: z.string().min(3).max(140),
    subtitleAr: z.string().min(3).max(200),
    subtitleEn: z.string().min(3).max(200),
    introLevel1Ar: z.string().min(5).max(500),
    introLevel1En: z.string().min(5).max(500),
    xpReward: z.number().int().min(50).max(500),
    published: z.boolean(),
    scheduledDate: z.string().optional(),
    videoTitleAr: z.string().max(180).optional(),
    videoTitleEn: z.string().max(180).optional(),
    videoUrl: z.string().max(500).optional(),
  }),
]);

export async function POST(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;

  try {
    const body = await req.json();
    const parsed = AdminActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid admin request fields' }, { status: 400 });
    }

    const data = parsed.data;

    if (data.action === 'add_school_member') {
      if (!hasPermission(user.role, 'manage_school') || !canAccessTenantResource(user, data.schoolId)) {
        return NextResponse.json({ error: 'Forbidden: School admin access required for your tenant' }, { status: 403 });
      }
      const normalized = data.email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
        return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
      }
      const { hash, salt } = hashPassword('FyntricMember2026!');
      const member = {
        id: `user-${data.role}-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: data.schoolId,
        role: data.role,
        name: { ar: data.nameAr.trim(), en: data.nameEn.trim() },
        email: normalized,
        passwordHash: hash,
        passwordSalt: salt,
        ageLevel: data.role === 'student' ? (data.ageLevel ?? 'level2') : undefined,
        classId: data.role === 'student' ? data.classId : undefined,
        xp: data.role === 'student' ? 50 : 0,
        badges: data.role === 'student' ? ['ai_pioneer'] : [],
        parentConsentApproved: true,
        preferredLocale: 'ar' as const,
        createdAt: new Date().toISOString(),
      };
      db.users.push(member);
      appendAuditLog(db, {
        schoolId: data.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'SCHOOL_MEMBER_ADDED',
        details: `Added ${data.role} ${member.name.en} to school`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, memberId: member.id }, { status: 201 });
    }

    if (data.action === 'create_classroom') {
      if (!hasPermission(user.role, 'manage_school') || !canAccessTenantResource(user, data.schoolId)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      const classroom = {
        id: `class-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: data.schoolId,
        name: { ar: data.nameAr.trim(), en: data.nameEn.trim() },
        ageLevel: data.ageLevel,
        teacherId: data.teacherId,
        unlockedDays: [1, 2, 3],
        schedule: { ar: data.scheduleAr.trim(), en: data.scheduleEn.trim() },
      };
      db.classrooms.push(classroom);
      appendAuditLog(db, {
        schoolId: data.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'CLASSROOM_CREATED',
        details: `Created classroom ${classroom.name.en}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, classroom }, { status: 201 });
    }

    // Super Admin exclusive actions
    if (!hasPermission(user.role, 'manage_all_tenants')) {
      return NextResponse.json(
        { error: 'Forbidden: Platform Super Administrator access required' },
        { status: 403 }
      );
    }

    if (data.action === 'register_school') {
      const gatewayMap = {
        EG: 'paymob_eg',
        SA: 'moyasar_sa',
        AE: 'telr_gcc',
        QA: 'telr_gcc',
        KW: 'telr_gcc',
        BH: 'telr_gcc',
        OM: 'telr_gcc',
      } as const;

      const school = {
        id: `school-${crypto.randomBytes(4).toString('hex')}`,
        name: { ar: data.nameAr.trim(), en: data.nameEn.trim() },
        country: data.country,
        city: { ar: data.cityAr.trim(), en: data.cityEn.trim() },
        status: 'active' as const,
        plan: data.plan,
        billingCycle: data.billingCycle,
        currency: data.currency,
        monthlyFee: data.monthlyFee,
        maxStudents: data.maxStudents,
        subscriptionExpiresAt: '2027-12-31',
        paymentGateway: gatewayMap[data.country],
        createdAt: new Date().toISOString(),
      };
      db.schools.unshift(school);
      appendAuditLog(db, {
        schoolId: school.id,
        actorId: user.id,
        actorRole: user.role,
        action: 'TENANT_REGISTERED',
        details: `Registered new school tenant: ${school.name.en} (${school.country})`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, school }, { status: 201 });
    }

    if (data.action === 'update_school_status') {
      const school = db.schools.find((s) => s.id === data.schoolId);
      if (!school) {
        return NextResponse.json({ error: 'School not found' }, { status: 404 });
      }
      school.status = data.status;
      if (data.plan) school.plan = data.plan;
      appendAuditLog(db, {
        schoolId: school.id,
        actorId: user.id,
        actorRole: user.role,
        action: 'TENANT_STATUS_UPDATED',
        details: `Updated ${school.name.en} status to ${data.status}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, school });
    }

    if (data.action === 'generate_invoice') {
      const school = db.schools.find((s) => s.id === data.schoolId);
      if (!school) {
        return NextResponse.json({ error: 'School not found' }, { status: 404 });
      }
      const invoice = {
        id: `inv-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: school.id,
        schoolName: school.name,
        invoiceNumber: `INV-2026-${String(db.invoices.length + 1001)}`,
        amount: school.monthlyFee,
        currency: school.currency,
        status: 'pending' as const,
        periodLabel: { ar: data.periodLabelAr.trim(), en: data.periodLabelEn.trim() },
        issuedAt: new Date().toISOString().slice(0, 10),
      };
      db.invoices.unshift(invoice);
      appendAuditLog(db, {
        schoolId: school.id,
        actorId: user.id,
        actorRole: user.role,
        action: 'INVOICE_GENERATED',
        details: `Generated invoice ${invoice.invoiceNumber} (${invoice.amount} ${invoice.currency})`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, invoice }, { status: 201 });
    }

    if (data.action === 'update_cms_lesson') {
      const lesson = db.curriculum.find((c) => c.day === data.day);
      if (!lesson) {
        return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
      }
      lesson.title = { ar: data.titleAr.trim(), en: data.titleEn.trim() };
      lesson.subtitle = { ar: data.subtitleAr.trim(), en: data.subtitleEn.trim() };
      lesson.introduction.level1 = {
        ar: data.introLevel1Ar.trim(),
        en: data.introLevel1En.trim(),
      };
      lesson.xpReward = data.xpReward;
      lesson.published = data.published;
      if (data.scheduledDate) lesson.scheduledDate = data.scheduledDate;

      const trimmedUrl = (data.videoUrl ?? '').trim();
      if (trimmedUrl) {
        const parsedUrl = parseSafeVideoUrl(trimmedUrl);
        if (!parsedUrl.valid) {
          return NextResponse.json(
            { error: `Invalid LMS video URL: ${parsedUrl.reason}` },
            { status: 400 }
          );
        }
      }

      const existingVideo = resolveVideoLesson(lesson);
      lesson.videoLesson = {
        ...existingVideo,
        title: {
          ar: (data.videoTitleAr ?? '').trim() || existingVideo.title.ar,
          en: (data.videoTitleEn ?? '').trim() || existingVideo.title.en,
        },
        externalVideoUrl: trimmedUrl || undefined,
      };

      appendAuditLog(db, {
        schoolId: null,
        actorId: user.id,
        actorRole: user.role,
        action: 'CMS_LESSON_UPDATED',
        details: `Updated bilingual CMS content & video lesson for Day ${lesson.day}: ${lesson.title.en}`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, lesson });
    }

    return NextResponse.json({ error: 'Unsupported admin action' }, { status: 400 });
  } catch (err) {
    console.error('Admin action error:', err);
    return NextResponse.json({ error: 'Admin action failed' }, { status: 500 });
  }
}
