'use client';

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Terjadi kendala saat terhubung ke Firebase.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error?.includes('Quota exceeded')) {
        readable = 'Kuota harian Firebase Firestore tercapai. Silakan coba lagi besok.';
      } else if (parsed.error) {
        readable = parsed.error;
      }
    } catch {
      readable = error.message || readable;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col items-center text-center gap-4">
            <span className="w-12 h-12 rounded-full bg-light-error-container text-light-error flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-xl font-bold text-light-on-surface">
                Gangguan Koneksi Firebase
              </h2>
              <p className="text-sm text-light-on-surface-variant mt-1 break-words">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
