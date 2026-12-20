'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, UserPlus } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useStore } from '@/components/providers/StoreProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { authReady, user, registerWithEmail } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && user) {
      router.replace('/akun');
    }
  }, [authReady, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerWithEmail({
        name,
        email,
        password,
        phone,
        address,
      });
      if (!res.ok) {
        setError(res.error || 'Gagal mendaftar.');
        return;
      }
      router.replace('/akun');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-6 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-on-surface-variant hover:text-light-on-surface"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Toko
        </Link>
        <Link
          href="/login"
          className="text-sm font-semibold text-light-primary hover:underline"
        >
          Masuk
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <BrandMark size={40} />
            <h1 className="font-headline text-2xl font-bold text-light-on-surface mt-1">
              Daftar Akun LokaCarry
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Buat akun baru untuk menyimpan profil pengiriman dan memantau pesanan.
            </p>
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-name" className="text-xs font-semibold text-light-on-surface">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-email" className="text-xs font-semibold text-light-on-surface">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-phone" className="text-xs font-semibold text-light-on-surface">
                Nomor Telepon (Opsional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-address" className="text-xs font-semibold text-light-on-surface">
                Alamat (Opsional)
              </label>
              <textarea
                id="reg-address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat lengkap pengiriman"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-password" className="text-xs font-semibold text-light-on-surface">
                Kata Sandi
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="reg-confirm" className="text-xs font-semibold text-light-on-surface">
                Konfirmasi Kata Sandi
              </label>
              <input
                id="reg-confirm"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!authReady || submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Mendaftar...' : 'Daftar Akun'}
            </button>
          </form>

          <p className="text-center text-xs text-light-on-surface-variant">
            Sudah punya akun?{' '}
            <Link href="/login" className="font-semibold text-light-primary hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
