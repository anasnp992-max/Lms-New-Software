import { NextResponse } from 'next/server';
import { extractBearerToken, verifySessionToken } from './auth';
import { readDb } from './store';
import type { FyntricDatabase, UserAccount } from './types';

export function authenticateRequest(req: Request):
  | { ok: true; user: UserAccount; db: FyntricDatabase }
  | { ok: false; response: NextResponse } {
  const token = extractBearerToken(req);
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Missing session token' },
        { status: 401 }
      ),
    };
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Invalid or expired session token' },
        { status: 401 }
      ),
    };
  }

  const db = readDb();
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Account not found' },
        { status: 401 }
      ),
    };
  }

  return { ok: true, user, db };
}
