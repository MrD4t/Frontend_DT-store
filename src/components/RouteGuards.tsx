import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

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
