'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ChevronRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { ProductImage } from '@/components/common/ProductImage';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/components/providers/StoreProvider';
import { formatRupiah } from '@/lib/format';

export default function DetailProdukPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { getProductBySlug, products, addToCart } = useStore();

  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const product = getProductBySlug(slug);
  const [quantity, setQuantity] = useState(1);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const active = products.filter((p) => p.isActive && p.id !== product.id);
    const sameCat = active.filter((p) => p.categoryId === product.categoryId);
    const others = active.filter((p) => p.categoryId !== product.categoryId);
    return [...sameCat, ...others].slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
        <StoreHeader />
        <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-2xl font-bold">Produk tidak ditemukan</h1>
          <p className="text-sm text-light-on-surface-variant">
            Tautan produk mungkin sudah dipindahkan atau tidak lagi tersedia di katalog LokaCarry.
          </p>
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Katalog
          </Link>
        </main>
        <StoreFooter />
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isInactive = !product.isActive;
  const maxQty = Math.max(1, product.stock);
  const safeQty = Math.min(quantity, maxQty);
  const lineSubtotal = product.price * safeQty;

  const handleAddToCart = () => {
    addToCart(product.id, safeQty);
  };

  const handleBuyNow = () => {
    const ok = addToCart(product.id, safeQty);
    if (ok) {
      router.push('/checkout');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-light-on-surface-variant mb-6">
          <Link href="/" className="hover:text-light-on-surface">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <Link href="/katalog" className="hover:text-light-on-surface">
            Katalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-light-on-surface font-semibold">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Product Image + Specs Strip */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-light-surface-container-low border border-light-outline-variant">
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <p className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wide">
                  Material Utama
                </p>
                <p className="text-sm font-semibold text-light-on-surface mt-1">
                  {product.specs.material}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <p className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wide">
                  Kapasitas
                </p>
                <p className="text-sm font-semibold text-light-on-surface mt-1 tabular-nums">
                  {product.specs.capacity}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <p className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wide">
                  Kompartemen Laptop
                </p>
                <p className="text-sm font-semibold text-light-on-surface mt-1">
                  {product.specs.laptopFit}
                </p>
              </div>
              <div className="p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
                <p className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wide">
                  SKU Produk
                </p>
                <p className="font-mono text-sm font-semibold text-light-on-surface mt-1">
                  {product.specs.sku}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Purchase Panel */}
          <div className="lg:col-span-5 p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                {product.categoryName}
              </span>
              {isInactive ? (
                <span className="px-2.5 py-1 rounded-sm bg-light-surface-container-highest text-light-on-surface-variant text-xs font-semibold">
                  Diarsipkan
                </span>
              ) : isOutOfStock ? (
                <span className="px-2.5 py-1 rounded-sm bg-light-error-container text-light-on-error-container text-xs font-semibold">
                  Stok Habis
                </span>
              ) : product.stock <= 3 ? (
                <span className="px-2.5 py-1 rounded-sm bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold tabular-nums">
                  Sisa {product.stock} Unit
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-sm bg-light-surface-variant text-light-primary text-xs font-semibold tabular-nums">
                  Tersedia · {product.stock} Unit
                </span>
              )}
            </div>

            <div>
              <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface leading-tight">
                {product.name}
              </h1>
              <p className="text-2xl font-bold text-light-primary mt-2 tabular-nums">
                {formatRupiah(product.price)}
              </p>
            </div>

            <p className="text-sm text-light-on-surface-variant leading-relaxed">
              {product.description}
            </p>

            <ul className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-light-on-surface">
                  <Check className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Quantity Stepper */}
            <div className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-light-on-surface">Jumlah Pembelian</p>
                <p className="text-xs text-light-on-surface-variant tabular-nums">
                  Subtotal: <strong className="text-light-on-surface">{formatRupiah(lineSubtotal)}</strong>
                </p>
              </div>

              <div className="inline-flex items-center border border-light-outline-variant rounded overflow-hidden bg-light-surface-container-low">
                <button
                  type="button"
                  disabled={isOutOfStock || isInactive || safeQty <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="w-9 h-9 flex items-center justify-center text-light-on-surface disabled:opacity-40 hover:bg-light-surface-container"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {isOutOfStock ? 0 : safeQty}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || isInactive || safeQty >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Tambah jumlah"
                  className="w-9 h-9 flex items-center justify-center text-light-on-surface disabled:opacity-40 hover:bg-light-surface-container"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={isOutOfStock || isInactive}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Tambah Keranjang
              </button>
              <button
                type="button"
                disabled={isOutOfStock || isInactive}
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center px-4 py-3 rounded border border-light-primary bg-light-surface-container-lowest text-light-primary text-sm font-semibold hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
              >
                Beli Sekarang
              </button>
            </div>

            <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-light-on-surface-variant leading-relaxed">
                Transaksi diproses aman melalui <strong className="text-light-on-surface">Midtrans Snap</strong> (QRIS, Virtual Account, GoPay, Kartu). Gratis ongkir untuk pengiriman Pulau Jawa &amp; Bali.
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 ? (
          <section className="mt-14 pt-8 border-t border-light-outline-variant">
            <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface mb-5">
              Pelengkap Perjalanan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} variant="outlined" />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <StoreFooter />
    </div>
  );
}
