'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  QrCode,
  Building2,
  CreditCard,
  Wallet,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BrandMark } from '@/components/common/BrandMark';
import { ProductImage } from '@/components/common/ProductImage';
import { useStore } from '@/components/providers/StoreProvider';
import { calculateShippingAndDiscount, formatRupiah } from '@/lib/format';
import { checkoutSchema } from '@/lib/schemas';
import { PaymentStatus } from '@/lib/types';

const PROVINCES = [
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'Jawa Timur',
  'DI Yogyakarta',
  'Banten',
  'Bali',
  'Sumatera Utara',
  'Sulawesi Selatan',
  'Kalimantan Timur',
];

const PAYMENT_METHODS = [
  { id: 'QRIS', label: 'QRIS', desc: 'Scan instan via m-Banking & e-Wallet', icon: QrCode },
  {
    id: 'BCA Virtual Account',
    label: 'Virtual Account (BCA, Mandiri, BNI, BRI)',
    desc: 'Verifikasi otomatis tanpa unggah bukti',
    icon: Building2,
  },
  {
    id: 'Kartu Kredit / Debit',
    label: 'Kartu Kredit / Debit',
    desc: 'Visa, Mastercard, dan JCB 3DS',
    icon: CreditCard,
  },
  { id: 'GoPay', label: 'GoPay', desc: 'Bayar langsung dari aplikasi Gojek', icon: Wallet },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, products, cartSubtotal, createOrder, showToast } =
    useStore();

  const [form, setForm] = useState({
    customerName: 'Nadia Kusuma',
    customerEmail: 'nadia.kusuma@email.id',
    customerPhone: '0812-3456-7890',
    shippingAddress: 'Jl. Dago Pakar Barat No. 14',
    province: 'Jawa Barat',
    city: 'Bandung',
    district: 'Cimenyan',
    postalCode: '40198',
    orderNote: 'Tolong bungkus kertas kraft rapi.',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [paymentInProgress, setPaymentInProgress] = useState(false);
  const [snapOpen, setSnapOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);

  const detailedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return { ...ci, product, subtotal: product.price * ci.quantity };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const { shippingCost, discountAmount, totalAmount } = calculateShippingAndDiscount(
    cartSubtotal,
    form.province
  );

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Silakan masuk ke akun Anda terlebih dahulu.', 'error');
      return;
    }
    if (detailedItems.length === 0) {
      showToast('Keranjang belanja Anda kosong.', 'error');
      return;
    }

    const parsed = checkoutSchema.safeParse({
      ...form,
      items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      showToast('Mohon periksa kembali data pengiriman yang belum valid.', 'error');
      return;
    }

    setSubmitting(true);
    setPaymentInProgress(true);
    try {
      const res = await createOrder({
        ...form,
        paymentMethod: selectedMethod,
      });
      if (!res.ok || !res.order) return;

      const snap = (window as unknown as {
        snap?: {
          pay: (
            token: string,
            callbacks: {
              onSuccess?: () => void;
              onPending?: () => void;
              onError?: () => void;
              onClose?: () => void;
            }
          ) => void;
        };
      }).snap;

      if (snap?.pay && res.order.snapToken && !res.order.snapToken.startsWith('SNAP-')) {
        snap.pay(res.order.snapToken, {
          onSuccess: () => {
            router.push(`/pembayaran?order=${encodeURIComponent(res.orderNumber)}`);
          },
          onPending: () => {
            router.push(`/pembayaran?order=${encodeURIComponent(res.orderNumber)}`);
          },
          onError: () => {
            setPaymentInProgress(false);
            showToast('Pembayaran gagal diproses.', 'error');
          },
          onClose: () => {
            router.push(`/pembayaran?order=${encodeURIComponent(res.orderNumber)}`);
          },
        });
        return;
      }

      setSnapOpen(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateOutcome = async (outcome: PaymentStatus) => {
    setSubmitting(true);
    setPaymentInProgress(true);
    try {
      const order = await createOrder({
        ...form,
        paymentMethod: selectedMethod,
        paymentOutcome: outcome,
      });
      if (!order) return;
      setSnapOpen(false);
      router.push(`/pembayaran?order=${encodeURIComponent(order.orderNumber)}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Script
        src={
          process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js'
        }
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
        strategy="afterInteractive"
      />
      {/* Focused Checkout Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/keranjang"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Kembali ke Keranjang</span>
          </Link>

          <Link href="/" className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <BrandMark size={26} />
            <span className="font-headline text-lg font-bold tracking-tight">LokaCarry</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary whitespace-nowrap shrink-0">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Checkout Aman</span>
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface">
            Checkout &amp; Pengiriman
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-1">
            Lengkapi informasi penerima sebelum menyimpan pesanan Anda.
          </p>
        </div>

        {!user ? (
          <div className="mb-6 p-5 rounded-md bg-light-surface-container-lowest border border-light-primary/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-base font-bold text-light-on-surface">
                Masuk untuk menyimpan pesanan Anda
              </h2>
              <p className="text-xs text-light-on-surface-variant mt-1">
                Data alamat pengiriman hanya dapat diakses oleh akun Anda serta admin toko.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              Masuk / Daftar Akun
            </button>
          </div>
        ) : null}

        {detailedItems.length === 0 && !snapOpen && !paymentInProgress ? (
          <div className="p-10 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">
            <p className="text-base font-semibold">Keranjang belanja kosong.</p>
            <Link
              href="/katalog"
              className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
            >
              Belanja Sekarang
            </Link>
          </div>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Customer & Shipping Form (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <section className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
                <h2 className="font-headline text-lg font-bold text-light-on-surface pb-3 border-b border-light-outline-variant">
                  Informasi Pelanggan
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="customerName" className="text-xs font-semibold text-light-on-surface">
                      Nama Lengkap
                    </label>
                    <input
                      id="customerName"
                      type="text"
                      value={form.customerName}
                      onChange={(e) => handleChange('customerName', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.customerName ? (
                      <p className="text-xs text-light-error">{errors.customerName}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="customerEmail" className="text-xs font-semibold text-light-on-surface">
                      Email Konfirmasi
                    </label>
                    <input
                      id="customerEmail"
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => handleChange('customerEmail', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.customerEmail ? (
                      <p className="text-xs text-light-error">{errors.customerEmail}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="customerPhone" className="text-xs font-semibold text-light-on-surface">
                      Nomor WhatsApp
                    </label>
                    <input
                      id="customerPhone"
                      type="tel"
                      value={form.customerPhone}
                      onChange={(e) => handleChange('customerPhone', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.customerPhone ? (
                      <p className="text-xs text-light-error">{errors.customerPhone}</p>
                    ) : null}
                  </div>
                </div>
              </section>

              <section className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
                <h2 className="font-headline text-lg font-bold text-light-on-surface pb-3 border-b border-light-outline-variant">
                  Alamat Pengiriman
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="shippingAddress" className="text-xs font-semibold text-light-on-surface">
                      Alamat Lengkap (Jalan, Nomor, RT/RW)
                    </label>
                    <textarea
                      id="shippingAddress"
                      rows={2}
                      value={form.shippingAddress}
                      onChange={(e) => handleChange('shippingAddress', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.shippingAddress ? (
                      <p className="text-xs text-light-error">{errors.shippingAddress}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="province" className="text-xs font-semibold text-light-on-surface">
                      Provinsi
                    </label>
                    <select
                      id="province"
                      value={form.province}
                      onChange={(e) => handleChange('province', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    >
                      {PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="city" className="text-xs font-semibold text-light-on-surface">
                      Kota / Kabupaten
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={form.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.city ? <p className="text-xs text-light-error">{errors.city}</p> : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="district" className="text-xs font-semibold text-light-on-surface">
                      Kecamatan
                    </label>
                    <input
                      id="district"
                      type="text"
                      value={form.district}
                      onChange={(e) => handleChange('district', e.target.value)}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                    {errors.district ? (
                      <p className="text-xs text-light-error">{errors.district}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="postalCode" className="text-xs font-semibold text-light-on-surface">
                      Kode Pos
                    </label>
                    <input
                      id="postalCode"
                      type="text"
                      maxLength={5}
                      value={form.postalCode}
                      onChange={(e) => handleChange('postalCode', e.target.value.replace(/\D/g, ''))}
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm tabular-nums focus:outline-none focus:border-light-primary"
                    />
                    {errors.postalCode ? (
                      <p className="text-xs text-light-error">{errors.postalCode}</p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2 flex flex-col gap-1.5">
                    <label htmlFor="orderNote" className="text-xs font-semibold text-light-on-surface">
                      Catatan Pengiriman (Opsional)
                    </label>
                    <input
                      id="orderNote"
                      type="text"
                      value={form.orderNote}
                      onChange={(e) => handleChange('orderNote', e.target.value)}
                      placeholder="Contoh: titip di resepsionis atau jam pengiriman"
                      className="px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm focus:outline-none focus:border-light-primary"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right: Order Summary (5 cols) */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-5">
              <h2 className="font-headline text-lg font-bold text-light-on-surface pb-3 border-b border-light-outline-variant">
                Ringkasan Pesanan ({detailedItems.reduce((s, i) => s + i.quantity, 0)} Item)
              </h2>

              <ul className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                {detailedItems.map(({ product, quantity, subtotal }) => (
                  <li key={product.id} className="flex items-center gap-3">
                    <div className="w-14 h-12 rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0">
                      <ProductImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-light-on-surface truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-light-on-surface-variant tabular-nums">
                        {quantity} × {formatRupiah(product.price)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-light-on-surface tabular-nums shrink-0">
                      {formatRupiah(subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="flex flex-col gap-2 text-sm border-y border-light-outline-variant py-4">
                <div className="flex justify-between gap-2">
                  <dt className="text-light-on-surface-variant">Subtotal Produk</dt>
                  <dd className="font-semibold tabular-nums">{formatRupiah(cartSubtotal)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-light-on-surface-variant">
                    Ongkos Kirim ({form.province})
                  </dt>
                  <dd className="font-semibold tabular-nums">{formatRupiah(shippingCost)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-light-on-surface-variant">Promo Gratis Ongkir Jawa &amp; Bali</dt>
                  <dd className="font-semibold text-light-primary tabular-nums">
                    {discountAmount > 0 ? `-${formatRupiah(discountAmount)}` : 'Rp 0'}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">Total Pembayaran</span>
                <span className="font-headline text-2xl font-bold text-light-primary tabular-nums">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || !user}
                className="w-full py-3.5 px-5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-55 transition-colors"
              >
                {user
                  ? `Bayar ${formatRupiah(totalAmount)}`
                  : 'Masuk untuk Melanjutkan'}
              </button>

              <div className="flex items-start gap-2.5 text-xs text-light-on-surface-variant leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Pesanan disimpan aman melalui backend API Next.js.
                </span>
              </div>
            </aside>
          </form>
        )}
      </main>

      {/* Midtrans Snap Sandbox Modal */}
      <AnimatePresence>
        {snapOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="snap-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"
            >
              <div className="bg-light-primary text-light-on-primary px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider opacity-85">
                    Pembayaran Pesanan
                  </p>
                  <h2 id="snap-modal-title" className="font-headline text-lg font-bold">
                    LokaCarry Official Store
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSnapOpen(false)}
                  aria-label="Tutup popup pembayaran"
                  className="p-1.5 rounded hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 flex flex-col gap-4">
                <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <p className="text-xs text-light-on-surface-variant">Total Tagihan</p>
                  <p className="font-headline text-xl font-bold text-light-on-surface tabular-nums">
                    {formatRupiah(totalAmount)}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-light-on-surface uppercase tracking-wide">
                    Pilih Metode Pembayaran
                  </p>
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`p-3 rounded border text-left flex items-center gap-3 transition-colors ${
                          active
                            ? 'border-light-primary bg-light-surface-variant/40'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-light-on-surface">{m.label}</p>
                          <p className="text-xs text-light-on-surface-variant">{m.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Simpan Hasil Pembayaran
                  </p>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSimulateOutcome('PAID')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {submitting ? 'Memproses...' : 'Konfirmasi Pembayaran Berhasil'}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSimulateOutcome('PENDING')}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded border border-light-secondary bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold hover:opacity-90 disabled:opacity-60"
                    >
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      Menunggu (PENDING)
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleSimulateOutcome('EXPIRED')}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded border border-light-error/40 bg-light-error-container text-light-on-error-container text-xs font-semibold hover:opacity-90 disabled:opacity-60"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Kedaluwarsa (EXPIRED)
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
