'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Banknote,
  ShoppingBag,
  Sparkles,
  Clock,
  Package,
  CheckCircle2,
  ArrowRight,
  Database,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useStore } from '@/components/providers/StoreProvider';
import { formatDateId, formatRupiah, formatShortRupiah } from '@/lib/format';
import {
  REVENUE_SERIES_7D,
  REVENUE_SERIES_30D,
  REVENUE_SERIES_MONTH,
} from '@/lib/seed-data';

type PeriodKey = '7d' | '30d' | 'month';

function paymentBadgeClass(status: string) {
  if (status === 'PAID') return 'bg-light-surface-variant text-light-primary';
  if (status === 'PENDING') return 'bg-light-secondary-container text-light-on-secondary-container';
  return 'bg-light-error-container text-light-on-error-container';
}

export default function AdminDashboardPage() {
  const {
    orders,
    products,
    notifications,
    isCatalogSeeded,
    seeding,
    seedCatalogToFirestore,
  } = useStore();
  const [period, setPeriod] = useState<PeriodKey>('7d');

  const kpis = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID');
    const totalRevenue = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingCount = orders.filter((o) => o.paymentStatus === 'PENDING').length;
    const processingCount = orders.filter(
      (o) => o.orderStatus === 'PROCESSING' || o.orderStatus === 'READY_TO_SHIP'
    ).length;
    const completedCount = orders.filter((o) => o.orderStatus === 'COMPLETED').length;
    const latestOrderTs = orders.reduce(
      (max, o) => Math.max(max, new Date(o.createdAt).getTime()),
      0
    );
    const newOrdersCount = orders.filter((o) => {
      const created = new Date(o.createdAt).getTime();
      return latestOrderTs - created <= 86400000;
    }).length;

    return {
      totalRevenue,
      totalOrders: orders.length,
      newOrdersCount,
      pendingCount,
      processingCount,
      completedCount,
    };
  }, [orders]);

  const chartSeries = useMemo(() => {
    if (period === '30d') return REVENUE_SERIES_30D;
    if (period === 'month') return REVENUE_SERIES_MONTH;
    return REVENUE_SERIES_7D;
  }, [period]);

  const topProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.isActive)
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 4),
    [products]
  );

  const kpiCards = [
    {
      label: 'Total Pendapatan (PAID)',
      value: formatShortRupiah(kpis.totalRevenue),
      sub: formatRupiah(kpis.totalRevenue),
      icon: Banknote,
      tone: 'text-light-primary',
    },
    {
      label: 'Total Pesanan',
      value: `${kpis.totalOrders}`,
      sub: 'Seluruh status transaksi',
      icon: ShoppingBag,
      tone: 'text-light-on-surface',
    },
    {
      label: 'Pesanan Baru',
      value: `${kpis.newOrdersCount}`,
      sub: '48 jam terakhir',
      icon: Sparkles,
      tone: 'text-light-primary',
    },
    {
      label: 'Menunggu Pembayaran',
      value: `${kpis.pendingCount}`,
      sub: 'Status PENDING',
      icon: Clock,
      tone: 'text-light-secondary',
    },
    {
      label: 'Pesanan Diproses',
      value: `${kpis.processingCount}`,
      sub: 'Pengemasan & siap kirim',
      icon: Package,
      tone: 'text-light-primary',
    },
    {
      label: 'Pesanan Selesai',
      value: `${kpis.completedCount}`,
      sub: 'Diterima pelanggan',
      icon: CheckCircle2,
      tone: 'text-light-primary',
    },
  ];

  return (
    <AdminShell title="Ringkasan Toko">
      <div className="flex flex-col gap-6">
        {/* Header & Period Select */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface">
              Ringkasan Toko
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Pantau performa penjualan, pesanan masuk, dan verifikasi pembayaran LokaCarry.
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-light-on-surface-variant">
            <span>Periode:</span>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as PeriodKey)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-semibold text-light-on-surface focus:outline-none focus:border-light-primary"
            >
              <option value="7d">7 Hari Terakhir</option>
              <option value="30d">30 Hari Terakhir</option>
              <option value="month">Bulan Ini (Des 2026)</option>
            </select>
          </label>
        </div>

        {!isCatalogSeeded ? (
          <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-primary/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="font-headline text-base font-bold text-light-on-surface">
                  Database Firestore masih kosong
                </h2>
                <p className="text-xs text-light-on-surface-variant mt-0.5">
                  Muat katalog awal LokaCarry (5 kategori &amp; 9 produk) ke Firebase Firestore sekali klik agar toko siap digunakan.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={seeding}
              onClick={() => void seedCatalogToFirestore()}
              className="px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {seeding ? 'Memuat ke Firestore...' : 'Muat Katalog Awal'}
            </button>
          </div>
        ) : null}

        {/* 6 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-light-on-surface-variant">{card.label}</p>
                  <p className={`font-headline text-2xl font-bold mt-1 tabular-nums ${card.tone}`}>
                    {card.value}
                  </p>
                  <p className="text-xs text-light-on-surface-variant mt-1 tabular-nums">
                    {card.sub}
                  </p>
                </div>
                <span className="w-9 h-9 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-primary shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            );
          })}
        </section>

        {/* 2 Recharts Panels */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-base font-bold text-light-on-surface">
                  Grafik Pendapatan
                </h2>
                <p className="text-xs text-light-on-surface-variant">Dalam juta Rupiah (PAID)</p>
              </div>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E3DE" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#414942' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#414942' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`Rp ${val} jt`, 'Pendapatan']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#C1C9BF',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="revenue" fill="#144226" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-4">
            <div>
              <h2 className="font-headline text-base font-bold text-light-on-surface">
                Grafik Jumlah Pesanan
              </h2>
              <p className="text-xs text-light-on-surface-variant">Total transaksi masuk</p>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E3DE" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#414942' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#414942' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val) => [`${val} pesanan`, 'Jumlah']}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#C1C9BF',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="orders" fill="#8E4E00" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Bottom Grid: Recent Orders (2/3) + Top Products & Notifications (1/3) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Daftar Pesanan Terbaru */}
          <div className="lg:col-span-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-2">
              <h2 className="font-headline text-base font-bold text-light-on-surface">
                Daftar Pesanan Terbaru
              </h2>
              <Link
                href="/admin/pesanan"
                className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary hover:underline whitespace-nowrap"
              >
                Kelola semua
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Pembayaran</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-light-surface-container-low/60">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-light-on-surface whitespace-nowrap">
                        <Link href={`/admin/pesanan?q=${encodeURIComponent(order.orderNumber)}`} className="hover:text-light-primary hover:underline">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-medium text-light-on-surface">{order.customerName}</p>
                        <p className="text-[11px] text-light-on-surface-variant tabular-nums">
                          {formatDateId(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold ${paymentBadgeClass(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-light-on-surface-variant whitespace-nowrap">
                        {order.orderStatus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right column: Produk Terlaris + Notifikasi Pesanan */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-base font-bold text-light-on-surface">
                  Produk Terlaris
                </h2>
                <Link href="/admin/produk" className="text-xs font-semibold text-light-primary hover:underline">
                  Lihat
                </Link>
              </div>
              <ul className="flex flex-col divide-y divide-light-outline-variant">
                {topProducts.map((prod) => (
                  <li key={prod.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-light-on-surface truncate">
                        {prod.name}
                      </p>
                      <p className="text-xs text-light-on-surface-variant tabular-nums">
                        {formatRupiah(prod.price)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-light-primary tabular-nums shrink-0">
                      {prod.soldCount} terjual
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
              <h2 className="font-headline text-base font-bold text-light-on-surface">
                Notifikasi Pesanan
              </h2>
              <ul className="flex flex-col gap-3">
                {notifications.slice(0, 3).map((n) => (
                  <li key={n.id} className="pb-3 border-b last:border-b-0 last:pb-0 border-light-outline-variant">
                    <p className="text-xs font-medium text-light-on-surface leading-snug">
                      {n.message}
                    </p>
                    <p className="text-[11px] text-light-on-surface-variant mt-1 tabular-nums">
                      {formatDateId(n.createdAt, true)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
