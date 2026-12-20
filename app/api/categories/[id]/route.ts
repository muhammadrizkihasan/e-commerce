import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat mengubah kategori.' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const db = await readDb();
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Kategori tidak ditemukan.' }, { status: 404 });
  }

  db.categories[idx] = {
    ...db.categories[idx],
    ...body,
    updatedAt: new Date().toISOString(),
  };

  await writeDb(db);
  return NextResponse.json({ category: db.categories[idx] });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat menghapus kategori.' }, { status: 403 });
  }

  const { id } = await params;
  const db = await readDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
