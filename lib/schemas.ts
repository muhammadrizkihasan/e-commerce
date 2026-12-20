import { z } from 'zod';

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  customerEmail: z.string().trim().email('Format email tidak valid').max(160),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, 'Nomor WhatsApp tidak valid'),
  shippingAddress: z.string().trim().min(8, 'Alamat lengkap minimal 8 karakter').max(400),
  province: z.string().trim().min(2, 'Pilih provinsi').max(80),
  city: z.string().trim().min(2, 'Kota/Kabupaten wajib diisi').max(80),
  district: z.string().trim().min(2, 'Kecamatan wajib diisi').max(80),
  postalCode: z
    .string()
    .trim()
    .regex(/^[0-9]{5}$/, 'Kode pos harus 5 digit angka'),
  orderNote: z.string().trim().max(250).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, 'Keranjang belanja kosong'),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const productFormSchema = z.object({
  name: z.string().trim().min(3, 'Nama produk minimal 3 karakter').max(140),
  categoryId: z.string().min(1, 'Pilih kategori'),
  price: z.coerce.number().int().min(1000, 'Harga minimal Rp 1.000'),
  stock: z.coerce.number().int().min(0, 'Stok tidak boleh negatif'),
  imageUrl: z.string().trim().max(1000).optional(),
  description: z.string().trim().max(1200).optional(),
  material: z.string().trim().max(80).optional(),
  capacity: z.string().trim().max(60).optional(),
  laptopFit: z.string().trim().max(60).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
});

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Nama kategori minimal 2 karakter').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug minimal 2 karakter')
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan tanda hubung'),
  description: z.string().trim().max(300).optional(),
  status: z.enum(['Aktif', 'Diarsipkan']).default('Aktif'),
});
