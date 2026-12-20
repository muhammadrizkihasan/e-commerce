'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  Category,
  Product,
  CartItem,
  Order,
  OrderStatusEvent,
  UserProfile,
  PaymentRecord,
  AdminUser,
  NotificationItem,
  OrderFulfillmentStatus,
  PaymentStatus,
} from '@/lib/types';

export interface ToastState {
  message: string;
  tone: 'default' | 'success' | 'error';
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  orderNote?: string;
  paymentMethod?: string;
  paymentOutcome?: PaymentStatus;
  shippingCost?: number;
  discountAmount?: number;
  itemsOverride?: CartItem[];
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
}

interface StoreContextValue {
  hydrated: boolean;
  loadingData: boolean;
  authReady: boolean;
  user: AuthUser | null;
  isAdmin: boolean;
  isCatalogSeeded: boolean;
  seeding: boolean;
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  orders: Order[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  adminUser: AdminUser | null;
  userProfile: UserProfile | null;
  toast: ToastState | null;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;

  // Auth (Next.js API)
  registerWithEmail: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; isAdmin?: boolean; error?: string }>;
  updateUserProfile: (data: { name: string; phone: string; address: string }) => Promise<{ ok: boolean; error?: string }>;
  deleteUserAccount: () => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;

  // Data operations
  refreshData: () => Promise<void>;
  seedCatalogToFirestore: () => Promise<{ ok: boolean; error?: string }>;
  loadOrderHistory: (orderId: string) => Promise<OrderStatusEvent[]>;

  // Cart
  addToCart: (productId: string, quantity?: number) => boolean;
  updateCartQty: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  // Products
  createProduct: (data: {
    name: string;
    categoryId: string;
    price: number;
    stock: number;
    description?: string;
    material?: string;
    capacity?: string;
    laptopFit?: string;
    imageUrl?: string;
    highlights?: string[];
    isActive?: boolean;
    isFeatured?: boolean;
    isNew?: boolean;
  }) => Promise<Product | null>;
  updateProduct: (id: string, patch: Partial<Product>) => Promise<void>;
  toggleProductActive: (id: string) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Categories
  createCategory: (data: { name: string; description?: string; status: 'Aktif' | 'Diarsipkan' }) => Promise<Category | null>;
  updateCategory: (id: string, patch: Partial<Category>) => Promise<void>;
  archiveCategory: (id: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  // Orders & Payments
  createOrder: (input: CreateOrderInput) => Promise<{ ok: boolean; orderNumber: string; order: Order | null; error?: string }>;
  updateOrderFulfillmentStatus: (
    orderId: string,
    status: OrderFulfillmentStatus,
    note?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  updateOrderPaymentStatus: (orderId: string, paymentStatus: PaymentStatus, method?: string) => Promise<void>;
  markNotificationsRead: () => Promise<void>;

  // Helpers
  getProductBySlug: (slug: string) => Product | undefined;
  getOrderByNumberOrId: (q: string) => Order | undefined;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);
const CART_STORAGE_KEY = 'lokacarry_cart_v1';

function toAuthUser(profile: UserProfile | null): AuthUser | null {
  if (!profile) return null;
  return {
    uid: profile.uid,
    email: profile.email,
    displayName: profile.name,
    emailVerified: true,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'default') => {
    setToast({ message, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Load cart from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
        setProducts(data.products || []);
        setOrders(data.orders || []);
        setPayments(data.payments || []);
        setNotifications(data.notifications || []);
        setUserProfile(data.user || null);
        setIsAdmin(Boolean(data.isAdmin));
      }
    } catch {
      // ignore
    } finally {
      setLoadingData(false);
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const user = useMemo(() => toAuthUser(userProfile), [userProfile]);

  const registerWithEmail = useCallback(
    async (data: { name: string; email: string; password: string; phone?: string; address?: string }) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) {
          const msg = json.error || 'Gagal mendaftar.';
          showToast(msg, 'error');
          return { ok: false, error: msg };
        }
        setUserProfile(json.user);
        setIsAdmin(Boolean(json.isAdmin));
        showToast(`Akun berhasil dibuat. Selamat datang, ${json.user.name}!`, 'success');
        await refreshData();
        return { ok: true };
      } catch {
        const msg = 'Terjadi kesalahan jaringan saat mendaftar.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [showToast, refreshData]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const json = await res.json();
        if (!res.ok) {
          const msg = json.error || 'Email atau kata sandi salah.';
          showToast(msg, 'error');
          return { ok: false, error: msg };
        }
        setUserProfile(json.user);
        setIsAdmin(Boolean(json.isAdmin));
        showToast(`Berhasil masuk sebagai ${json.user.name || json.user.email}.`, 'success');
        await refreshData();
        return { ok: true, isAdmin: Boolean(json.isAdmin) };
      } catch {
        const msg = 'Terjadi kesalahan jaringan saat masuk.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [showToast, refreshData]
  );

  const updateUserProfile = useCallback(
    async (data: { name: string; phone: string; address: string }) => {
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!res.ok) {
          const msg = json.error || 'Gagal memperbarui profil.';
          showToast(msg, 'error');
          return { ok: false, error: msg };
        }
        setUserProfile(json.user);
        showToast('Profil akun berhasil diperbarui.', 'success');
        return { ok: true };
      } catch {
        const msg = 'Gagal memperbarui profil.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
    },
    [showToast]
  );

  const deleteUserAccount = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/profile', { method: 'DELETE' });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        const msg = json.error || 'Gagal menghapus akun.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      setUserProfile(null);
      setIsAdmin(false);
      setOrders([]);
      setPayments([]);
      setNotifications([]);
      showToast('Akun Anda berhasil dihapus.', 'default');
      return { ok: true };
    } catch {
      const msg = 'Gagal menghapus akun.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }
  }, [showToast]);

