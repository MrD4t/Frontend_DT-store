import React from 'react';
import {
  BrowserRouter,
  HashRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { CustomerLayout } from './components/CustomerLayout';
import { AdminLayout } from './components/AdminLayout';
import {
  RequireAdminAuth,
  RequireCustomerAuth,
  ScrollToTop,
} from './components/RouteGuards';
import { HomePage } from './pages/HomePage';
import { ProductListPage, SearchPage } from './pages/CatalogPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage, CheckoutPage, OrderLookupPage } from './pages/CartCheckoutPages';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import {
  AccountLayout,
  AddressesPage,
  CustomerOrderDetailPage,
  CustomerOrdersPage,
  ProfilePage,
  RepurchaseRemindersPage,
} from './pages/AccountPages';
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/InfoPages';
import { AdminDashboardPage, AdminLoginPage } from './pages/admin/AdminAuthDashboard';
import {
  AdminCategoriesPage,
  AdminInventoryPage,
  AdminProductFormPage,
  AdminProductsPage,
} from './pages/admin/AdminCatalogPages';
import {
  AdminCustomerDetailPage,
  AdminCustomersPage,
  AdminOrderDetailPage,
  AdminOrdersPage,
  AdminReportsPage,
  AdminSettingsPage,
} from './pages/admin/AdminOperationsPages';

const useHashFallback =
  import.meta.env.VITE_HASH_ROUTER === 'true' ||
  (typeof window !== 'undefined' && window.location.protocol === 'file:');

const RouterWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  useHashFallback ? <HashRouter>{children}</HashRouter> : <BrowserRouter>{children}</BrowserRouter>;

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <RouterWrapper>
        <ScrollToTop />
        <Routes>
          {/* 5.1 Khu vực khách hàng */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/gioi-thieu" element={<AboutPage />} />
            <Route path="/lien-he" element={<ContactPage />} />

            <Route path="/san-pham" element={<ProductListPage />} />
            <Route path="/san-pham/:categorySlug" element={<ProductListPage />} />
            <Route path="/san-pham/:categorySlug/:productSlug" element={<ProductDetailPage />} />

            <Route path="/tim-kiem" element={<SearchPage />} />
            <Route path="/gio-hang" element={<CartPage />} />
            <Route path="/thanh-toan" element={<CheckoutPage />} />
            <Route path="/tra-cuu-don-hang" element={<OrderLookupPage />} />

            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />
            <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />

            {/* Khu vực tài khoản khách hàng (yêu cầu đăng nhập) */}
            <Route element={<RequireCustomerAuth />}>
              <Route path="/thong-tin-khach-hang" element={<AccountLayout />}>
                <Route index element={<Navigate to="thong-tin-ca-nhan" replace />} />
                <Route path="thong-tin-ca-nhan" element={<ProfilePage />} />
                <Route path="don-hang" element={<CustomerOrdersPage />} />
                <Route path="don-hang/:orderCode" element={<CustomerOrderDetailPage />} />
                <Route path="dia-chi" element={<AddressesPage />} />
                <Route path="nhac-mua-lai" element={<RepurchaseRemindersPage />} />
              </Route>
            </Route>

            <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicyPage />} />
            <Route path="/dieu-khoan-su-dung" element={<TermsPage />} />
            <Route path="/404" element={<NotFoundPage />} />
          </Route>

          {/* 5.3 Khu vực quản trị */}
          <Route path="/admin/dang-nhap" element={<AdminLoginPage />} />
          <Route path="/admin" element={<RequireAdminAuth />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="tong-quan" replace />} />
              <Route path="tong-quan" element={<AdminDashboardPage />} />
              <Route path="quan-ly-san-pham" element={<AdminProductsPage />} />
              <Route path="quan-ly-san-pham/them" element={<AdminProductFormPage />} />
              <Route path="quan-ly-san-pham/:productId" element={<AdminProductFormPage />} />
              <Route path="quan-ly-danh-muc" element={<AdminCategoriesPage />} />
              <Route path="quan-ly-kho" element={<AdminInventoryPage />} />
              <Route path="don-hang" element={<AdminOrdersPage />} />
              <Route path="don-hang/:orderCode" element={<AdminOrderDetailPage />} />
              <Route path="khach-hang" element={<AdminCustomersPage />} />
              <Route path="khach-hang/:customerId" element={<AdminCustomerDetailPage />} />
              <Route path="bao-cao" element={<AdminReportsPage />} />
              <Route path="cai-dat" element={<AdminSettingsPage />} />
              <Route path="404" element={<NotFoundPage isAdmin />} />
              <Route path="*" element={<NotFoundPage isAdmin />} />
            </Route>
          </Route>

          {/* Wildcard fallback khách hàng */}
          <Route element={<CustomerLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </RouterWrapper>
    </StoreProvider>
  );
};

export default App;
