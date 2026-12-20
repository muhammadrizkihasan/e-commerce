import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/components/providers/StoreProvider';
import { FirebaseErrorBoundary } from '@/components/common/FirebaseErrorBoundary';

export const metadata: Metadata = {
  title: 'LokaCarry — Tas Kanvas Lilin & Aksesori Kulit Harian',
  description:
    'Toko resmi tas kanvas lilin dan aksesori kulit harian produksi Bandung dengan pembayaran Midtrans Snap dan dashboard admin.',
  openGraph: {
    title: 'LokaCarry — Tas Kanvas Lilin & Aksesori Kulit Harian',
    description:
      'Toko resmi tas kanvas lilin dan aksesori kulit harian produksi Bandung dengan pembayaran Midtrans Snap dan dashboard admin.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LokaCarry — Tas Kanvas Lilin & Aksesori Kulit Harian',
    description:
      'Toko resmi tas kanvas lilin dan aksesori kulit harian produksi Bandung dengan pembayaran Midtrans Snap dan dashboard admin.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-light-surface text-light-on-surface font-body min-h-screen antialiased"
        suppressHydrationWarning
      >
        <FirebaseErrorBoundary>
          <StoreProvider>{children}</StoreProvider>
        </FirebaseErrorBoundary>
      </body>
    </html>
  );
}
