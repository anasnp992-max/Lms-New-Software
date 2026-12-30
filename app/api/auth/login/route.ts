import { NextResponse } from 'next/server';
import { z } from 'zod';
import { signSessionToken, toPublicUser, verifyPassword } from '@/lib/auth';
import { appendAuditLog, findDemoUserByRole, readDb, writeDb } from '@/lib/store';

const LoginSchema = z.union([
  z.object({
    mode: z.literal('credentials'),
    email: z.string().email(),
    password: z.string().min(6).max(128),
  }),
  z.object({
    mode: z.literal('demo_role'),
    role: z.enum(['student', 'teacher', 'parent', 'school_admin', 'super_admin']),
    userId: z.string().optional(),
  }),
]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid sign-in payload' },
        { status: 400 }
      );
    }

    const db = readDb();

    if (parsed.data.mode === 'credentials') {
      const normalizedEmail = parsed.data.email.trim().toLowerCase();
      const user = db.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (!user || !verifyPassword(parsed.data.password, user.passwordHash, user.passwordSalt)) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      const token = signSessionToken(user);
      appendAuditLog(db, {
        schoolId: user.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'AUTH_LOGIN',
        details: `Signed in via email credentials (${user.role})`,
      });
      writeDb(db);

      return NextResponse.json({
        token,
        user: toPublicUser(user),
      });
    }

    const { role: demoRole, userId: requestedUserId } = parsed.data;
    const demoUser = requestedUserId
      ? db.users.find((u) => u.id === requestedUserId && u.role === demoRole)
      : findDemoUserByRole(db, demoRole);

    if (!demoUser) {
      return NextResponse.json(
        { error: 'Demo portal account not found' },
        { status: 404 }
      );
    }

    const token = signSessionToken(demoUser);
    appendAuditLog(db, {
      schoolId: demoUser.schoolId,
      actorId: demoUser.id,
      actorRole: demoUser.role,
      action: 'PORTAL_SESSION_START',
      details: `Entered ${demoUser.role} portal session`,
    });
    writeDb(db);

    return NextResponse.json({
      token,
      user: toPublicUser(demoUser),
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
