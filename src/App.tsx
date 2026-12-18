import React from 'react';
import {
  BrowserRouter,
  HashRouter,
  Navigate,
  Route,
  Routes,
  useParams,
} from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { CustomerLayout } from './components/CustomerLayout';
import { AdminLayout } from './components/AdminLayout';
import {
  RequireAdminAuth,
  RequireCustomerAuth,
  ScrollToTop,
  ScrollToTopButton,
} from './components/RouteGuards';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/CatalogPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage, CheckoutPage, OrderLookupPage } from './pages/CartCheckoutPages';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import {
  AccountLayout,
  CustomerOrderDetailPage,
  CustomerOrdersPage,
  CustomerReviewsPage,
  ProfilePage,
} from './pages/AccountPages';
import {
  AboutPage,
  ContactPage,
  NotFoundPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/InfoPages';
import { FactoryPage } from './pages/FactoryPage';
import { AdminDashboardPage, AdminLoginPage } from './pages/admin/AdminAuthDashboard';
import {
  AdminBannerFormPage,
  AdminBannersPage,
  AdminCategoriesPage,
  AdminCategoryFormPage,
  AdminProductFormPage,
  AdminProductsPage,
  AdminPromotionFormPage,
  AdminPromotionsPage,
} from './pages/admin/AdminCatalogPages';
import {
  AdminAccountFormPage,
  AdminAccountsPage,
  AdminCustomerDetailPage,
  AdminCustomersPage,
  AdminJsonDatabasePage,
  AdminOrderConfirmPage,
  AdminOrderDetailPage,
  AdminOrdersPage,
} from './pages/admin/AdminOperationsPages';
import { AdminStockImportPage } from './pages/admin/AdminStockImportPage';

const useHashFallback =
  import.meta.env.VITE_HASH_ROUTER === 'true' ||
  (typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || window.location.hostname.endsWith('github.io')));

const RouterWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  useHashFallback ? (
    <HashRouter>{children}</HashRouter>
  ) : (
    <BrowserRouter basename={import.meta.env.BASE_URL}>{children}</BrowserRouter>
  );

const LegacyCategoryRedirect: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  return <Navigate to={categoryId ? `/?danh_muc=${encodeURIComponent(categoryId)}` : '/?scroll=san-pham'} replace />;
};

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <RouterWrapper>
        <ScrollToTop />
        <ScrollToTopButton />
        <Routes>
          {/* Khu vực khách hàng */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/gioi-thieu" element={<AboutPage />} />
            <Route path="/gioi-thieu/nha-may-yen-sao" element={<FactoryPage />} />
            <Route path="/lien-he" element={<ContactPage />} />

            <Route path="/san-pham" element={<Navigate to="/?scroll=san-pham" replace />} />
            <Route path="/san-pham/:categoryId" element={<LegacyCategoryRedirect />} />
            <Route path="/san-pham/:categoryId/:productId" element={<ProductDetailPage />} />

            <Route path="/tim-kiem" element={<SearchPage />} />
            <Route path="/gio-hang" element={<CartPage />} />
            <Route path="/thanh-toan" element={<CheckoutPage />} />
            <Route path="/tra-cuu-don-hang" element={<OrderLookupPage />} />

            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />
            <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />

            <Route element={<RequireCustomerAuth />}>
              <Route path="/thong-tin-khach-hang" element={<AccountLayout />}>
                <Route index element={<Navigate to="thong-tin-ca-nhan" replace />} />
                <Route path="thong-tin-ca-nhan" element={<ProfilePage />} />
                <Route path="don-hang" element={<CustomerOrdersPage />} />
                <Route path="don-hang/:orderCode" element={<CustomerOrderDetailPage />} />
                <Route path="danh-gia" element={<CustomerReviewsPage />} />
              </Route>
            </Route>

            <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicyPage />} />
            <Route path="/dieu-khoan-su-dung" element={<TermsPage />} />
            <Route path="/404" element={<NotFoundPage />} />
          </Route>

          {/* Khu vực quản trị */}
          <Route path="/admin/dang-nhap" element={<AdminLoginPage />} />
          <Route path="/admin" element={<RequireAdminAuth />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="tong-quan" replace />} />
              <Route path="tong-quan" element={<AdminDashboardPage />} />
              <Route path="quan-ly-san-pham" element={<AdminProductsPage />} />
              <Route path="quan-ly-san-pham/them" element={<AdminProductFormPage />} />
              <Route path="quan-ly-san-pham/:productId" element={<AdminProductFormPage />} />
              <Route path="nhap-hang" element={<Navigate to="/admin/quan-ly-kho" replace />} />
              <Route path="quan-ly-kho">
                <Route index element={<AdminStockImportPage mode="overview" />} />
                <Route path="dieu-chinh" element={<AdminStockImportPage mode="adjust" />} />
                <Route path="nhap-kho" element={<AdminStockImportPage mode="import" />} />
              </Route>
              <Route path="quan-ly-danh-muc" element={<AdminCategoriesPage />} />
              <Route path="quan-ly-danh-muc/them" element={<AdminCategoryFormPage />} />
              <Route path="quan-ly-danh-muc/:categoryId" element={<AdminCategoryFormPage />} />
              <Route path="banner" element={<AdminBannersPage />} />
              <Route path="banner/them" element={<AdminBannerFormPage />} />
              <Route path="banner/:bannerId" element={<AdminBannerFormPage />} />
              <Route path="khuyen-mai" element={<AdminPromotionsPage />} />
              <Route path="khuyen-mai/them" element={<AdminPromotionFormPage />} />
              <Route path="khuyen-mai/:promoId" element={<AdminPromotionFormPage />} />
              <Route path="xac-nhan-don" element={<AdminOrderConfirmPage />} />
              <Route path="don-hang" element={<AdminOrdersPage />} />
              <Route path="don-hang/:orderId" element={<AdminOrderDetailPage />} />
              <Route path="khach-hang" element={<AdminCustomersPage />} />
              <Route path="khach-hang/:customerId" element={<AdminCustomerDetailPage />} />
              <Route path="quan-tri-vien" element={<AdminAccountsPage />} />
              <Route path="quan-tri-vien/them" element={<AdminAccountFormPage />} />
              <Route path="quan-tri-vien/:adminId" element={<AdminAccountFormPage />} />
              <Route path="database-json" element={<AdminJsonDatabasePage />} />
              <Route path="404" element={<NotFoundPage isAdmin />} />
              <Route path="*" element={<NotFoundPage isAdmin />} />
            </Route>
          </Route>

          {/* Wildcard fallback */}
          <Route element={<CustomerLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </RouterWrapper>
    </StoreProvider>
  );
};

export default App;
