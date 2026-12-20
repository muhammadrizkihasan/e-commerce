'use client';

import React, { useState } from 'react';
import { Plus, Edit2, Archive, Trash2, X, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useStore } from '@/components/providers/StoreProvider';
import { slugify } from '@/lib/format';
import { categoryFormSchema } from '@/lib/schemas';
import { Category, CategoryStatus } from '@/lib/types';

export default function AdminKategoriPage() {
  const { categories, products, createCategory, updateCategory, archiveCategory, deleteCategory } =
    useStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<CategoryStatus>('Aktif');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openAdd = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setStatus('Aktif');
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setStatus(cat.status);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = categoryFormSchema.safeParse({
      name,
      slug: slug || slugify(name),
      description,
      status,
    });
    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      });
      setErrors(nextErr);
      return;
    }

    if (editing) {
      await updateCategory(editing.id, parsed.data);
    } else {
      await createCategory(parsed.data);
    }
    setModalOpen(false);
  };

  return (
    <AdminShell title="Manajemen Kategori">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight">
              Manajemen Kategori
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              Kelompokkan lini tas dan aksesori. Kategori yang masih memiliki produk tidak dapat dihapus.
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Kategori
          </button>
        </div>

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                  <th className="py-3 px-4">Nama Kategori</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Jumlah Produk</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  return (
                    <tr key={cat.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-light-on-surface">{cat.name}</p>
                        <p className="text-xs text-light-on-surface-variant line-clamp-1 max-w-sm">
                          {cat.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-light-on-surface-variant whitespace-nowrap">
                        {cat.slug}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-semibold whitespace-nowrap">
                        {count} Produk
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-sm text-xs font-semibold ${
                            cat.status === 'Aktif'
                              ? 'bg-light-surface-variant text-light-primary'
                              : 'bg-light-surface-container-highest text-light-on-surface-variant'
                          }`}
                        >
                          {cat.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(cat)}
                            aria-label={`Edit ${cat.name}`}
                            className="p-1.5 rounded text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void archiveCategory(cat.id)}
                            aria-label={
                              cat.status === 'Aktif' ? `Arsipkan ${cat.name}` : `Aktifkan ${cat.name}`
                            }
                            className="p-1.5 rounded text-light-on-surface-variant hover:text-light-secondary hover:bg-light-surface-container-low"
                          >
                            {cat.status === 'Aktif' ? (
                              <Archive className="w-4 h-4" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteCategory(cat.id)}
                            aria-label={`Hapus ${cat.name}`}
                            className="p-1.5 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">
                {editing ? 'Edit Kategori' : 'Tambah Kategori'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Tutup modal">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Nama Kategori</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!editing) setSlug(slugify(val));
                  }}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                />
                {errors.name ? <p className="text-xs text-light-error">{errors.name}</p> : null}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Slug URL</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="px-3 py-2 rounded border border-light-outline-variant font-mono text-xs"
                />
                {errors.slug ? <p className="text-xs text-light-error">{errors.slug}</p> : null}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Deskripsi</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CategoryStatus)}
                  className="px-3 py-2 rounded border border-light-outline-variant text-sm"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Diarsipkan">Diarsipkan</option>
                </select>
              </div>

              <div className="pt-3 border-t border-light-outline-variant flex justify-end gap-2">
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
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
