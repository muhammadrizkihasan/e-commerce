import crypto from 'crypto';
import { cookies } from 'next/headers';
import { readDb, StoredUser } from './db';

const COOKIE_NAME = 'lokacarry_session';
const SECRET = process.env.SESSION_SECRET || 'lokacarry-local-dev-secret-key';

function sign(payload: string): string {
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verify(token: string): string | null {
  const idx = token.lastIndexOf('.');
  if (idx <= 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return payload;
}

export async function setSessionCookie(uid: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, sign(uid), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<StoredUser | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  const uid = verify(raw);
  if (!uid) return null;
  const db = await readDb();
  return db.users.find((u) => u.uid === uid) || null;
}
