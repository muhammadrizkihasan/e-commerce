'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { formatRupiah } from '@/lib/format';
import { ProductImage } from '@/components/common/ProductImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, products, cartCount, cartSubtotal, updateCartQty, removeFromCart } = useStore();

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return { ...ci, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Keranjang belanja">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-light-inverse-surface/50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border-l border-light-outline-variant h-full flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div>
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Keranjang Belanja
                </h2>
                <p className="text-xs text-light-on-surface-variant tabular-nums">
                  {cartCount} unit dalam keranjang
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="w-9 h-9 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
              {items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
                  <div className="w-12 h-12 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="font-headline text-base font-semibold text-light-on-surface">
                    Keranjang masih kosong
                  </p>
                  <p className="text-sm text-light-on-surface-variant max-w-xs">
                    Pilih tas kanvas atau aksesori favoritmu dari katalog LokaCarry.
                  </p>
                  <Link
                    href="/katalog"
                    onClick={onClose}
                    className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
                  >
                    Jelajahi Katalog
                  </Link>
                </div>
              ) : (
                items.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3 pb-4 border-b border-light-outline-variant last:border-b-0"
                  >
                    <Link
                      href={`/produk/${product.slug}`}
                      onClick={onClose}
                      className="w-20 h-16 shrink-0 rounded bg-light-surface-container-low border border-light-outline-variant overflow-hidden"
                    >
                      <ProductImage src={product.imageUrl} alt={product.name} />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/produk/${product.slug}`}
                          onClick={onClose}
                          className="text-sm font-semibold text-light-on-surface hover:text-light-primary leading-snug line-clamp-2"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Hapus ${product.name}`}
                          className="text-light-on-surface-variant hover:text-light-error p-1 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs text-light-on-surface-variant tabular-nums">
                        {formatRupiah(product.price)} / unit
                      </span>
                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-light-outline-variant rounded bg-light-surface-container-low">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, quantity - 1)}
                            aria-label="Kurangi jumlah"
                            className="w-7 h-7 inline-flex items-center justify-center hover:bg-light-surface-container"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, quantity + 1)}
                            disabled={quantity >= product.stock}
                            aria-label="Tambah jumlah"
                            className="w-7 h-7 inline-flex items-center justify-center hover:bg-light-surface-container disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-light-on-surface tabular-nums">
                          {formatRupiah(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 ? (
              <div className="px-6 py-4 border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-light-on-surface-variant">Subtotal</span>
                  <span className="font-headline text-lg font-bold text-light-primary tabular-nums">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/keranjang"
                    onClick={onClose}
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-sm font-semibold text-light-on-surface hover:border-light-outline transition-colors whitespace-nowrap"
                  >
                    Lihat Keranjang
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={onClose}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
