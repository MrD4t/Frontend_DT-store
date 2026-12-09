import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const ScrollToTop: React.FC = () => {
  const { pathname, search, state } = useLocation();
  useEffect(() => {
    const hasScrollTarget =
      Boolean((state as { scrollToProducts?: unknown } | null)?.scrollToProducts) ||
      (pathname === '/' &&
        (search.includes('scroll=san-pham') ||
          search.includes('danh_muc=') ||
          search.includes('khong_duong=') ||
          search.includes('khuyen_mai=')));
    if (hasScrollTarget) return;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, search, state]);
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
