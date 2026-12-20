'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { formatRupiah } from '@/lib/format';
import { useStore } from '@/components/providers/StoreProvider';
import { ProductImage } from '@/components/common/ProductImage';

interface ProductCardProps {
  product: Product;
  variant?: 'filled' | 'outlined';
}

export function ProductCard({ product, variant = 'filled' }: ProductCardProps) {
  const { addToCart } = useStore();
  const isOutOfStock = product.stock <= 0;

  return (
    <article className="group h-full flex flex-col justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden transition-all duration-200 hover:border-light-outline hover:-translate-y-0.5">
      <div>
        <Link
          href={`/produk/${product.slug}`}
          className="block aspect-[4/3] bg-light-surface-container-low overflow-hidden"
        >
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              isOutOfStock ? 'opacity-75' : ''
            }`}
          />
        </Link>

        <div className="p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium">
            <span className="text-light-on-surface-variant truncate">
              {product.isNew ? 'Baru · ' : ''}
              {product.categoryName}
            </span>
            {isOutOfStock ? (
              <span className="px-2 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container font-semibold shrink-0">
                Habis
              </span>
            ) : product.stock <= 3 ? (
              <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-semibold tabular-nums shrink-0">
                Sisa {product.stock}
              </span>
            ) : (
              <span className="text-light-on-surface-variant tabular-nums shrink-0">
                Stok: {product.stock}
              </span>
            )}
          </div>

          <Link
            href={`/produk/${product.slug}`}
            className="text-base font-semibold text-light-on-surface hover:text-light-primary transition-colors leading-snug"
          >
            {product.name}
          </Link>

          <p
            className={`text-base font-semibold tabular-nums ${
              isOutOfStock ? 'text-light-on-surface-variant' : 'text-light-on-surface'
            }`}
          >
            {formatRupiah(product.price)}
          </p>
        </div>
      </div>

      <footer className="px-4 pb-4">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => addToCart(product.id, 1)}
          className={`w-full inline-flex items-center justify-center px-4 py-2.5 rounded text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
            isOutOfStock
              ? 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed opacity-75'
              : variant === 'outlined'
              ? 'bg-light-surface-container-lowest text-light-primary border border-light-primary hover:bg-light-primary hover:text-light-on-primary'
              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          }`}
        >
          {isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </button>
      </footer>
    </article>
  );
}
