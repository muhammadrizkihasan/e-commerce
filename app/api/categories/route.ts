import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';
import { slugify } from '@/lib/format';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat menambah kategori.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const db = await readDb();
    const now = new Date().toISOString();
    const id = `cat-${crypto.randomUUID().slice(0, 8)}`;

    const newCat = {
      id,
      name: String(body.name || ''),
      slug: slugify(body.name || id),
      description: String(body.description || ''),
      status: (body.status === 'Diarsipkan' ? 'Diarsipkan' : 'Aktif') as 'Aktif' | 'Diarsipkan',
      createdAt: now,
      updatedAt: now,
    };

    db.categories.push(newCat);
    await writeDb(db);
    return NextResponse.json({ category: newCat }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal membuat kategori.' }, { status: 500 });
  }
}
