'use client';

import React, { Suspense, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useStore } from '@/components/providers/StoreProvider';
import { formatDateId, formatRupiah } from '@/lib/format';
import { OrderFulfillmentStatus } from '@/lib/types';

const STATUS_OPTIONS: OrderFulfillmentStatus[] = [
  'PENDING_PAYMENT',
  'PROCESSING',
  'READY_TO_SHIP',
  'SHIPPED',
  'COMPLETED',
  'CANCELED',
];

function paymentBadge(status: string) {
  if (status === 'PAID') return 'bg-light-surface-variant text-light-primary';
  if (status === 'PENDING') return 'bg-light-secondary-container text-light-on-secondary-container';
  return 'bg-light-error-container text-light-on-error-container';
}

function PesananInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { orders, updateOrderFulfillmentStatus, loadOrderHistory } = useStore();

  const [searchDraft, setSearchDraft] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('semua');
  const [selectedId, setSelectedId] = useState<string>(orders[0]?.id || '');
  const [statusDraft, setStatusDraft] = useState<OrderFulfillmentStatus | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [inlineError, setInlineError] = useState('');

  const search = searchDraft !== null ? searchDraft : initialQuery;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'semua' && o.orderStatus !== statusFilter) return false;
      if (
        q &&
        !`${o.orderNumber} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const selectedOrder =
    filtered.find((o) => o.id === selectedId) ?? filtered[0] ?? orders[0] ?? null;

  const nextStatus: OrderFulfillmentStatus =
    statusDraft ?? selectedOrder?.orderStatus ?? 'PROCESSING';

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setInlineError('');
    const result = await updateOrderFulfillmentStatus(
      selectedOrder.id,
      nextStatus,
      statusNote.trim() || undefined
    );
    if (!result.ok) {
      setInlineError(result.error || 'Gagal memperbarui status.');
      return;
    }
    setStatusNote('');
  };

  return (
    <AdminShell title="Manajemen Pesanan">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight">
            Manajemen Pesanan
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-1">
            Perbarui status pemenuhan dan pantau audit log pesanan. Pesanan belum PAID tidak dapat diproses.
          </p>
        </div>

        {/* Filters */}
        <div className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Cari Order ID atau nama pelanggan..."
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-sm focus:outline-none focus:border-light-primary focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium"
          >
            <option value="semua">Semua Status Pemenuhan</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Main 2-col layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Orders Table (8 cols) */}
          <div className="lg:col-span-7 xl:col-span-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Bayar</th>
                    <th className="py-3 px-4">Pemenuhan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {filtered.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    return (
                      <tr
                        key={order.id}
                        onClick={() => {
                          setSelectedId(order.id);
                          setStatusDraft(null);
                          setInlineError('');
                          void loadOrderHistory(order.id);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-light-surface-variant/45'
                            : 'hover:bg-light-surface-container-low/60'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-xs font-semibold whitespace-nowrap">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <p className="font-semibold text-light-on-surface">
                            {order.customerName}
                          </p>
                          <p className="text-[11px] text-light-on-surface-variant tabular-nums">
                            {formatDateId(order.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                          {formatRupiah(order.totalAmount)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold ${paymentBadge(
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
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-light-on-surface-variant">
                Tidak ada pesanan ditemukan.
              </div>
            ) : null}
          </div>

          {/* Detail Pesanan Panel (4 cols) */}
          <div className="lg:col-span-5 xl:col-span-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-5">
            {selectedOrder ? (
              <>
                <div className="pb-4 border-b border-light-outline-variant flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-light-primary">
                      {selectedOrder.orderNumber}
                    </p>
                    <h2 className="font-headline text-lg font-bold mt-0.5">
                      {selectedOrder.customerName}
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      {selectedOrder.customerEmail} · {selectedOrder.customerPhone}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold shrink-0 ${paymentBadge(
                      selectedOrder.paymentStatus
                    )}`}
                  >
                    {selectedOrder.paymentStatus}
                  </span>
                </div>

                <div className="text-xs leading-relaxed">
                  <p className="font-semibold text-light-on-surface mb-1">Alamat Pengiriman</p>
                  <p className="text-light-on-surface-variant">
                    {selectedOrder.shippingAddress}, {selectedOrder.district},{' '}
                    {selectedOrder.city}, {selectedOrder.province} {selectedOrder.postalCode}
                  </p>
                </div>

                <div className="border-y border-light-outline-variant py-3 flex flex-col gap-2">
                  <p className="text-xs font-semibold text-light-on-surface">Item Pesanan</p>
                  {selectedOrder.items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-2 text-xs">
                      <span className="text-light-on-surface-variant truncate">
                        {item.quantity}× {item.productName}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 text-sm font-bold pt-2 border-t border-light-outline-variant">
                    <span>Total</span>
                    <span className="text-light-primary tabular-nums">
                      {formatRupiah(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Status Update Form */}
                <form onSubmit={handleUpdateStatus} className="flex flex-col gap-3">
                  <label className="text-xs font-semibold text-light-on-surface">
                    Perbarui Status Pemenuhan
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setStatusDraft(e.target.value as OrderFulfillmentStatus)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-mono"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Catatan (opsional, mis. nomor resi)"
                    className="px-3 py-2 rounded border border-light-outline-variant text-xs"
                  />
                  {inlineError ? (
                    <p className="flex items-start gap-1.5 text-xs text-light-error font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {inlineError}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
                  >
                    Simpan Status
                  </button>
                </form>

                {/* Audit Trail */}
                <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2.5">
                  <p className="text-xs font-semibold text-light-on-surface">
                    Riwayat Perubahan Status
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {selectedOrder.statusHistory.map((ev) => (
                      <li
                        key={ev.id}
                        className="p-2.5 rounded bg-light-surface-container-low border border-light-outline-variant text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-light-on-surface">
                            {ev.status}
                          </span>
                          <span className="text-[10px] text-light-on-surface-variant tabular-nums">
                            {formatDateId(ev.createdAt, true)}
                          </span>
                        </div>
                        <p className="text-light-on-surface-variant mt-1">{ev.note}</p>
                        <p className="text-[10px] text-light-on-surface-variant mt-0.5">
                          Oleh: {ev.changedBy}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-sm text-light-on-surface-variant">Pilih pesanan untuk melihat detail.</p>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminPesananPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface flex items-center justify-center text-sm text-light-on-surface-variant">
          Memuat manajemen pesanan...
        </div>
      }
    >
      <PesananInner />
    </Suspense>
  );
}
