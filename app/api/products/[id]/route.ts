import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat mengubah produk.' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const db = await readDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Produk tidak ditemukan.' }, { status: 404 });
  }

  const existing = db.products[idx];
  const category = body.categoryId
    ? db.categories.find((c) => c.id === body.categoryId)
    : undefined;

  db.products[idx] = {
    ...existing,
    ...body,
    categoryName: category ? category.name : existing.categoryName,
    specs: body.material || body.capacity || body.laptopFit || body.sku
      ? {
          material: body.material ?? existing.specs.material,
          capacity: body.capacity ?? existing.specs.capacity,
          laptopFit: body.laptopFit ?? existing.specs.laptopFit,
          sku: body.sku ?? existing.specs.sku,
        }
      : existing.specs,
    updatedAt: new Date().toISOString(),
  };

  await writeDb(db);
  return NextResponse.json({ product: db.products[idx] });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat menghapus produk.' }, { status: 403 });
  }

  const { id } = await params;
  const db = await readDb();
  db.products = db.products.filter((p) => p.id !== id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
