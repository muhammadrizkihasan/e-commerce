'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronRight, Search, PackageSearch, RotateCcw, ChevronLeft } from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { ProductCard } from '@/components/store/ProductCard';
import { useStore } from '@/components/providers/StoreProvider';

const ITEMS_PER_PAGE = 4;

type SortOption = 'newest' | 'price-asc' | 'price-desc';

function KatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { products, categories } = useStore();

  const selectedCategory = searchParams.get('kategori') || 'semua';
  const paramQuery = searchParams.get('q') || '';
  const paramSort = searchParams.get('urut');
  const sortBy: SortOption =
    paramSort === 'newest' || paramSort === 'price-asc' || paramSort === 'price-desc'
      ? paramSort
      : 'newest';

  const [localQuery, setLocalQuery] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const searchQuery = localQuery !== null ? localQuery : paramQuery;

  const activeCategories = useMemo(
    () => categories.filter((c) => c.status === 'Aktif'),
    [categories]
  );

  const activeProducts = useMemo(() => products.filter((p) => p.isActive), [products]);

  const filteredProducts = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((prod) => {
      if (selectedCategory !== 'semua') {
        const cat = activeCategories.find((c) => c.slug === selectedCategory);
        if (!cat || prod.categoryId !== cat.id) return false;
      }
      if (needle) {
        const haystack =
          `${prod.name} ${prod.categoryName} ${prod.description} ${prod.sku}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return sorted;
  }, [activeProducts, activeCategories, selectedCategory, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const updateUrl = (slug: string, q: string, urut: SortOption) => {
    const params = new URLSearchParams();
    if (slug !== 'semua') params.set('kategori', slug);
    if (q.trim()) params.set('q', q.trim());
    if (urut !== 'newest') params.set('urut', urut);
    const qs = params.toString();
    router.replace(qs ? `/katalog?${qs}` : '/katalog', { scroll: false });
  };

  const handleCategoryChange = (slug: string) => {
    setCurrentPage(1);
    updateUrl(slug, searchQuery, sortBy);
  };

  const handleReset = () => {
    setLocalQuery(null);
    setCurrentPage(1);
    router.replace('/katalog', { scroll: false });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <StoreHeader
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setLocalQuery(q);
          setCurrentPage(1);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb & Header */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant mb-4">
          <Link href="/" className="hover:text-light-on-surface">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-light-on-surface font-semibold">Katalog Produk</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface">
              Katalog Produk
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Menampilkan{' '}
              <span className="font-semibold text-light-on-surface tabular-nums">
                {filteredProducts.length}
              </span>{' '}
              produk aktif dari total{' '}
              <span className="tabular-nums">{activeProducts.length}</span> koleksi LokaCarry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center sm:hidden w-full">
              <Search className="w-4 h-4 absolute left-3 text-light-on-surface-variant pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setLocalQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama produk atau SKU..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded bg-light-surface-container-lowest border border-light-outline-variant"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-light-on-surface-variant">
              <span className="whitespace-nowrap">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => {
                  const nextSort = e.target.value as SortOption;
                  setCurrentPage(1);
                  updateUrl(selectedCategory, searchQuery, nextSort);
                }}
                className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm font-semibold text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                <option value="newest">Terbaru</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="Filter kategori produk"
          className="flex flex-wrap items-center gap-2 py-5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'semua'}
            onClick={() => handleCategoryChange('semua')}
            className={`px-3.5 py-2 rounded text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border ${
              selectedCategory === 'semua'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-outline'
            }`}
          >
            Semua ({activeProducts.length})
          </button>

          {activeCategories.map((cat) => {
            const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`px-3.5 py-2 rounded text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-outline'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Product Grid or Empty State */}
        {paginatedProducts.length === 0 ? (
          <div className="my-8 p-10 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-center justify-center text-center gap-3">
            <span className="w-12 h-12 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant">
              <PackageSearch className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 className="font-headline text-xl font-bold text-light-on-surface">
              Produk tidak ditemukan
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-md">
              Tidak ada produk yang cocok dengan kata kunci atau filter kategori yang sedang dipilih.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="filled" />
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredProducts.length > 0 ? (
          <div className="mt-10 pt-6 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-medium text-light-on-surface-variant tabular-nums">
              Halaman {safePage} dari {totalPages} · Menampilkan{' '}
              {(safePage - 1) * ITEMS_PER_PAGE + 1}–
              {Math.min(safePage * ITEMS_PER_PAGE, filteredProducts.length)} dari{' '}
              {filteredProducts.length} produk
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-semibold text-light-on-surface disabled:opacity-45 disabled:cursor-not-allowed hover:border-light-outline"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={page === safePage ? 'page' : undefined}
                  className={`w-9 h-9 rounded text-sm font-semibold tabular-nums border transition-colors ${
                    page === safePage
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-outline'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-semibold text-light-on-surface disabled:opacity-45 disabled:cursor-not-allowed hover:border-light-outline"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </main>

      <StoreFooter />
    </div>
  );
}

export default function KatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-sm text-light-on-surface-variant">
          Memuat katalog produk...
        </div>
      }
    >
      <KatalogInner />
    </Suspense>
  );
}
