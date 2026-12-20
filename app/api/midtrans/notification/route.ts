import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/server/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderNumber = String(body.order_id || '');
    const transactionStatus = String(body.transaction_status || '');
    const fraudStatus = String(body.fraud_status || '');
    const paymentType = String(body.payment_type || 'Midtrans Snap');

    if (!orderNumber) {
      return NextResponse.json({ error: 'order_id wajib diisi.' }, { status: 400 });
    }

    const db = await readDb();
    const orderIdx = db.orders.findIndex((o) => o.orderNumber === orderNumber);
    if (orderIdx === -1) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });
    }

    const now = new Date().toISOString();
    let mappedPaymentStatus: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' = 'PENDING';
    if (transactionStatus === 'capture') {
      mappedPaymentStatus = fraudStatus === 'accept' ? 'PAID' : 'PENDING';
    } else if (transactionStatus === 'settlement') {
      mappedPaymentStatus = 'PAID';
    } else if (transactionStatus === 'cancel' || transactionStatus === 'deny') {
      mappedPaymentStatus = 'FAILED';
    } else if (transactionStatus === 'expire') {
      mappedPaymentStatus = 'EXPIRED';
    }

    const order = db.orders[orderIdx];
    order.paymentStatus = mappedPaymentStatus;
    order.paymentMethod = paymentType;
    if (mappedPaymentStatus === 'PAID' && order.orderStatus === 'PENDING_PAYMENT') {
      order.orderStatus = 'PROCESSING';
      order.statusHistory.push({
        id: `evt-${Date.now()}`,
        status: 'PROCESSING',
        changedBy: 'Midtrans Webhook',
        note: `Pembayaran diterima (${paymentType}).`,
        createdAt: now,
      });
    }
    order.updatedAt = now;

    const payIdx = db.payments.findIndex((p) => p.orderId === order.id);
    if (payIdx !== -1) {
      db.payments[payIdx].transactionStatus = mappedPaymentStatus;
      db.payments[payIdx].webhookStatus = transactionStatus.toUpperCase();
      db.payments[payIdx].paymentMethod = paymentType;
      if (mappedPaymentStatus === 'PAID') {
        db.payments[payIdx].paidAt = now;
      }
      db.payments[payIdx].updatedAt = now;
    }

    await writeDb(db);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Gagal memproses notifikasi Midtrans.' }, { status: 500 });
  }
}
