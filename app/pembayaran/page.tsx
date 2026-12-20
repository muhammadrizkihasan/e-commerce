'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  RefreshCw,
  Copy,
  Check,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { ProductImage } from '@/components/common/ProductImage';
import { useStore } from '@/components/providers/StoreProvider';
import { formatDateId, formatRupiah } from '@/lib/format';
import { PaymentStatus } from '@/lib/types';

function PembayaranInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    user,
    orders,
    getOrderByNumberOrId,
    updateOrderPaymentStatus,
    showToast,
  } = useStore();

  const orderParam = searchParams.get('order') || '';
  const [lookupDraft, setLookupDraft] = useState<string | null>(null);
  const [viewOverride, setViewOverride] = useState<PaymentStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [copiedVa, setCopiedVa] = useState(false);

  const lookupInput = lookupDraft !== null ? lookupDraft : orderParam;

  const activeOrder = orderParam
    ? getOrderByNumberOrId(orderParam) ?? orders[0]
    : orders[0];

  const effectiveStatus: PaymentStatus = viewOverride ?? activeOrder?.paymentStatus ?? 'PAID';

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = lookupInput.trim();
    if (!ref) return;
    const found = getOrderByNumberOrId(ref);
    if (!found) {
      showToast(`Pesanan "${ref}" tidak ditemukan di akun Anda.`, 'error');
      return;
    }
    setViewOverride(null);
    setLookupDraft(null);
    router.replace(`/pembayaran?order=${encodeURIComponent(found.orderNumber)}`, {
      scroll: false,
    });
  };

  const handleVerifyPayment = async () => {
    if (!activeOrder) return;
    setChecking(true);
    try {
      await updateOrderPaymentStatus(activeOrder.id, 'PAID', 'Midtrans Snap');
      setViewOverride(null);
    } finally {
      setChecking(false);
    }
  };

  const handleCopyVa = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('8077081234008890').catch(() => {});
    }
    setCopiedVa(true);
    showToast('Nomor Virtual Account disalin.', 'success');
    window.setTimeout(() => setCopiedVa(false), 2000);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
        <StoreHeader />
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-16">
          <div className="p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-4">
            <h1 className="font-headline text-2xl font-bold">Cek Status Pesanan</h1>
            <p className="text-sm text-light-on-surface-variant max-w-md">
              Silakan masuk dengan akun yang digunakan saat checkout untuk melihat status pesanan Anda.
            </p>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Masuk / Daftar Akun
            </button>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  if (!activeOrder) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
        <StoreHeader />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-2xl font-bold">Belum ada pesanan</h1>
          <p className="text-sm text-light-on-surface-variant">
            Akun Anda belum memiliki transaksi.
          </p>
          <Link
            href="/katalog"
            className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold"
          >
            Belanja di Katalog
          </Link>
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        {/* Lookup Bar */}
        <form
          onSubmit={handleLookup}
          className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-light-on-surface">Cek Status Pesanan</p>
            <p className="text-xs text-light-on-surface-variant">
              Masukkan nomor Order ID Anda (contoh: {orders[0]?.orderNumber})
            </p>
          </div>
          <div className="flex items-center gap-2 sm:w-80">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" />
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupDraft(e.target.value)}
                placeholder="LC-20261220-048"
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-xs focus:outline-none focus:border-light-primary focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-light-primary-container whitespace-nowrap shrink-0"
            >
              Cek
            </button>
          </div>
        </form>

        {/* Status Preview Switcher */}
        <div
          role="tablist"
          aria-label="Pratinjau status pembayaran"
          className="flex flex-wrap items-center gap-2"
        >
          {(
            [
              { id: 'PAID', label: 'Berhasil (PAID)' },
              { id: 'PENDING', label: 'Menunggu (PENDING)' },
              { id: 'EXPIRED', label: 'Kedaluwarsa (EXPIRED)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={effectiveStatus === tab.id}
              onClick={() => setViewOverride(tab.id)}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold border whitespace-nowrap transition-colors ${
                effectiveStatus === tab.id
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-outline'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Status Card */}
        {effectiveStatus === 'PAID' ? (
          <section className="p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-light-outline-variant">
              <span className="w-12 h-12 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <span className="inline-block font-mono text-xs font-semibold text-light-primary uppercase tracking-wider">
                  PAID · Pembayaran Terkonfirmasi
                </span>
                <h1 className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface mt-0.5">
                  Terima kasih, pesanan Anda sedang diproses
                </h1>
                <p className="text-sm text-light-on-surface-variant mt-1">
                  Transaksi tercatat dan tersimpan aman di server Next.js.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="text-xs text-light-on-surface-variant">Order ID</dt>
                <dd className="font-mono font-semibold text-light-on-surface mt-1">
                  {activeOrder.orderNumber}
                </dd>
              </div>
              <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="text-xs text-light-on-surface-variant">Metode Pembayaran</dt>
                <dd className="font-semibold text-light-on-surface mt-1">
                  {activeOrder.paymentMethod}
                </dd>
              </div>
              <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="text-xs text-light-on-surface-variant">Tanggal Transaksi</dt>
                <dd className="font-semibold text-light-on-surface mt-1 tabular-nums">
                  {formatDateId(activeOrder.updatedAt, true)}
                </dd>
              </div>
              <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                <dt className="text-xs text-light-on-surface-variant">Total Dibayar</dt>
                <dd className="font-bold text-light-primary mt-1 tabular-nums">
                  {formatRupiah(activeOrder.totalAmount)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/"
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
              >
                Kembali ke Beranda
              </Link>
              <Link
                href="/katalog"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-sm font-semibold hover:border-light-outline"
              >
                Belanja Lagi
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : effectiveStatus === 'PENDING' ? (
          <section className="p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-light-outline-variant">
              <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-secondary flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <span className="inline-block font-mono text-xs font-semibold text-light-secondary uppercase tracking-wider">
                  PENDING · Menunggu Pembayaran
                </span>
                <h1 className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface mt-0.5">
                  Selesaikan pembayaran Anda
                </h1>
                <p className="text-sm text-light-on-surface-variant mt-1">
                  Transfer tepat sesuai nominal sebelum batas waktu berakhir agar pesanan otomatis diproses.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-md bg-light-secondary-container/45 border border-light-secondary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-light-on-secondary-container uppercase">
                  BCA Virtual Account
                </p>
                <p className="font-mono text-2xl font-bold tracking-wider text-light-on-surface mt-1 tabular-nums">
                  8077 0812 3400 8890
                </p>
                <p className="text-xs text-light-on-surface-variant mt-1 tabular-nums">
                  Total Tagihan: <strong className="text-light-on-surface">{formatRupiah(activeOrder.totalAmount)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyVa}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-secondary/40 bg-white text-light-on-secondary-container text-sm font-semibold hover:bg-light-secondary-container whitespace-nowrap shrink-0"
              >
                {copiedVa ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedVa ? 'Disalin' : 'Salin Nomor VA'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={checking}
                onClick={() => void handleVerifyPayment()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
                {checking ? 'Memeriksa...' : 'Konfirmasi Pembayaran Berhasil'}
              </button>
              <Link
                href="/katalog"
                className="px-5 py-2.5 rounded border border-light-outline-variant text-sm font-semibold hover:border-light-outline"
              >
                Lihat Katalog
              </Link>
            </div>
          </section>
        ) : (
          <section className="p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-light-outline-variant">
              <span className="w-12 h-12 rounded-full bg-light-error-container text-light-error flex items-center justify-center shrink-0">
                <XCircle className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <span className="inline-block font-mono text-xs font-semibold text-light-error uppercase tracking-wider">
                  EXPIRED · Pembayaran Kedaluwarsa
                </span>
                <h1 className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface mt-0.5">
                  Waktu pembayaran telah berakhir
                </h1>
                <p className="text-sm text-light-on-surface-variant mt-1">
                  Pesanan <span className="font-mono font-semibold">{activeOrder.orderNumber}</span> otomatis dibatalkan karena melewati batas waktu pembayaran.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/checkout"
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
              >
                Coba Bayar Ulang
              </Link>
              <Link
                href="/katalog"
                className="px-5 py-2.5 rounded border border-light-outline-variant text-sm font-semibold hover:border-light-outline"
              >
                Kembali ke Katalog
              </Link>
            </div>
          </section>
        )}

        {/* Itemized Order Summary */}
        <section className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant">
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Rincian Pesanan
            </h2>
            <span className="font-mono text-xs font-semibold text-light-on-surface-variant">
              {activeOrder.midtransTransactionId}
            </span>
          </div>

          <ul className="flex flex-col gap-3">
            {activeOrder.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <div className="w-14 h-12 rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0">
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-light-on-surface truncate">
                    {item.productName}
                  </p>
                  <p className="text-xs text-light-on-surface-variant tabular-nums">
                    {item.quantity} × {formatRupiah(item.productPrice)}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between text-sm">
            <span className="text-light-on-surface-variant">
              Penerima: <strong className="text-light-on-surface">{activeOrder.customerName}</strong> · {activeOrder.city}
            </span>
            <span className="font-bold text-light-primary tabular-nums">
              {formatRupiah(activeOrder.totalAmount)}
            </span>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default function PembayaranPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-sm text-light-on-surface-variant">
          Memuat status pembayaran...
        </div>
      }
    >
      <PembayaranInner />
    </Suspense>
  );
}
