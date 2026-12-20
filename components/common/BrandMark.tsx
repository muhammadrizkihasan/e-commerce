'use client';

import React from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#144226" />
      <path
        d="M8 10.5C8 8.567 9.567 7 11.5 7H16.5C18.433 7 20 8.567 20 10.5V11.5H8V10.5Z"
        stroke="#FFFFFF"
        strokeWidth="1.75"
      />
      <rect x="6.5" y="11.5" width="15" height="10" rx="2" stroke="#FFFFFF" strokeWidth="1.75" />
      <path d="M12 15.5H16" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
