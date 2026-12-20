import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';

export async function PATCH() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin.' }, { status: 403 });
  }
  const db = await readDb();
  db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
