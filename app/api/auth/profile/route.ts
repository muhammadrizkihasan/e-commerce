import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser, clearSessionCookie } from '@/lib/server/auth';

export async function PATCH(req: Request) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'Anda belum masuk.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();

    if (!name) {
      return NextResponse.json({ error: 'Nama tidak boleh kosong.' }, { status: 400 });
    }

    const db = await readDb();
    const idx = db.users.findIndex((u) => u.uid === sessionUser.uid);
    if (idx === -1) {
      return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
    }

    const now = new Date().toISOString();
    db.users[idx] = {
      ...db.users[idx],
      name,
      phone,
      address,
      updatedAt: now,
    };
    await writeDb(db);

    const updated = db.users[idx];
    return NextResponse.json({
      user: {
        uid: updated.uid,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
        address: updated.address,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui profil.' }, { status: 500 });
  }
}

export async function DELETE() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'Anda belum masuk.' }, { status: 401 });
  }

  const db = await readDb();
  db.users = db.users.filter((u) => u.uid !== sessionUser.uid);
  await writeDb(db);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
