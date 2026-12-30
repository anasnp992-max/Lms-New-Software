import { NextResponse } from 'next/server';
import { readDb } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: 'Verification code is required' }, { status: 400 });
  }

  const db = readDb();
  const cert = db.certificates.find((c) => c.verificationCode.toUpperCase() === code);
  if (!cert) {
    return NextResponse.json({ verified: false, error: 'Certificate not found' }, { status: 404 });
  }

  return NextResponse.json({
    verified: true,
    certificate: cert,
  });
}