  const logoutAdmin = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUserProfile(null);
    setIsAdmin(false);
    setOrders([]);
    setPayments([]);
    setNotifications([]);
    showToast('Berhasil keluar dari akun.', 'default');
  }, [showToast]);

  const seedCatalogToFirestore = useCallback(async () => {
    await refreshData();
    showToast('Katalog sudah dimuat dari backend Next.js.', 'success');
    return { ok: true };
  }, [refreshData, showToast]);

  const loadOrderHistory = useCallback(
    async (orderId: string) => {
      const found = orders.find((o) => o.id === orderId);
      return found?.statusHistory || [];
    },
    [orders]
  );

  // Cart
  const addToCart = useCallback(
    (productId: string, quantity = 1) => {
      const product = products.find((p) => p.id === productId);
      if (!product || !product.isActive || product.stock <= 0) {
        showToast('Produk tidak tersedia atau stok habis.', 'error');
        return false;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + quantity);
          return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i));
        }
        return [...prev, { productId, quantity: Math.min(product.stock, quantity) }];
      });
      showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
      return true;
    },
    [products, showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((i) => i.productId !== productId));
        return;
      }
      const product = products.find((p) => p.id === productId);
      const maxStock = product ? product.stock : quantity;
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(maxStock, quantity) } : i))
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Products CRUD
  const createProduct = useCallback(
    async (data: {
      name: string;
      categoryId: string;
      price: number;
      stock: number;
      description?: string;
      material?: string;
      capacity?: string;
      laptopFit?: string;
      imageUrl?: string;
      highlights?: string[];
      isActive?: boolean;
      isFeatured?: boolean;
      isNew?: boolean;
    }) => {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        showToast('Gagal menambahkan produk.', 'error');
        return null;
      }
      const json = await res.json();
      setProducts((prev) => [json.product, ...prev]);
      showToast('Produk berhasil ditambahkan.', 'success');
      return json.product as Product;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<Product>) => {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        showToast('Gagal memperbarui produk.', 'error');
        return;
      }
      const json = await res.json();
      setProducts((prev) => prev.map((p) => (p.id === id ? json.product : p)));
      showToast('Produk berhasil diperbarui.', 'success');
    },
    [showToast]
  );

  const toggleProductActive = useCallback(
    async (id: string) => {
      const prod = products.find((p) => p.id === id);
      if (!prod) return;
      await updateProduct(id, { isActive: !prod.isActive });
    },
    [products, updateProduct]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('Gagal menghapus produk.', 'error');
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Produk berhasil dihapus.', 'default');
    },
    [showToast]
  );

  // Categories CRUD
  const createCategory = useCallback(
    async (data: { name: string; description?: string; status: 'Aktif' | 'Diarsipkan' }) => {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        showToast('Gagal menambahkan kategori.', 'error');
        return null;
      }
      const json = await res.json();
      setCategories((prev) => [...prev, json.category]);
      showToast('Kategori berhasil ditambahkan.', 'success');
      return json.category as Category;
    },
    [showToast]
  );

  const updateCategory = useCallback(
    async (id: string, patch: Partial<Category>) => {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        showToast('Gagal memperbarui kategori.', 'error');
        return;
      }
      const json = await res.json();
      setCategories((prev) => prev.map((c) => (c.id === id ? json.category : c)));
      showToast('Kategori berhasil diperbarui.', 'success');
    },
    [showToast]
  );

  const archiveCategory = useCallback(
    async (id: string) => {
      const cat = categories.find((c) => c.id === id);
      if (!cat) return;
      await updateCategory(id, { status: cat.status === 'Aktif' ? 'Diarsipkan' : 'Aktif' });
    },
    [categories, updateCategory]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('Gagal menghapus kategori.', 'error');
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Kategori berhasil dihapus.', 'default');
    },
    [showToast]
  );

  // Orders & Payments
  const createOrder = useCallback(
    async (input: CreateOrderInput) => {
      const itemsToUse = input.itemsOverride && input.itemsOverride.length > 0 ? input.itemsOverride : cart;
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, items: itemsToUse }),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || 'Gagal membuat pesanan.';
        showToast(msg, 'error');
        return { ok: false, orderNumber: '', order: null, error: msg };
      }
      setOrders((prev) => [json.order, ...prev]);
      setPayments((prev) => [json.payment, ...prev]);
      if (!input.itemsOverride) {
        setCart([]);
      }
      await refreshData();
      showToast(`Pesanan ${json.order.orderNumber} berhasil dibuat.`, 'success');
      return { ok: true, orderNumber: json.order.orderNumber, order: json.order as Order };
    },
    [cart, refreshData, showToast]
  );

  const updateOrderFulfillmentStatus = useCallback(
    async (orderId: string, status: OrderFulfillmentStatus, note?: string) => {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderStatus: status, note }),
      });
      if (!res.ok) {
        const msg = 'Gagal memperbarui status pesanan.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      const json = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? json.order : o)));
      showToast('Status pesanan diperbarui.', 'success');
      return { ok: true };
    },
    [showToast]
  );

  const updateOrderPaymentStatus = useCallback(
    async (orderId: string, paymentStatus: PaymentStatus, method?: string) => {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus, paymentMethod: method }),
      });
      if (!res.ok) {
        showToast('Gagal memperbarui status pembayaran.', 'error');
        return;
      }
      await refreshData();
      showToast('Status pembayaran diperbarui.', 'success');
    },
    [refreshData, showToast]
  );

  const markNotificationsRead = useCallback(async () => {
    await fetch('/api/notifications', { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return acc + (prod ? prod.price * item.quantity : 0);
      }, 0),
    [cart, products]
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const adminUser: AdminUser | null = useMemo(() => {
    if (!userProfile || !isAdmin) return null;
    return {
      id: userProfile.uid,
      name: userProfile.name,
      email: userProfile.email,
      role: 'ADMIN',
    };
  }, [userProfile, isAdmin]);

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const getOrderByNumberOrId = useCallback(
    (q: string) => {
      const trimmed = q.trim().toLowerCase();
      return orders.find(
        (o) => o.id.toLowerCase() === trimmed || o.orderNumber.toLowerCase() === trimmed
      );
    },
    [orders]
  );

  const value: StoreContextValue = useMemo(
    () => ({
      hydrated: authReady,
      loadingData,
      authReady,
      user,
      isAdmin,
      isCatalogSeeded: products.length > 0,
      seeding: false,
      categories,
      products,
      cart,
      cartCount,
      cartSubtotal,
      orders,
      payments,
      notifications,
      unreadNotificationsCount,
      adminUser,
      userProfile,
      toast,
      showToast,
      dismissToast,
      registerWithEmail,
      loginWithEmail,
      updateUserProfile,
      deleteUserAccount,
      logoutAdmin,
      refreshData,
      seedCatalogToFirestore,
      loadOrderHistory,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      createProduct,
      updateProduct,
      toggleProductActive,
      deleteProduct,
      createCategory,
      updateCategory,
      archiveCategory,
      deleteCategory,
      createOrder,
      updateOrderFulfillmentStatus,
      updateOrderPaymentStatus,
      markNotificationsRead,
      getProductBySlug,
      getOrderByNumberOrId,
    }),
    [
      authReady,
      loadingData,
      user,
      isAdmin,
      categories,
      products,
      cart,
      cartCount,
      cartSubtotal,
      orders,
      payments,
      notifications,
      unreadNotificationsCount,
      adminUser,
      userProfile,
      toast,
      showToast,
      dismissToast,
      registerWithEmail,
      loginWithEmail,
      updateUserProfile,
      deleteUserAccount,
      logoutAdmin,
      refreshData,
      seedCatalogToFirestore,
      loadOrderHistory,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      createProduct,
      updateProduct,
      toggleProductActive,
      deleteProduct,
      createCategory,
      updateCategory,
      archiveCategory,
      deleteCategory,
      createOrder,
      updateOrderFulfillmentStatus,
      updateOrderPaymentStatus,
      markNotificationsRead,
      getProductBySlug,
      getOrderByNumberOrId,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus digunakan di dalam StoreProvider.');
  return ctx;
}
