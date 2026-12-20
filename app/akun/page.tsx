'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Trash2, LogOut, UserCheck, AlertCircle } from 'lucide-react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import { useStore } from '@/components/providers/StoreProvider';

export default function AkunPage() {
  const router = useRouter();
  const {
    authReady,
    user,
    userProfile,
    isAdmin,
    updateUserProfile,
    deleteUserAccount,
    logoutAdmin,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && !user) {
      router.replace('/login');
    }
  }, [authReady, user, router]);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
      setPhone(userProfile.phone);
      setAddress(userProfile.address);
    } else if (user) {
      setName(user.displayName || '');
    }
  }, [userProfile, user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await updateUserProfile({ name, phone, address });
      if (!res.ok) {
        setError(res.error || 'Gagal memperbarui profil.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      const res = await deleteUserAccount();
      if (!res.ok) {
        setError(res.error || 'Gagal menghapus akun.');
        setConfirmDelete(false);
        return;
      }
      router.replace('/');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace('/');
  };

  if (!authReady || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <StoreHeader />
        <main className="flex-1 flex items-center justify-center p-6">
          <p className="text-sm text-light-on-surface-variant">Memuat data akun...</p>
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <StoreHeader />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Beranda
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Keluar
          </button>
        </div>

        <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-light-primary/10 text-light-primary flex items-center justify-center">
                <UserCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-headline text-xl font-bold text-light-on-surface">
                  Profil Akun
                </h1>
                <p className="text-xs text-light-on-surface-variant">{user.email}</p>
              </div>
            </div>
            {isAdmin ? (
              <Link
                href="/admin/dashboard"
                className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-light-primary-container"
              >
                Dashboard Admin
              </Link>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="p-3 rounded bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-start gap-2 text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleUpdate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-name" className="text-xs font-semibold text-light-on-surface">
                Nama Lengkap
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-phone" className="text-xs font-semibold text-light-on-surface">
                Nomor Telepon
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="profile-address" className="text-xs font-semibold text-light-on-surface">
                Alamat Pengiriman
              </label>
              <textarea
                id="profile-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat lengkap pengiriman"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </div>

        <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-error/30 flex flex-col gap-3">
          <h2 className="font-headline text-base font-bold text-light-error">
            Hapus Akun
          </h2>
          <p className="text-xs text-light-on-surface-variant">
            Menghapus akun akan menghapus data profil Anda secara permanen. Tindakan ini tidak dapat dibatalkan.
          </p>
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-error text-light-error text-xs font-semibold hover:bg-light-error-container"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Hapus Akun Saya
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-light-error text-light-on-error text-xs font-semibold disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus Permanen'}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 rounded border border-light-outline-variant text-xs font-semibold text-light-on-surface"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
