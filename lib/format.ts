export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return 'Rp ' + safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatShortRupiah(amount: number): string {
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000;
    return `Rp ${jt.toFixed(1).replace('.', ',')} jt`;
  }
  return formatRupiah(amount);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export function formatDateId(iso: string, includeTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = date.getDate().toString().padStart(2, '0');
  const month = MONTH_SHORT_ID[date.getMonth()];
  const year = date.getFullYear();
  if (!includeTime) return `${day} ${month} ${year}`;
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  return `${day} ${month} ${year}, ${hh}:${mm}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const d = now.getDate().toString().padStart(2, '0');
  const seq = Math.floor(100 + Math.random() * 899);
  return `LC-${y}${m}${d}-${seq}`;
}

export function generateMidtransId(): string {
  return `mid-trx-${Math.floor(1000000 + Math.random() * 8999999)}`;
}

export function generateSnapToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = 'snap-sbx-';
  for (let i = 0; i < 20; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

export function calculateShippingAndDiscount(subtotal: number, province?: string) {
  if (subtotal <= 0) {
    return { shippingCost: 0, discountAmount: 0, totalAmount: 0 };
  }
  const freeShippingProvinces = [
    'DKI Jakarta',
    'Jawa Barat',
    'Jawa Tengah',
    'Jawa Timur',
    'DI Yogyakarta',
    'Banten',
    'Bali',
  ];
  const baseShipping = province && !freeShippingProvinces.includes(province) ? 40000 : 25000;
  const isPromoEligible = !province || freeShippingProvinces.includes(province);
  const discountAmount = isPromoEligible ? 25000 : 0;
  const totalAmount = Math.max(0, subtotal + baseShipping - discountAmount);
  return { shippingCost: baseShipping, discountAmount, totalAmount };
}
