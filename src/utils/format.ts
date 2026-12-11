import type React from 'react';
import {
  AnhSanPham,
  Banner,
  ChiTietDonHang,
  DatabaseSchema,
  DonHang,
  KhuyenMai,
  SanPham,
  TrangThaiDonHang,
} from '../types';

export function formatVND(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '0đ';
  const sign = amount < 0 ? '-' : '';
  const abs = Math.round(Math.abs(amount));

  if (abs >= 1_000_000 && abs % 10_000 === 0) {
    const val = new Intl.NumberFormat('vi-VN', {
      maximumFractionDigits: 2,
    }).format(abs / 1_000_000);
    return `${sign}${val}tr`;
  }

  if (abs >= 1_000 && abs < 1_000_000 && abs % 100 === 0) {
    const val = new Intl.NumberFormat('vi-VN', {
      maximumFractionDigits: 1,
    }).format(abs / 1_000);
    return `${sign}${val}k`;
  }

  return `${sign}${new Intl.NumberFormat('vi-VN', {
    maximumFractionDigits: 0,
  }).format(abs)}đ`;
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatDateOnly(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatNowSql(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function getFilterScrollOffset(): number {
  if (typeof window === 'undefined') return 84;
  const sidebar = document.querySelector<HTMLElement>('.dt-sidebar');
  if (sidebar) {
    const style = window.getComputedStyle(sidebar);
    if (style.display !== 'none') {
      const stickyTop = parseFloat(style.top);
      if (!Number.isNaN(stickyTop) && stickyTop > 0) {
        return stickyTop;
      }
    }
  }
  const header = document.querySelector<HTMLElement>('.dt-header');
  return (header?.getBoundingClientRect().height ?? 64) + 20;
}

export function isValidPhone10(phone: string): boolean {
  return /^[0-9]{10}$/.test(phone.trim());
}

export const ORDER_STATUS_META: Record<
  TrangThaiDonHang,
  { label: string; bg: string; color: string }
> = {
  cho_xac_nhan: { label: 'Chờ xác nhận', bg: '#fef3c7', color: '#92400e' },
  da_xac_nhan: { label: 'Đã xác nhận', bg: '#dbeafe', color: '#1e40af' },
  dang_giao: { label: 'Đang giao', bg: '#ede9fe', color: '#5b21b6' },
  hoan_tat: { label: 'Hoàn tất', bg: '#dcfce7', color: '#166534' },
  da_huy: { label: 'Đã hủy', bg: '#fee2e2', color: '#991b1b' },
};

export const DEFAULT_PRODUCT_IMAGE = '/images/products/dtnest-duong-phen-hop.webp';

export function resolveAssetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const cleanPath = path.replace(/^\/+/, '').replace(/^\.\//, '');
  const envBase = import.meta.env.BASE_URL || '/';
  const normalizedEnvBase = envBase.endsWith('/') ? envBase : `${envBase}/`;
  const envBasePrefix = normalizedEnvBase.slice(1);
  const stripped =
    normalizedEnvBase !== '/' &&
      cleanPath.toLowerCase().startsWith(envBasePrefix.toLowerCase())
      ? cleanPath.slice(envBasePrefix.length)
      : cleanPath;

  if (typeof window !== 'undefined') {
    if (window.location.protocol === 'file:') {
      return `./${stripped}`;
    }

    const pathname = window.location.pathname || '/';
    const lowerPathname = pathname.toLowerCase();
    const lowerEnvBase = normalizedEnvBase.toLowerCase();
    const lowerEnvBaseNoSlash = lowerEnvBase.slice(0, -1);

    if (
      normalizedEnvBase !== '/' &&
      (lowerPathname.startsWith(lowerEnvBase) || lowerPathname === lowerEnvBaseNoSlash)
    ) {
      return `${normalizedEnvBase}${stripped}`;
    }

    if (window.location.hostname.endsWith('github.io')) {
      const firstSegment = pathname.split('/').filter(Boolean)[0];
      if (firstSegment) {
        return `/${firstSegment}/${stripped}`;
      }
      return `${normalizedEnvBase}${stripped}`;
    }

    if (normalizedEnvBase !== '/') {
      return `/${stripped}`;
    }
  }

  return `${normalizedEnvBase}${stripped}`;
}

export function handleImageError(e: React.SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = resolveAssetUrl(DEFAULT_PRODUCT_IMAGE);
}

export function getProductImages(db: DatabaseSchema, maSanPham: number): AnhSanPham[] {
  return db.anh_san_pham
    .filter((a) => a.ma_san_pham === maSanPham)
    .map((a) => ({ ...a, duong_dan_anh: resolveAssetUrl(a.duong_dan_anh) }));
}

export function getPrimaryImage(db: DatabaseSchema, maSanPham: number): string {
  const img = db.anh_san_pham.find((a) => a.ma_san_pham === maSanPham);
  return resolveAssetUrl(img?.duong_dan_anh || DEFAULT_PRODUCT_IMAGE);
}

export function isPromotionActive(km: KhuyenMai, refDate = new Date()): boolean {
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = `${refDate.getFullYear()}-${pad(refDate.getMonth() + 1)}-${pad(refDate.getDate())}`;
  return km.ngay_bat_dau <= today && today <= km.ngay_ket_thuc;
}

export function getProductActivePromotions(db: DatabaseSchema, maSanPham: number): KhuyenMai[] {
  const kmIds = new Set(
    db.san_pham_khuyen_mai
      .filter((link) => link.ma_san_pham === maSanPham)
      .map((link) => link.ma_khuyen_mai)
  );
  return db.khuyen_mai.filter((km) => kmIds.has(km.ma_khuyen_mai) && isPromotionActive(km));
}

export function getProductBestDiscount(db: DatabaseSchema, maSanPham: number): KhuyenMai | null {
  const active = getProductActivePromotions(db, maSanPham);
  if (active.length === 0) return null;
  return active.reduce((best, cur) => (cur.phan_tram_giam > best.phan_tram_giam ? cur : best), active[0]);
}

export function getEffectivePrice(db: DatabaseSchema, product: SanPham): {
  originalPrice: number;
  finalPrice: number;
  discountPercent: number;
  promotion: KhuyenMai | null;
} {
  const promo = getProductBestDiscount(db, product.ma_san_pham);
  if (!promo) {
    return {
      originalPrice: product.gia_ban,
      finalPrice: product.gia_ban,
      discountPercent: 0,
      promotion: null,
    };
  }
  const finalPrice = Math.round((product.gia_ban * (100 - promo.phan_tram_giam)) / 100);
  return {
    originalPrice: product.gia_ban,
    finalPrice,
    discountPercent: promo.phan_tram_giam,
    promotion: promo,
  };
}

export function getOrderItems(db: DatabaseSchema, maDonHang: number): ChiTietDonHang[] {
  return db.chi_tiet_don_hang.filter((ct) => ct.ma_don_hang === maDonHang);
}

export function getOrderSubtotal(db: DatabaseSchema, maDonHang: number): number {
  return getOrderItems(db, maDonHang).reduce(
    (sum, item) => sum + item.don_gia_luc_dat * item.so_luong,
    0
  );
}

export function getOrderTotal(db: DatabaseSchema, order: DonHang): number {
  return getOrderSubtotal(db, order.ma_don_hang) + order.phi_giao_hang;
}

export function getProductRating(db: DatabaseSchema, maSanPham: number): { avg: number; count: number } {
  const reviews = db.danh_gia_san_pham.filter((r) => r.ma_san_pham === maSanPham);
  if (reviews.length === 0) return { avg: 0, count: 0 };
  const sum = reviews.reduce((acc, r) => acc + r.so_sao, 0);
  return { avg: Math.round((sum / reviews.length) * 10) / 10, count: reviews.length };
}

export function productBelongsToCategory(
  db: DatabaseSchema,
  product: SanPham,
  maDanhMuc: number
): boolean {
  if (product.ma_danh_muc === maDanhMuc) return true;
  return db.san_pham_danh_muc.some(
    (link) => link.ma_san_pham === product.ma_san_pham && link.ma_danh_muc === maDanhMuc
  );
}

export function getVisibleBanners(db: DatabaseSchema): Banner[] {
  return db.banner
    .filter((b) => b.hien_thi === 1)
    .slice()
    .sort((a, b) => a.thu_tu - b.thu_tu);
}

export function isValidDatabaseSchema(data: unknown): data is DatabaseSchema {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  const requiredTables: (keyof DatabaseSchema)[] = [
    'danh_muc',
    'san_pham',
    'san_pham_danh_muc',
    'anh_san_pham',
    'banner',
    'khuyen_mai',
    'san_pham_khuyen_mai',
    'khach_hang',
    'danh_gia_san_pham',
    'xac_thuc_otp',
    'quan_tri_vien',
    'don_hang',
    'chi_tiet_don_hang',
  ];
  return requiredTables.every((key) => Array.isArray(obj[key]));
}
