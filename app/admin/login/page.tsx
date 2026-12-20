'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, AlertCircle, LogIn } from 'lucide-react';
import { BrandMark } from '@/components/common/BrandMark';
import { useStore } from '@/components/providers/StoreProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { authReady, user, isAdmin, loginWithEmail, logoutAdmin } = useStore();
  const [email, setEmail] = useState('admin@lokacarry.id');
  const [password, setPassword] = useState('admin123');
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && user && isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [authReady, user, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSigningIn(true);
    try {
      const result = await loginWithEmail(email, password);
      if (!result.ok) {
        setError(result.error || 'Email atau kata sandi salah.');
        return;
      }
      if (result.isAdmin) {
        router.replace('/admin/dashboard');
      } else {
        setError('Akun ini berhasil masuk sebagai pelanggan, tetapi tidak memiliki hak akses Admin.');
      }
    } finally {
      setSigningIn(false);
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
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-light-primary">
          Admin Portal · Next.js API
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <BrandMark size={40} />
            <h1 className="font-headline text-2xl font-bold text-light-on-surface mt-1">
              Masuk Dashboard Admin
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Masuk menggunakan akun Admin LokaCarry (default: admin@lokacarry.id / admin123).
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

          {user && !isAdmin ? (
            <div className="p-3.5 rounded bg-light-secondary-container text-light-on-secondary-container border border-light-secondary/30 text-xs flex flex-col gap-2">
              <p>
                Saat ini masuk sebagai <strong>{user.email}</strong> (Role: Pelanggan).
              </p>
              <button
                type="button"
                onClick={() => void logoutAdmin()}
                className="self-start font-semibold underline"
              >
                Keluar &amp; ganti akun
              </button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-email" className="text-xs font-semibold text-light-on-surface">
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="admin-password" className="text-xs font-semibold text-light-on-surface">
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!authReady || signingIn}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              {signingIn ? 'Memproses...' : 'Masuk Dashboard Admin'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
