'use client';

import React, { useState, useMemo } from 'react';
import { Search, Eye, X, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useStore } from '@/components/providers/StoreProvider';
import { formatDateId, formatRupiah } from '@/lib/format';
import { PaymentRecord } from '@/lib/types';

function paymentBadge(status: string) {
  if (status === 'PAID') return 'bg-light-surface-variant text-light-primary';
  if (status === 'PENDING') return 'bg-light-secondary-container text-light-on-secondary-container';
  return 'bg-light-error-container text-light-on-error-container';
}

export default function AdminTransaksiPage() {
  const { payments, updateOrderPaymentStatus } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [detailTarget, setDetailTarget] = useState<PaymentRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== 'semua' && p.transactionStatus !== statusFilter) return false;
      if (
        q &&
        !`${p.orderNumber} ${p.providerTransactionId} ${p.paymentMethod}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [payments, search, statusFilter]);

  const handleSettle = async (pay: PaymentRecord) => {
    await updateOrderPaymentStatus(pay.orderId, 'PAID', 'Midtrans Snap');
    setDetailTarget((prev) =>
      prev && prev.id === pay.id
        ? { ...prev, transactionStatus: 'PAID', webhookStatus: 'settlement' }
        : prev
    );
  };

  return (
    <AdminShell title="Riwayat Transaksi">
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight">
            Riwayat Transaksi
          </h1>
          <p className="text-sm text-light-on-surface-variant mt-1">
            Catatan transaksi Midtrans Snap beserta status verifikasi webhook SHA-512.
          </p>
        </div>

        {/* Filters */}
        <div className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari Order ID, Midtrans ID, atau metode..."
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-sm focus:outline-none focus:border-light-primary focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium"
          >
            <option value="semua">Semua Status</option>
            <option value="PAID">PAID</option>
            <option value="PENDING">PENDING</option>
            <option value="EXPIRED">EXPIRED</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>

        {/* Transactions Table */}
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Midtrans ID</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Webhook</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-light-surface-container-low/50">
                    <td className="py-3 px-4 font-mono text-xs font-semibold whitespace-nowrap">
                      {pay.orderNumber}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-light-on-surface-variant whitespace-nowrap">
                      {pay.providerTransactionId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{pay.paymentMethod}</td>
                    <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                      {formatRupiah(pay.grossAmount)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm font-mono text-[11px] font-semibold ${paymentBadge(
                          pay.transactionStatus
                        )}`}
                      >
                        {pay.transactionStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-light-on-surface-variant whitespace-nowrap">
                      {pay.webhookStatus}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {pay.transactionStatus === 'PENDING' ? (
                          <button
                            type="button"
                            onClick={() => handleSettle(pay)}
                            className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-light-primary-container"
                          >
                            Tandai PAID
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setDetailTarget(pay)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant text-xs font-semibold hover:border-light-outline"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-light-on-surface-variant">
              Tidak ada transaksi ditemukan.
            </div>
          ) : null}
        </div>
      </div>

      {/* Transaction Detail Modal */}
      {detailTarget ? (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">Detail Transaksi</h2>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                aria-label="Tutup modal detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 flex flex-col gap-4 text-sm">
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <dt className="text-light-on-surface-variant">Order ID</dt>
                  <dd className="font-mono font-semibold mt-1">{detailTarget.orderNumber}</dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <dt className="text-light-on-surface-variant">Status</dt>
                  <dd className="font-mono font-semibold mt-1">{detailTarget.transactionStatus}</dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant col-span-2">
                  <dt className="text-light-on-surface-variant">Midtrans Transaction ID</dt>
                  <dd className="font-mono font-semibold mt-1">
                    {detailTarget.providerTransactionId}
                  </dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant col-span-2">
                  <dt className="text-light-on-surface-variant">Snap Token</dt>
                  <dd className="font-mono text-[11px] break-all mt-1">{detailTarget.snapToken}</dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <dt className="text-light-on-surface-variant">Metode</dt>
                  <dd className="font-semibold mt-1">{detailTarget.paymentMethod}</dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <dt className="text-light-on-surface-variant">Gross Amount</dt>
                  <dd className="font-bold text-light-primary tabular-nums mt-1">
                    {formatRupiah(detailTarget.grossAmount)}
                  </dd>
                </div>
                <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant col-span-2">
                  <dt className="text-light-on-surface-variant">Waktu Dibuat</dt>
                  <dd className="font-medium tabular-nums mt-1">
                    {formatDateId(detailTarget.createdAt, true)}
                  </dd>
                </div>
              </dl>

              <div className="p-3 rounded bg-light-surface-variant/45 border border-light-outline-variant flex items-start gap-2 text-xs">
                <ShieldCheck className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
                <span>
                  Verifikasi webhook signature SHA-512 aktif saat{' '}
                  <code className="font-mono">MIDTRANS_SERVER_KEY</code> dikonfigurasi.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                {detailTarget.transactionStatus === 'PENDING' ? (
                  <button
                    type="button"
                    onClick={() => handleSettle(detailTarget)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-light-primary-container"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Simulasikan Settlement (PAID)
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDetailTarget(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-semibold"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
