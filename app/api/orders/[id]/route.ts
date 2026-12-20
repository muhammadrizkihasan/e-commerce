import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  const { id } = await params;
  const body = await req.json();
  const db = await readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
  }

  const order = db.orders[idx];
  const isOwner = user && order.ownerId === user.uid;
  const isAdmin = user?.role === 'ADMIN';
  if (!isAdmin && !isOwner && order.ownerId !== 'guest') {
    return NextResponse.json({ error: 'Tidak memiliki akses.' }, { status: 403 });
  }

  const now = new Date().toISOString();
  if (body.orderStatus) {
    order.orderStatus = body.orderStatus;
    order.statusHistory.push({
      id: `evt-${crypto.randomUUID().slice(0, 6)}`,
      status: body.orderStatus,
      changedBy: user?.name || 'Admin',
      note: body.note || `Status diubah menjadi ${body.orderStatus}`,
      createdAt: now,
    });
  }

  if (body.paymentStatus) {
    order.paymentStatus = body.paymentStatus;
    if (body.paymentStatus === 'PAID' && order.orderStatus === 'PENDING_PAYMENT') {
      order.orderStatus = 'PROCESSING';
    }
    const payIdx = db.payments.findIndex((p) => p.orderId === order.id);
    if (payIdx !== -1) {
      db.payments[payIdx].transactionStatus = body.paymentStatus;
      db.payments[payIdx].updatedAt = now;
      if (body.paymentStatus === 'PAID') {
        db.payments[payIdx].paidAt = now;
        db.payments[payIdx].webhookStatus = 'SETTLEMENT';
      }
    }
  }

  order.updatedAt = now;
  await writeDb(db);
  return NextResponse.json({ order });
}
