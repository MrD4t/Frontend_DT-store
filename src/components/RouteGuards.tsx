import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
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
