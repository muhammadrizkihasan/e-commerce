'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ShieldCheck, Briefcase, PackageCheck, Backpack, Watch } from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/components/providers/StoreProvider';
import { HERO_IMAGE } from '@/lib/seed-data';

const CATEGORY_ICON_MAP = {
  'ransel-travel': Backpack,
  'tas-selempang': Briefcase,
  'pouch-sleeve': PackageCheck,
  aksesori: Watch,
} as const;

export function HomeClient() {
  const { categories, products } = useStore();

  const activeCategories = categories.filter((c) => c.status === 'Aktif');
  const activeProducts = products.filter((p) => p.isActive);
  const featuredProducts = activeProducts.filter((p) => p.isFeatured).slice(0, 4);
  const newestProducts = activeProducts.filter((p) => p.isNew).slice(0, 4);

  const fallbackFeatured =
    featuredProducts.length > 0 ? featuredProducts : activeProducts.slice(0, 4);
  const fallbackNewest =
    newestProducts.length > 0 ? newestProducts : activeProducts.slice(-4).reverse();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative w-full min-h-[360px] md:min-h-[420px] rounded-md overflow-hidden border border-light-outline-variant bg-light-inverse-surface flex items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE}
              alt="Koleksi tas kanvas lilin LokaCarry berwarna hijau hutan di atas meja kayu ek"
              className="absolute inset-0 w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(20, 66, 38, 0.90) 0%, rgba(20, 66, 38, 0.72) 48%, rgba(26, 28, 26, 0.22) 100%)',
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 max-w-xl px-6 sm:px-10 md:px-12 py-12 flex flex-col gap-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/85">
                Promo Akhir Tahun · Gratis Ongkir Jawa &amp; Bali
              </p>
              <h1 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight">
                Tas Kanvas Lilin untuk Mobilitas Harian
              </h1>
              <p className="text-base text-white/90 leading-relaxed max-w-lg">
                Koleksi ransel, selempang, dan aksesori kulit nabati buatan bengkel jahit Bandung.
                Tahan percikan air dengan garansi jahitan satu tahun.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <Link
                  href="/katalog"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-white text-light-primary text-sm font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Lihat Katalog
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/pembayaran"
                  className="inline-flex items-center justify-center px-5 py-3 rounded border border-white/60 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                >
                  Cek Status Pesanan
                </Link>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Kategori Produk */}
        <section id="kategori" className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
                Kategori Produk
              </h2>
              <p className="text-sm text-light-on-surface-variant mt-1">
                Pilih lini tas dan perlengkapan sesuai rutinitas harian Anda.
              </p>
            </div>
            <Link
              href="/katalog"
              className="text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Semua produk
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeCategories.map((cat) => {
              const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
              const Icon =
                CATEGORY_ICON_MAP[cat.slug as keyof typeof CATEGORY_ICON_MAP] ?? Briefcase;
              return (
                <Link
                  key={cat.id}
                  href={`/katalog?kategori=${encodeURIComponent(cat.slug)}`}
                  className="group p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low text-light-primary border border-light-outline-variant group-hover:bg-light-primary group-hover:text-light-on-primary group-hover:border-light-primary transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-light-on-surface-variant tabular-nums">
                      {count} Produk
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Produk Unggulan */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
                Produk Unggulan
              </h2>
              <p className="text-sm text-light-on-surface-variant mt-1">
                Model favorit pelanggan yang paling sering dipilih untuk kerja dan perjalanan.
              </p>
            </div>
            <Link
              href="/katalog"
              className="text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
            >
              Jelajahi katalog
            </Link>
          </div>

          {fallbackFeatured.length === 0 ? (
            <div className="p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-3">
              <p className="font-headline text-lg font-bold text-light-on-surface">
                Katalog Firestore Belum Diisi
              </p>
              <p className="text-sm text-light-on-surface-variant max-w-md">
                Masuk sebagai Admin menggunakan akun Google untuk memuat koleksi produk awal LokaCarry ke Firebase Cloud Firestore.
              </p>
              <Link
                href="/admin/login"
                className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
              >
                Masuk Dashboard Admin
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {fallbackFeatured.map((product) => (
                <ProductCard key={product.id} product={product} variant="filled" />
              ))}
            </div>
          )}
        </section>

        {/* Produk Terbaru (Tonal Band) */}
        <section className="bg-light-surface-container-low border-y border-light-outline-variant py-12 mt-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <h2 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface">
                  Produk Terbaru
                </h2>
                <p className="text-sm text-light-on-surface-variant mt-1">
                  Rilis terbaru bulan ini langsung dari bengkel jahit LokaCarry.
                </p>
              </div>
              <Link
                href="/katalog?urut=newest"
                className="text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0"
              >
                Lihat rilis baru
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {fallbackNewest.map((product) => (
                <ProductCard key={product.id} product={product} variant="outlined" />
              ))}
            </div>
          </div>
        </section>

        {/* Pembayaran Resmi Midtrans Snap */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 max-w-xl">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-light-surface-container-low border border-light-outline-variant text-light-primary shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Pembayaran Online Aman &amp; Terverifikasi
                </h2>
                <p className="text-sm text-light-on-surface-variant mt-1 leading-relaxed">
                  Seluruh transaksi diverifikasi otomatis melalui server webhook terenkripsi.
                  Bebas biaya tambahan untuk QRIS, Virtual Account, dan dompet digital.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {['QRIS', 'BCA VA', 'MANDIRI', 'GOPAY'].map((method) => (
                <span
                  key={method}
                  className="px-3.5 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-xs font-semibold text-light-on-surface tracking-wide"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}
