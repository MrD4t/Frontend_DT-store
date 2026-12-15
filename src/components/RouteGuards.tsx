import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  applyPageMetadata,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  type PageMetadataInput,
} from '../utils/metadata';

const ROUTE_METADATA_RULES: Array<{
  match: (pathname: string) => boolean;
  meta: PageMetadataInput;
}> = [
  {
    match: (p) => p === '/',
    meta: {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      image: DEFAULT_OG_IMAGE,
    },
  },
  {
    match: (p) => p === '/gioi-thieu/nha-may-yen-sao',
    meta: {
      title: 'Nhà máy Yến sào DT FOOD — KCN Đắc Lộc, Nha Trang | Siêu thị DT',
      description:
        'Khám phá Nhà máy Yến sào DT FOOD tại KCN Đắc Lộc, Nha Trang: quy trình 6 giai đoạn khép kín, phòng R&D, tiêu chuẩn HACCP, ISO, FDA và 34 hình ảnh thực tế.',
      image: '/images/factory/factory-overview.webp',
    },
  },
  {
    match: (p) => p === '/gioi-thieu',
    meta: {
      title: 'Giới thiệu Công Ty Cổ Phần DT FOOD (DT GROUP) | Siêu thị DT',
      description:
        'Tìm hiểu hệ sinh thái DT GROUP, các thương hiệu Yến sào DTNest, KhaNest, Rong nho Okinawa và Khasea đạt chuẩn ISO 22000, HACCP, FDA.',
      image: '/images/factory/gate-hero.webp',
    },
  },
  {
    match: (p) => p === '/lien-he',
    meta: {
      title: 'Liên hệ & Tư vấn — Siêu thị DT (DT FOOD)',
      description:
        'Thông tin liên hệ Công Ty Cổ Phần DT FOOD tại KCN Đắc Lộc, TP. Nha Trang, Khánh Hòa — Hotline 0258.222.6999 – 0833.831.183.',
    },
  },
  {
    match: (p) => p === '/tim-kiem',
    meta: {
      title: 'Tìm kiếm sản phẩm — Siêu thị DT (DT FOOD)',
      description:
        'Tìm kiếm và lọc sản phẩm Yến sào DTNest, KhaNest và Rong nho Okinawa theo danh mục, thương hiệu và mức giá.',
    },
  },
  {
    match: (p) => p === '/tra-cuu-don-hang',
    meta: {
      title: 'Tra cứu đơn hàng — Siêu thị DT (DT FOOD)',
      description:
        'Kiểm tra trạng thái xử lý và giao nhận đơn hàng trực tuyến tại Siêu thị DT bằng mã tra cứu hoặc số điện thoại.',
    },
  },
  {
    match: (p) => p === '/gio-hang',
    meta: {
      title: 'Giỏ hàng — Siêu thị DT (DT FOOD)',
      robots: 'noindex, follow',
    },
  },
  {
    match: (p) => p === '/thanh-toan',
    meta: {
      title: 'Thanh toán đơn hàng — Siêu thị DT (DT FOOD)',
      robots: 'noindex, follow',
    },
  },
  {
    match: (p) => p === '/dang-nhap' || p === '/dang-ky' || p === '/quen-mat-khau',
    meta: {
      title: 'Tài khoản khách hàng — Siêu thị DT (DT FOOD)',
      robots: 'noindex, follow',
    },
  },
  {
    match: (p) => p.startsWith('/thong-tin-khach-hang'),
    meta: {
      title: 'Thông tin khách hàng — Siêu thị DT (DT FOOD)',
      robots: 'noindex, nofollow',
    },
  },
  {
    match: (p) => p === '/chinh-sach-bao-mat',
    meta: {
      title: 'Chính sách bảo mật — Siêu thị DT (DT FOOD)',
      description:
        'Chính sách bảo mật thông tin khách hàng khi mua sắm tại Siêu thị DT — Công Ty Cổ Phần DT FOOD.',
    },
  },
  {
    match: (p) => p === '/dieu-khoan-su-dung',
    meta: {
      title: 'Điều khoản sử dụng — Siêu thị DT (DT FOOD)',
      description:
        'Điều khoản sử dụng dịch vụ và mua sắm trực tuyến tại website thử nghiệm Siêu thị DT (DT FOOD).',
    },
  },
  {
    match: (p) => p.startsWith('/admin'),
    meta: {
      title: 'Quản trị hệ thống — Siêu thị DT (DT FOOD)',
      robots: 'noindex, nofollow',
    },
  },
];

export const RouteMetadata: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // Trang chi tiết sản phẩm (/san-pham/:catId/:prodId) tự cập nhật metadata theo sản phẩm
    if (/^\/san-pham\/[^/]+\/[^/]+$/.test(pathname)) return;
    const matched = ROUTE_METADATA_RULES.find((r) => r.match(pathname));
    applyPageMetadata({
      ...(matched?.meta ?? { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION }),
      path: pathname,
    });
  }, [pathname]);
  return null;
};

export const ScrollToTop: React.FC = () => {
  const { pathname, search, state } = useLocation();
  useEffect(() => {
    const locState = state as { scrollToProducts?: unknown; scrollToFilter?: unknown } | null;
    const hasScrollTarget =
      Boolean(locState?.scrollToProducts) ||
      Boolean(locState?.scrollToFilter) ||
      (pathname === '/' && search.includes('scroll=san-pham'));
    if (hasScrollTarget) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // Chỉ cuộn lên đầu khi đổi trang (pathname), không cuộn khi đổi query bộ lọc
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
};

export const RequireCustomerAuth: React.FC = () => {
  const { currentCustomer, loading } = useStore();
  const location = useLocation();
  if (loading) return null;
  if (!currentCustomer) {
    return <Navigate to="/dang-nhap" state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
};

export const RequireAdminAuth: React.FC = () => {
  const { currentAdmin, loading } = useStore();
  const location = useLocation();
  if (loading) return null;
  if (!currentAdmin) {
    return <Navigate to="/admin/dang-nhap" state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
};
