import { OrderStatus, Product } from '../types';

export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getMinPrice(product: Product): number {
  if (!product.variants.length) return 0;
  return Math.min(...product.variants.map((v) => v.price));
}

export function getMaxPrice(product: Product): number {
  if (!product.variants.length) return 0;
  return Math.max(...product.variants.map((v) => v.price));
}

export function getTotalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}

export function getProductUrl(product: Pick<Product, 'categorySlug' | 'slug'>): string {
  return `/san-pham/${product.categorySlug}/${product.slug}`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  pending: { label: 'Chờ xác nhận', color: '#9a5b00', bg: '#fef3c7' },
  confirmed: { label: 'Đang chuẩn bị', color: '#1d4ed8', bg: '#dbeafe' },
  shipping: { label: 'Đang giao hàng', color: '#6d28d9', bg: '#ede9fe' },
  completed: { label: 'Hoàn thành', color: '#047857', bg: '#d1fae5' },
  cancelled: { label: 'Đã hủy', color: '#b91c1c', bg: '#fee2e2' },
};
