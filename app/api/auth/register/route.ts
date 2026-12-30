import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPassword, signSessionToken, toPublicUser } from '@/lib/auth';
import { appendAuditLog, readDb, writeDb } from '@/lib/store';

const RegisterSchema = z.object({
  nameAr: z.string().min(2).max(80),
  nameEn: z.string().min(2).max(80),
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  role: z.enum(['student', 'teacher', 'parent']),
  schoolId: z.string().min(2).max(80),
  ageLevel: z.enum(['level1', 'level2', 'level3']).optional(),
  parentConsentApproved: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required registration fields (password min 8 chars).' },
        { status: 400 }
      );
    }

    const db = readDb();
    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const school = db.schools.find(
      (s) => s.id === parsed.data.schoolId && s.status === 'active'
    );
    if (!school) {
      return NextResponse.json(
        { error: 'Selected school is not currently active.' },
        { status: 400 }
      );
    }

    const defaultClass = db.classrooms.find(
      (c) =>
        c.schoolId === school.id &&
        (!parsed.data.ageLevel || c.ageLevel === parsed.data.ageLevel)
    ) ?? db.classrooms.find((c) => c.schoolId === school.id);

    const { hash, salt } = hashPassword(parsed.data.password);
    const id = `user-${parsed.data.role}-${crypto.randomBytes(4).toString('hex')}`;

    const newUser = {
      id,
      schoolId: school.id,
      role: parsed.data.role,
      name: { ar: parsed.data.nameAr.trim(), en: parsed.data.nameEn.trim() },
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      ageLevel: parsed.data.role === 'student' ? (parsed.data.ageLevel ?? 'level2') : undefined,
      classId: parsed.data.role === 'student' ? defaultClass?.id : undefined,
      childUserId:
        parsed.data.role === 'parent'
          ? db.users.find((u) => u.schoolId === school.id && u.role === 'student')?.id
          : undefined,
      xp: parsed.data.role === 'student' ? 50 : 0,
      badges: parsed.data.role === 'student' ? ['ai_pioneer'] : [],
      parentConsentApproved: parsed.data.parentConsentApproved ?? true,
      preferredLocale: 'ar' as const,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    appendAuditLog(db, {
      schoolId: school.id,
      actorId: newUser.id,
      actorRole: newUser.role,
      action: 'USER_REGISTERED',
      details: `Registered new ${newUser.role} account in ${school.name.en}`,
    });
    writeDb(db);

    const token = signSessionToken(newUser);
    return NextResponse.json(
      { token, user: toPublicUser(newUser) },
      { status: 201 }
    );
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
