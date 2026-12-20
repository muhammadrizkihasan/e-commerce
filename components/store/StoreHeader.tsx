'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, User } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useStore } from '@/components/providers/StoreProvider';
import { CartDrawer } from '@/components/store/CartDrawer';

interface StoreHeaderProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  openDrawerOnBagClick?: boolean;
}

export function StoreHeader({
  searchQuery,
  onSearchChange,
  openDrawerOnBagClick = true,
}: StoreHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, user } = useStore();
  const [localSearch, setLocalSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayedSearch = onSearchChange && searchQuery !== undefined ? searchQuery : localSearch;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = displayedSearch.trim();
    if (onSearchChange) {
      onSearchChange(q);
      return;
    }
    router.push(q ? `/katalog?q=${encodeURIComponent(q)}` : '/katalog');
  };

  const navLinks = [
    { href: '/', label: 'Beranda', active: pathname === '/' },
    {
      href: '/katalog',
      label: 'Katalog',
      active: pathname === '/katalog' || pathname.startsWith('/produk/'),
    },
    { href: '/#kategori', label: 'Kategori', active: false },
    { href: '/pembayaran', label: 'Cek Pesanan', active: pathname === '/pembayaran' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-6">
          {/* Left: Brand & Navigation */}
          <div className="flex items-center gap-6 lg:gap-8 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2 text-light-on-surface rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
            >
              <BrandMark size={28} />
              <span className="font-headline text-lg font-bold tracking-tight text-light-on-surface">
                LokaCarry
              </span>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`text-sm font-semibold py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    item.active
                      ? 'text-light-primary border-light-primary'
                      : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Search & Cart Bag */}
          <div className="flex items-center gap-3 flex-1 max-w-md justify-end min-w-0">
            <form onSubmit={handleSubmit} className="hidden sm:flex items-center relative w-full max-w-xs">
              <span className="sr-only">Cari produk</span>
              <Search
                className="w-4 h-4 absolute left-3 text-light-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={displayedSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocalSearch(val);
                  if (onSearchChange) onSearchChange(val);
                }}
                placeholder="Cari tas kanvas, pouch..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </form>

            {openDrawerOnBagClick ? (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Buka keranjang belanja, ${cartCount} item`}
                className="relative inline-flex items-center justify-center w-10 h-10 shrink-0 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low hover:border-light-outline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary text-[11px] font-semibold tabular-nums">
                  {cartCount}
                </span>
              </button>
            ) : (
              <Link
                href="/keranjang"
                aria-label={`Keranjang belanja, ${cartCount} item`}
                className="relative inline-flex items-center justify-center w-10 h-10 shrink-0 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low hover:border-light-outline transition-colors"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary text-[11px] font-semibold tabular-nums">
                  {cartCount}
                </span>
              </Link>
            )}

            <Link
              href={user ? '/akun' : '/login'}
              aria-label={user ? 'Profil akun' : 'Masuk atau daftar'}
              className="inline-flex items-center gap-1.5 px-3 h-10 shrink-0 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low hover:border-light-outline text-xs font-semibold transition-colors"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{user ? 'Akun' : 'Masuk'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu navigasi"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 shrink-0 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen ? (
          <div className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-4 flex flex-col gap-3">
            <form onSubmit={handleSubmit} className="sm:hidden relative flex items-center">
              <Search className="w-4 h-4 absolute left-3 text-light-on-surface-variant pointer-events-none" />
              <input
                type="search"
                value={displayedSearch}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocalSearch(val);
                  if (onSearchChange) onSearchChange(val);
                }}
                placeholder="Cari tas kanvas, pouch..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface"
              />
            </form>
            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded text-sm font-semibold ${
                    item.active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/keranjang"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low"
              >
                Keranjang Belanja ({cartCount})
              </Link>
            </nav>
          </div>
        ) : null}
      </header>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
