import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  Category,
  Product,
  Order,
  PaymentRecord,
  NotificationItem,
  UserProfile,
} from '@/lib/types';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_ORDERS,
  SEED_PAYMENTS,
  SEED_NOTIFICATIONS,
} from '@/lib/seed-data';

export interface StoredUser extends UserProfile {
  passwordHash: string;
  role: 'ADMIN' | 'CUSTOMER';
}

export interface DbSchema {
  categories: Category[];
  products: Product[];
  orders: Order[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  users: StoredUser[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function createInitialDb(): DbSchema {
  const now = new Date().toISOString();
  return {
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    orders: SEED_ORDERS,
    payments: SEED_PAYMENTS,
    notifications: SEED_NOTIFICATIONS,
    users: [
      {
        uid: 'admin-1',
        name: 'Admin LokaCarry',
        email: 'admin@lokacarry.id',
        phone: '081234567890',
        address: 'Jl. Kemang Raya No. 12, Jakarta Selatan',
        passwordHash: hashPassword('admin123'),
        role: 'ADMIN',
        createdAt: now,
        updatedAt: now,
      },
      {
        uid: 'user-1',
        name: 'Pelanggan Demo',
        email: 'pelanggan@lokacarry.id',
        phone: '081298765432',
        address: 'Jl. Dago No. 45, Bandung',
        passwordHash: hashPassword('user123'),
        role: 'CUSTOMER',
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

export async function readDb(): Promise<DbSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as DbSchema;
  } catch {
    const initial = createInitialDb();
    await writeDb(initial);
    return initial;
  }
}

export async function writeDb(data: DbSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
