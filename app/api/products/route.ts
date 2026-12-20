import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';
import { slugify } from '@/lib/format';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Hanya admin yang dapat menambah produk.' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const db = await readDb();
    const category = db.categories.find((c) => c.id === body.categoryId);
    const now = new Date().toISOString();
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const sku = String(body.sku || `LC-${Math.floor(1000 + Math.random() * 9000)}`);

    const newProduct = {
      id,
      slug: `${slugify(body.name || 'produk')}-${id.slice(-4)}`,
      sku,
      categoryId: String(body.categoryId || ''),
      categoryName: category?.name || 'Umum',
      name: String(body.name || ''),
      description: String(body.description || ''),
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      specs: {
        material: String(body.material || 'Kanvas Lilin'),
        capacity: String(body.capacity || '-'),
        laptopFit: String(body.laptopFit || '-'),
        sku,
      },
      price: Number(body.price || 0),
      stock: Number(body.stock || 0),
      imageUrl: String(body.imageUrl || '/images/prod_ransel_rinjani.jpg'),
      isActive: Boolean(body.isActive ?? true),
      isFeatured: Boolean(body.isFeatured ?? false),
      isNew: Boolean(body.isNew ?? true),
      soldCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    db.products.unshift(newProduct);
    await writeDb(db);
    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal membuat produk.' }, { status: 500 });
  }
}
