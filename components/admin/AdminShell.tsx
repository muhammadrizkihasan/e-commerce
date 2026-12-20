'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Tags,
  ClipboardList,
  ReceiptText,
  Store,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronRight,
  Database,
} from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useStore } from '@/components/providers/StoreProvider';
import { formatDateId } from '@/lib/format';

interface AdminShellProps {
  title: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/produk', label: 'Produk', icon: Package },
  { href: '/admin/kategori', label: 'Kategori', icon: Tags },
  { href: '/admin/pesanan', label: 'Pesanan', icon: ClipboardList },
  { href: '/admin/transaksi', label: 'Transaksi', icon: ReceiptText },
];

export function AdminShell({ title, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    adminUser,
    logoutAdmin,
    notifications,
    unreadNotificationsCount,
    markNotificationsRead,
    isCatalogSeeded,
    seeding,
    seedCatalogToFirestore,
  } = useStore();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !adminUser) {
      router.replace('/admin/login');
    }
  }, [hydrated, adminUser, router]);

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace('/admin/login');
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-light-surface flex items-center justify-center text-sm text-light-on-surface-variant">
        Memuat panel admin...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col items-center justify-center gap-4 px-4 text-center">
        <BrandMark size={36} />
        <p className="text-sm text-light-on-surface-variant">
          Sesi admin belum aktif. Mengalihkan ke halaman login...
        </p>
        <Link
          href="/admin/login"
          className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold"
        >
          Masuk Admin
        </Link>
      </div>
    );
  }

  const sidebarContent = (
    <div className="h-full flex flex-col bg-light-surface-container-lowest border-r border-light-outline-variant">
      <div className="h-16 px-5 border-b border-light-outline-variant flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 whitespace-nowrap">
          <BrandMark size={26} />
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline text-base font-bold text-light-on-surface">
              LokaCarry
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-light-primary">
              Admin
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup menu sidebar"
          className="lg:hidden p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Navigasi admin" className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-light-outline-variant flex flex-col gap-1">
        {!isCatalogSeeded ? (
          <button
            type="button"
            disabled={seeding}
            onClick={() => void seedCatalogToFirestore()}
            className="flex items-center gap-3 px-3 py-2 rounded text-xs font-semibold text-light-primary bg-light-surface-variant/60 hover:bg-light-surface-variant disabled:opacity-60"
          >
            <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{seeding ? 'Memuat...' : 'Muat Katalog Awal'}</span>
          </button>
        ) : null}
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold text-light-on-surface hover:bg-light-surface-container-low"
        >
          <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Lihat Toko</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold text-light-error hover:bg-light-error-container/40"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-light-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi admin"
              className="lg:hidden p-2 rounded border border-light-outline-variant text-light-on-surface"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-sm min-w-0">
              <span className="text-light-on-surface-variant hidden sm:inline">Admin</span>
              <ChevronRight className="w-4 h-4 text-light-on-surface-variant hidden sm:inline shrink-0" />
              <span className="font-headline font-bold text-light-on-surface truncate">
                {title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next && unreadNotificationsCount > 0) {
                    void markNotificationsRead();
                  }
                }}
                aria-label="Notifikasi pesanan"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {unreadNotificationsCount > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-error text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotificationsCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide">Notifikasi</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-light-on-surface-variant hover:text-light-on-surface"
                    >
                      Tutup
                    </button>
                  </div>
                  <ul className="max-h-64 overflow-y-auto divide-y divide-light-outline-variant">
                    {notifications.slice(0, 6).map((n) => (
                      <li key={n.id} className="px-4 py-3 hover:bg-light-surface-container-low">
                        <Link
                          href={`/admin/pesanan?q=${encodeURIComponent(n.orderNumber)}`}
                          onClick={() => setNotifOpen(false)}
                          className="block"
                        >
                          <p className="text-xs font-medium text-light-on-surface leading-snug">
                            {n.message}
                          </p>
                          <p className="text-[11px] text-light-on-surface-variant mt-1 tabular-nums">
                            {formatDateId(n.createdAt, true)}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Admin Profile Chip */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-light-outline-variant">
              <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary text-xs font-bold flex items-center justify-center shrink-0">
                {adminUser.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-light-on-surface">{adminUser.name}</p>
                <p className="text-[11px] text-light-on-surface-variant">{adminUser.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
