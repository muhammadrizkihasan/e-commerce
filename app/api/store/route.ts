import { NextResponse } from 'next/server';
import { readDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';

export async function GET() {
  try {
    const [db, sessionUser] = await Promise.all([readDb(), getSessionUser()]);
    const isAdmin = sessionUser?.role === 'ADMIN';

    const orders = isAdmin
      ? db.orders
      : sessionUser
        ? db.orders.filter((o) => o.ownerId === sessionUser.uid)
        : [];

    const payments = isAdmin
      ? db.payments
      : sessionUser
        ? db.payments.filter((p) => p.ownerId === sessionUser.uid)
        : [];

    const notifications = isAdmin ? db.notifications : [];

    const userProfile = sessionUser
      ? {
          uid: sessionUser.uid,
          name: sessionUser.name,
          email: sessionUser.email,
          phone: sessionUser.phone,
          address: sessionUser.address,
          createdAt: sessionUser.createdAt,
          updatedAt: sessionUser.updatedAt,
        }
      : null;

    return NextResponse.json({
      categories: db.categories,
      products: db.products,
      orders,
      payments,
      notifications,
      user: userProfile,
      isAdmin,
    });
  } catch (err) {
    console.error('GET /api/store error:', err);
    return NextResponse.json({ error: 'Gagal memuat data toko.' }, { status: 500 });
  }
}
