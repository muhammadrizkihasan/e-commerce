import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb, hashPassword } from '@/lib/server/db';
import { setSessionCookie } from '@/lib/server/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: 'Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.' },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ error: 'Email sudah terdaftar. Silakan masuk.' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const newUser = {
      uid: `user-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      address,
      passwordHash: hashPassword(password),
      role: 'CUSTOMER' as const,
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(newUser);
    await writeDb(db);
    await setSessionCookie(newUser.uid);

    return NextResponse.json({
      user: {
        uid: newUser.uid,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        address: newUser.address,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      },
      isAdmin: false,
    });
  } catch {
    return NextResponse.json({ error: 'Gagal mendaftarkan akun.' }, { status: 500 });
  }
}
