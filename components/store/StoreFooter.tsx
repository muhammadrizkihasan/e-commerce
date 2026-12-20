import React from 'react';
import Link from 'next/link';

export function StoreFooter() {
  return (
    <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-headline text-lg font-bold text-light-on-surface">LokaCarry</span>
          <p className="text-sm text-light-on-surface-variant max-w-xs leading-relaxed">
            Toko resmi tas kanvas lilin dan aksesori kulit harian. Diproduksi di Bandung, dikirim ke
            seluruh Indonesia.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-light-on-surface">Navigasi Toko</h3>
          <ul className="flex flex-col gap-1.5 text-sm text-light-on-surface-variant">
            <li>
              <Link href="/" className="hover:text-light-on-surface transition-colors">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/katalog" className="hover:text-light-on-surface transition-colors">
                Katalog Produk
              </Link>
            </li>
            <li>
              <Link href="/keranjang" className="hover:text-light-on-surface transition-colors">
                Keranjang Belanja
              </Link>
            </li>
            <li>
              <Link href="/pembayaran" className="hover:text-light-on-surface transition-colors">
                Lacak Status Pesanan
              </Link>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-light-on-surface">Pengelola &amp; Bantuan</h3>
          <ul className="flex flex-col gap-1.5 text-sm text-light-on-surface-variant">
            <li>WhatsApp: +62 812-3400-8890</li>
            <li>Email: halo@lokacarry.id</li>
            <li>
              <Link
                href="/admin/login"
                className="text-light-primary font-medium hover:underline"
              >
                Masuk Dashboard Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-light-on-surface-variant">
          <span>© 2026 LokaCarry. Seluruh hak cipta dilindungi.</span>
          <span>LokaCarry Official Store</span>
        </div>
      </div>
    </footer>
  );
}
