export interface ProductVariant {
  id: string;
  sku: string;
  barcode?: string;
  label: string; // e.g., "Hũ lẻ 70ml", "Lốc 6 hũ", "Hộp quà 6 hũ"
  packSpec: string; // e.g., "60 Hũ/Thùng"
  price: number; // Giá bán lẻ (VND)
  casePrice?: number; // Giá thùng (VND)
  stock: number;
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: 'DTNest' | 'KhaNest' | 'Okinawa' | 'Khasea' | 'Baby Joy';
  categorySlug: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  usage: string;
  origin: string;
  images: string[];
  variants: ProductVariant[];
  featured: boolean;
  isNew: boolean;
  rating: number;
  soldCount: number;
  active: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  featured: boolean;
  order: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  street: string;
  isDefault: boolean;
}

export interface RepurchaseReminder {
  id: string;
  productId: string;
  variantId: string;
  intervalDays: number;
  nextDate: string;
  enabled: boolean;
  note?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipping'
  | 'completed'
  | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  productSlug: string;
  categorySlug: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  code: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  paymentMethod: 'cod' | 'bank_transfer';
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  note?: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: 'customer' | 'admin';
  joinedAt: string;
  addresses: Address[];
  reminders: RepurchaseReminder[];
}

export interface StoreSettings {
  companyName: string;
  brandName: string;
  hotline: string;
  salesPhone: string;
  email: string;
  website: string;
  address: string;
  taxCode: string;
  bankInfo: string;
  freeShipThreshold: number;
  defaultShippingFee: number;
}
