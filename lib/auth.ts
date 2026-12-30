import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { PublicUser, UserAccount } from './types';

declare global {
  var _fyntricSessionSecret: string | undefined;
}

// Keep signing secret strictly in server memory / env var (never hardcoded or exposed to client)
function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (globalThis._fyntricSessionSecret) {
    return globalThis._fyntricSessionSecret;
  }
  try {
    const dir = path.join(process.cwd(), '.data');
    const secretFile = path.join(dir, '.session-secret');
    if (fs.existsSync(secretFile)) {
      const existing = fs.readFileSync(secretFile, 'utf8').trim();
      if (existing.length >= 32) {
        globalThis._fyntricSessionSecret = existing;
        return existing;
      }
    }
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(secretFile, generated, { encoding: 'utf8', mode: 0o600 });
    globalThis._fyntricSessionSecret = generated;
    return generated;
  } catch {
    const ephemeral = crypto.randomBytes(32).toString('hex');
    globalThis._fyntricSessionSecret = ephemeral;
    return ephemeral;
  }
}

export function hashPassword(password: string, existingSalt?: string): {
  hash: string;
  salt: string;
} {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(
  password: string,
  expectedHash: string,
  salt: string
): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface TokenPayload {
  sub: string;
  role: UserAccount['role'];
  schoolId: string | null;
  iat: number;
  exp: number;
}

export function signSessionToken(user: Pick<UserAccount, 'id' | 'role' | 'schoolId'>): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    schoolId: user.schoolId,
    iat: now,
    exp: now + 60 * 60 * 12, // 12-hour session
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

export function toPublicUser(u: UserAccount): PublicUser {
  return {
    id: u.id,
    schoolId: u.schoolId,
    role: u.role,
    name: u.name,
    email: u.email,
    ageLevel: u.ageLevel,
    classId: u.classId,
    childUserId: u.childUserId,
    xp: u.xp,
    badges: u.badges,
    parentConsentApproved: u.parentConsentApproved,
    preferredLocale: u.preferredLocale,
    createdAt: u.createdAt,
  };
}
