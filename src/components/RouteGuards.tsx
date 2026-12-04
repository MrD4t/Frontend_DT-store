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
  const { currentUser } = useStore();
  const location = useLocation();
  if (!currentUser) {
    return <Navigate to="/dang-nhap" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
};

export const RequireAdminAuth: React.FC = () => {
  const { currentUser } = useStore();
  const location = useLocation();
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <Navigate
        to="/admin/dang-nhap"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <Outlet />;
};
