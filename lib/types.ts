export type CategoryStatus = 'Aktif' | 'Diarsipkan';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSpec {
  material: string;
  capacity: string;
  laptopFit: string;
  sku: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  highlights: string[];
  specs: ProductSpec;
  price: number;
  stock: number;
  imageUrl: string;
  isActive: boolean;
  isFeatured: boolean;
  isNew: boolean;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type PaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED';

export type OrderFulfillmentStatus =
  | 'PENDING_PAYMENT'
  | 'PROCESSING'
  | 'READY_TO_SHIP'
  | 'SHIPPED'
  | 'COMPLETED'
  | 'CANCELED';

export interface OrderItemSnapshot {
  productId: string;
  productSlug: string;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
  imageUrl: string;
}

export interface OrderStatusEvent {
  id: string;
  status: string;
  changedBy: string;
  note: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  ownerId?: string;
  provider: 'MIDTRANS_SNAP';
  providerTransactionId: string;
  snapToken: string;
  paymentMethod: string;
  grossAmount: number;
  transactionStatus: PaymentStatus;
  webhookStatus: string;
  vaNumber?: string;
  paidAt?: string;
  expiredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  ownerId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  orderNote?: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderFulfillmentStatus;
  paymentMethod: string;
  midtransTransactionId: string;
  snapToken: string;
  statusHistory: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN';
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  orderId?: string;
  ownerId?: string;
  orderNumber: string;
  message: string;
  type: 'paid' | 'pending' | 'expired';
  createdAt: string;
  read: boolean;
}
