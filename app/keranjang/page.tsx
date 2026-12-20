'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { ProductImage } from '@/components/common/ProductImage';
import { useStore } from '@/components/providers/StoreProvider';
import { calculateShippingAndDiscount, formatRupiah } from '@/lib/format';

export default function KeranjangPage() {
  const { cart, products, cartSubtotal, updateCartQty, removeFromCart } = useStore();

  const detailedItems = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return { ...ci, product, subtotal: product.price * ci.quantity };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const { shippingCost, discountAmount, totalAmount } = calculateShippingAndDiscount(
    cartSubtotal,
    'DKI Jakarta'
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader openDrawerOnBagClick={false} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant mb-4">
          <Link href="/" className="hover:text-light-on-surface">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-light-on-surface font-semibold">Keranjang Belanja</span>
        </nav>

        <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface mb-6">
          Keranjang Belanja
        </h1>

        {detailedItems.length === 0 ? (
          <div className="p-12 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-center justify-center text-center gap-4">
            <span className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-xl font-bold text-light-on-surface">
                Keranjang Anda masih kosong
              </h2>
              <p className="text-sm text-light-on-surface-variant mt-1 max-w-sm">
                Jelajahi koleksi tas kanvas lilin dan aksesori kulit nabati kami untuk mulai berbelanja.
              </p>
            </div>
            <Link
              href="/katalog"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              Jelajahi Katalog
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items (8 cols) */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {detailedItems.map(({ product, quantity, subtotal }) => (
                <article
                  key={product.id}
                  className="p-4 sm:p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row gap-4 sm:items-center justify-between"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <Link
                      href={`/produk/${product.slug}`}
                      className="w-24 h-20 rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0"
                    >
                      <ProductImage
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex flex-col gap-1">
                      <span className="text-xs font-medium text-light-on-surface-variant">
                        {product.categoryName} · Stok {product.stock}
                      </span>
                      <Link
                        href={`/produk/${product.slug}`}
                        className="text-base font-semibold text-light-on-surface hover:text-light-primary transition-colors truncate"
                      >
                        {product.name}
                      </Link>
                      <p className="text-sm font-medium text-light-on-surface-variant tabular-nums">
                        {formatRupiah(product.price)} / unit
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-light-outline-variant shrink-0">
                    <div className="inline-flex items-center border border-light-outline-variant rounded overflow-hidden bg-light-surface-container-low">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        aria-label={`Kurangi jumlah ${product.name}`}
                        className="w-8 h-8 flex items-center justify-center text-light-on-surface hover:bg-light-surface-container"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stock}
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        aria-label={`Tambah jumlah ${product.name}`}
                        className="w-8 h-8 flex items-center justify-center text-light-on-surface disabled:opacity-40 hover:bg-light-surface-container"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="text-right min-w-[100px]">
                      <p className="text-sm font-bold text-light-on-surface tabular-nums">
                        {formatRupiah(subtotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Hapus ${product.name} dari keranjang`}
                      className="p-2 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}

              <div className="pt-2">
                <Link
                  href="/katalog"
                  className="text-sm font-semibold text-light-primary hover:underline"
                >
                  ← Tambah produk lain dari katalog
                </Link>
              </div>
            </div>

            {/* Summary (4 cols) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                Ringkasan Belanja
              </h2>

              <dl className="flex flex-col gap-2.5 text-sm border-b border-light-outline-variant pb-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant">Subtotal Pesanan</dt>
                  <dd className="font-semibold text-light-on-surface tabular-nums">
                    {formatRupiah(cartSubtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant">Estimasi Pengiriman</dt>
                  <dd className="font-semibold text-light-on-surface tabular-nums">
                    {formatRupiah(shippingCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-light-on-surface-variant">Diskon Promo</dt>
                  <dd className="font-semibold text-light-primary tabular-nums">
                    -{formatRupiah(discountAmount)}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-light-on-surface">Total Pembayaran</span>
                <span className="font-headline text-xl font-bold text-light-primary tabular-nums">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                Lanjut ke Checkout
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-light-on-surface-variant leading-relaxed">
                  Harga, stok, dan ongkos kirim divalidasi ulang secara otomatis di server saat checkout.
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
