'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, X, Archive, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ProductImage } from '@/components/common/ProductImage';
import { useStore } from '@/components/providers/StoreProvider';
import { formatRupiah, slugify } from '@/lib/format';
import { productFormSchema } from '@/lib/schemas';
import { Product } from '@/lib/types';

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '350000',
  stock: '10',
  imageUrl: '/images/prod_ransel_rinjani.jpg',
  description: '',
  material: 'Kanvas Lilin 14 oz',
  capacity: 'Standar Harian',
  laptopFit: 'Hingga 15 Inci',
  isActive: true,
  isFeatured: false,
  isNew: true,
};

export default function AdminProdukPage() {
  const {
    products,
    categories,
    createProduct,
    updateProduct,
    toggleProductActive,
    deleteProduct,
  } = useStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'semua' && p.categoryId !== categoryFilter) return false;
      if (statusFilter === 'aktif' && !p.isActive) return false;
      if (statusFilter === 'nonaktif' && p.isActive) return false;
      if (q && !`${p.name} ${p.sku} ${p.categoryName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const openAdd = () => {
    setEditingProduct(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories.find((c) => c.status === 'Aktif')?.id || categories[0]?.id || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      categoryId: p.categoryId,
      price: String(p.price),
      stock: String(p.stock),
      imageUrl: p.imageUrl,
      description: p.description,
      material: p.specs.material,
      capacity: p.specs.capacity,
      laptopFit: p.specs.laptopFit,
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      isNew: p.isNew,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = productFormSchema.safeParse(form);
    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      });
      setErrors(nextErr);
      return;
    }

    if (editingProduct) {
      await updateProduct(editingProduct.id, {
        name: parsed.data.name,
        categoryId: parsed.data.categoryId,
        price: parsed.data.price,
        stock: parsed.data.stock,
        imageUrl: parsed.data.imageUrl || editingProduct.imageUrl,
        description: parsed.data.description || editingProduct.description,
        isActive: parsed.data.isActive,
        isFeatured: parsed.data.isFeatured,
        isNew: parsed.data.isNew,
        specs: {
          ...editingProduct.specs,
          material: parsed.data.material || editingProduct.specs.material,
          capacity: parsed.data.capacity || editingProduct.specs.capacity,
          laptopFit: parsed.data.laptopFit || editingProduct.specs.laptopFit,
        },
      });
    } else {
      await createProduct(parsed.data);
    }
    setModalOpen(false);
  };

  return (
    <AdminShell title="Manajemen Produk">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight">
              Manajemen Produk
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Total <span className="tabular-nums font-semibold text-light-on-surface">{products.length}</span> produk terdaftar ({products.filter((p) => p.isActive).length} aktif).
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Produk
          </button>
        </div>

        {/* Filters */}
        <div className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk atau SKU..."
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-sm focus:outline-none focus:border-light-primary focus:bg-white"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium"
          >
            <option value="semua">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'semua' | 'aktif' | 'nonaktif')}
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium"
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>

        {/* Products Table */}
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                  <th className="py-3 px-4">Produk</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Harga</th>
                  <th className="py-3 px-4">Stok</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((prod) => (
                  <tr key={prod.id} className="hover:bg-light-surface-container-low/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-12 h-10 rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0">
                          <ProductImage
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-light-on-surface truncate">
                            {prod.name}
                          </p>
                          <p className="font-mono text-[11px] text-light-on-surface-variant">
                            {prod.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-light-on-surface-variant">
                      {prod.categoryName}
                    </td>
                    <td className="py-3 px-4 font-semibold tabular-nums whitespace-nowrap">
                      {formatRupiah(prod.price)}
                    </td>
                    <td className="py-3 px-4 tabular-nums whitespace-nowrap">
                      {prod.stock === 0 ? (
                        <span className="text-light-error font-semibold">0 (Habis)</span>
                      ) : prod.stock <= 3 ? (
                        <span className="text-light-secondary font-semibold">{prod.stock}</span>
                      ) : (
                        <span>{prod.stock}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-sm text-xs font-semibold ${
                          prod.isActive
                            ? 'bg-light-surface-variant text-light-primary'
                            : 'bg-light-surface-container-highest text-light-on-surface-variant'
                        }`}
                      >
                        {prod.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(prod)}
                          aria-label={`Edit ${prod.name}`}
                          className="p-1.5 rounded text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleProductActive(prod.id)}
                          aria-label={prod.isActive ? `Arsipkan ${prod.name}` : `Aktifkan ${prod.name}`}
                          className="p-1.5 rounded text-light-on-surface-variant hover:text-light-secondary hover:bg-light-surface-container-low"
                        >
                          {prod.isActive ? (
                            <Archive className="w-4 h-4" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(prod)}
                          aria-label={`Hapus ${prod.name}`}
                          className="p-1.5 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40"
                        >
                          <Trash2 className="w-4 h-4" />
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
              Tidak ada produk yang cocok dengan filter pencarian.
            </div>
          ) : null}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between sticky top-0 bg-light-surface-container-lowest">
              <h2 className="font-headline text-lg font-bold">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Tutup modal">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Nama Produk</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                />
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  Slug: {slugify(form.name) || 'otomatis-dari-nama'}
                </span>
                {errors.name ? <p className="text-xs text-light-error">{errors.name}</p> : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Kategori</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Harga (Rp)</label>
                  <input
                    type="number"
                    min={1000}
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm tabular-nums"
                  />
                  {errors.price ? <p className="text-xs text-light-error">{errors.price}</p> : null}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Stok</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm tabular-nums"
                  />
                  {errors.stock ? <p className="text-xs text-light-error">{errors.stock}</p> : null}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">URL Gambar Produk</label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Material</label>
                  <input
                    type="text"
                    value={form.material}
                    onChange={(e) => setForm((f) => ({ ...f, material: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Kapasitas</label>
                  <input
                    type="text"
                    value={form.capacity}
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold">Kompartemen</label>
                  <input
                    type="text"
                    value={form.laptopFit}
                    onChange={(e) => setForm((f) => ({ ...f, laptopFit: e.target.value }))}
                    className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Deskripsi</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="accent-light-primary"
                />
                <span>Tampilkan sebagai produk aktif di katalog toko</span>
              </label>

              <div className="pt-3 border-t border-light-outline-variant flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
                >
                  {editingProduct ? 'Simpan Perubahan' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Confirm Modal */}
      {deleteTarget ? (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold">Hapus Produk?</h2>
            <p className="text-sm text-light-on-surface-variant">
              Produk <strong>{deleteTarget.name}</strong> akan dihapus permanen dari katalog.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-sm font-semibold"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
