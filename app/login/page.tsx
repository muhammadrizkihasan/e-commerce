'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, LogIn } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useStore } from '@/components/providers/StoreProvider';

export default function LoginPage() {
  const router = useRouter();
  const { authReady, user, loginWithEmail } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    setSubmitting(true);
    try {
      const res = await loginWithEmail(email, password);
      if (!res.ok) {
        setError(res.error || 'Email atau kata sandi salah.');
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
          href="/register"
          className="text-sm font-semibold text-light-primary hover:underline"
        >
          Daftar Akun
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <BrandMark size={40} />
            <h1 className="font-headline text-2xl font-bold text-light-on-surface mt-1">
              Masuk ke LokaCarry
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Masuk untuk mengelola profil, keranjang, dan riwayat pesanan Anda.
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
              <label htmlFor="login-email" className="text-xs font-semibold text-light-on-surface">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-light-on-surface">
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!authReady || submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="text-center text-xs text-light-on-surface-variant">
            Belum punya akun?{' '}
            <Link href="/register" className="font-semibold text-light-primary hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
