import { NextResponse } from 'next/server';
import { readDb, hashPassword } from '@/lib/server/db';
import { setSessionCookie } from '@/lib/server/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan kata sandi wajib diisi.' }, { status: 400 });
    }

    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ error: 'Email atau kata sandi salah.' }, { status: 401 });
    }

    await setSessionCookie(user.uid);
    return NextResponse.json({
      user: {
        uid: user.uid,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      isAdmin: user.role === 'ADMIN',
    });
  } catch {
    return NextResponse.json({ error: 'Gagal memproses login.' }, { status: 500 });
  }
}
