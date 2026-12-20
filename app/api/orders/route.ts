import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { readDb, writeDb } from '@/lib/server/db';
import { getSessionUser } from '@/lib/server/auth';
import { Order, PaymentRecord, NotificationItem } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const db = await readDb();
    const now = new Date().toISOString();

    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja kosong.' }, { status: 400 });
    }

    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (!prod || !prod.isActive || prod.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stok produk ${prod?.name || item.productId} tidak mencukupi.` },
          { status: 400 }
        );
      }
      prod.stock -= item.quantity;
      prod.soldCount += item.quantity;
      prod.updatedAt = now;

      const lineSubtotal = prod.price * item.quantity;
      subtotal += lineSubtotal;
      orderItems.push({
        productId: prod.id,
        productSlug: prod.slug,
        productName: prod.name,
        productPrice: prod.price,
        quantity: item.quantity,
        subtotal: lineSubtotal,
        imageUrl: prod.imageUrl,
      });
    }

    const shippingCost = Number(body.shippingCost ?? 25000);
    const discountAmount = Number(body.discountAmount ?? 0);
    const totalAmount = Math.max(0, subtotal + shippingCost - discountAmount);
    const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
    const orderNumber = `LC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    let snapToken = `SNAP-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;

    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (serverKey) {
      try {
        const snapBaseUrl =
          process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
        const authHeader = `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;
        const snapRes = await fetch(snapBaseUrl, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            Authorization: authHeader,
          },
          body: JSON.stringify({
            transaction_details: {
              order_id: orderNumber,
              gross_amount: totalAmount,
            },
            customer_details: {
              first_name: String(body.customerName || ''),
              email: String(body.customerEmail || ''),
              phone: String(body.customerPhone || ''),
            },
          }),
        });
        if (snapRes.ok) {
          const snapData = await snapRes.json();
          if (snapData?.token) {
            snapToken = snapData.token;
          }
        }
      } catch (err) {
        console.warn('Midtrans Snap API fallback:', err);
      }
    }

    const newOrder: Order = {
      id: orderId,
      orderNumber,
      ownerId: user?.uid || 'guest',
      customerName: String(body.customerName || ''),
      customerEmail: String(body.customerEmail || ''),
      customerPhone: String(body.customerPhone || ''),
      shippingAddress: String(body.shippingAddress || ''),
      province: String(body.province || ''),
      city: String(body.city || ''),
      district: String(body.district || ''),
      postalCode: String(body.postalCode || ''),
      orderNote: body.orderNote ? String(body.orderNote) : undefined,
      items: orderItems,
      subtotal,
      shippingCost,
      discountAmount,
      totalAmount,
      paymentStatus: 'PENDING',
      orderStatus: 'PENDING_PAYMENT',
      paymentMethod: String(body.paymentMethod || 'Midtrans Snap'),
      midtransTransactionId: `MT-${orderNumber}`,
      snapToken,
      statusHistory: [
        {
          id: `evt-${crypto.randomUUID().slice(0, 6)}`,
          status: 'PENDING_PAYMENT',
          changedBy: 'System',
          note: 'Pesanan dibuat, menunggu pembayaran.',
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    const newPayment: PaymentRecord = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      orderId,
      orderNumber,
      ownerId: user?.uid || 'guest',
      provider: 'MIDTRANS_SNAP',
      providerTransactionId: newOrder.midtransTransactionId,
      snapToken,
      paymentMethod: newOrder.paymentMethod,
      grossAmount: totalAmount,
      transactionStatus: 'PENDING',
      webhookStatus: 'WAITING',
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      createdAt: now,
      updatedAt: now,
    };

    const newNotif: NotificationItem = {
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      orderId,
      ownerId: user?.uid || 'guest',
      orderNumber,
      message: `Pesanan baru ${orderNumber} sebesar Rp ${totalAmount.toLocaleString('id-ID')} menunggu pembayaran.`,
      type: 'pending',
      createdAt: now,
      read: false,
    };

    db.orders.unshift(newOrder);
    db.payments.unshift(newPayment);
    db.notifications.unshift(newNotif);
    await writeDb(db);

    return NextResponse.json({ order: newOrder, payment: newPayment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal membuat pesanan.' }, { status: 500 });
  }
}
