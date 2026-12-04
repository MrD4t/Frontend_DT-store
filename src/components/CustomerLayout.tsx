import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Home,
  LayoutGrid,
  MapPin,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CustomerLayout: React.FC = () => {
  const { categories, cartCount, currentUser, settings, toast } = useStore();
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatOpen, setMobileCatOpen] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/tim-kiem?q=${encodeURIComponent(trimmed)}` : '/tim-kiem');
  };

  const sortedCategories = categories.slice().sort((a, b) => a.order - b.order);
  const accountUrl = currentUser ? '/thong-tin-khach-hang/thong-tin-ca-nhan' : '/dang-nhap';

  return (
    <div
      className="customer-app-shell"
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      {/* Top Info Bar */}
      <div className="topbar">
        <div className="container topbar-inner">
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Phone size={14} /> Hotline: {settings.hotline}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={14} /> Khánh Hòa — Giao hàng toàn quốc
            </span>
          </div>
          <div className="topbar-links">
            <Link to="/tra-cuu-don-hang">Tra cứu đơn hàng</Link>
            <Link to="/lien-he">Liên hệ</Link>
            <Link to={currentUser?.role === 'admin' ? '/admin/tong-quan' : '/admin/dang-nhap'}>
              Quản trị
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="site-header">
        <div className="container header-main">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Mở menu điều hướng"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="brand-logo" aria-label="DT FOOD Trang chủ">
            <div className="brand-mark">D&amp;T</div>
            <div className="brand-text">
              <strong>DT FOOD</strong>
              <span>Yến Sào &amp; Rong Nho Khánh Hòa</span>
            </div>
          </Link>

          <form className="header-search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              placeholder="Tìm yến chưng DTNest, KhaNest, rong nho..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit" aria-label="Tìm kiếm">
              <Search size={17} />
              <span>Tìm kiếm</span>
            </button>
          </form>

          <div className="header-actions">
            <Link to={accountUrl} className="header-action-btn header-account-btn">
              <User size={18} />
              <span>{currentUser ? currentUser.fullName.split(' ').slice(-1)[0] : 'Tài khoản'}</span>
            </Link>

            <Link to="/gio-hang" className="header-action-btn">
              <ShoppingCart size={18} />
              <span>Giỏ hàng</span>
              <span className="cart-badge">{cartCount}</span>
            </Link>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="site-nav" aria-label="Điều hướng chính">
          <div className="container nav-inner">
            <NavLink to="/" end className="nav-link">
              Trang chủ
            </NavLink>
            <NavLink to="/san-pham" end className="nav-link">
              Tất cả sản phẩm
            </NavLink>

            <div className="nav-dropdown">
              <Link to="/san-pham" className="nav-link">
                <span>Danh mục sản phẩm</span>
                <ChevronDown size={16} />
              </Link>
              <div className="nav-dropdown-menu">
                {sortedCategories.map((cat) => (
                  <Link key={cat.id} to={`/san-pham/${cat.slug}`} className="nav-dropdown-item">
                    <img src={cat.image} alt={cat.name} />
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <NavLink to="/gioi-thieu" className="nav-link">
              Giới thiệu
            </NavLink>
            <NavLink to="/tra-cuu-don-hang" className="nav-link">
              Tra cứu đơn hàng
            </NavLink>
            <NavLink to="/lien-he" className="nav-link">
              Liên hệ
            </NavLink>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-out Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="mobile-drawer" aria-label="Menu di động">
            <div className="mobile-drawer-header">
              <strong>DT FOOD — Menu</strong>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng menu"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={22} />
              </button>
            </div>
            <div className="mobile-drawer-body">
              <NavLink to="/" end className="mobile-drawer-link">
                Trang chủ
              </NavLink>
              <NavLink to="/san-pham" end className="mobile-drawer-link">
                Tất cả sản phẩm
              </NavLink>

              <button
                type="button"
                className="mobile-drawer-link"
                onClick={() => setMobileCatOpen((v) => !v)}
                style={{ background: 'transparent', border: 'none', width: '100%', cursor: 'pointer' }}
              >
                <span>Danh mục sản phẩm</span>
                {mobileCatOpen ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
              </button>
              {mobileCatOpen && (
                <div className="mobile-subcat-list">
                  {sortedCategories.map((cat) => (
                    <NavLink
                      key={cat.id}
                      to={`/san-pham/${cat.slug}`}
                      className="mobile-drawer-link"
                      style={{ fontSize: '0.86rem', fontWeight: 500, padding: '9px 12px' }}
                    >
                      {cat.name}
                    </NavLink>
                  ))}
                </div>
              )}

              <NavLink to="/gioi-thieu" className="mobile-drawer-link">
                Giới thiệu &amp; Chứng nhận
              </NavLink>
              <NavLink to="/tra-cuu-don-hang" className="mobile-drawer-link">
                Tra cứu đơn hàng
              </NavLink>
              <NavLink to="/lien-he" className="mobile-drawer-link">
                Liên hệ
              </NavLink>
              <NavLink to={accountUrl} className="mobile-drawer-link">
                {currentUser ? `Tài khoản (${currentUser.fullName})` : 'Đăng nhập / Đăng ký'}
              </NavLink>
              <Link
                to={currentUser?.role === 'admin' ? '/admin/tong-quan' : '/admin/dang-nhap'}
                className="mobile-drawer-link"
                style={{ color: 'var(--brand-primary)' }}
              >
                Khu vực quản trị (/admin)
              </Link>
            </div>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-logo" style={{ marginBottom: 14 }}>
                <div className="brand-mark">D&amp;T</div>
                <div className="brand-text">
                  <strong style={{ color: '#fff' }}>{settings.companyName}</strong>
                  <span style={{ color: '#a8c2b7' }}>DT GROUP — {settings.website}</span>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#b7cdc4', margin: '0 0 12px' }}>
                Chuyên sản xuất &amp; phân phối Yến sào Khánh Hòa (DTNest, KhaNest), Chè tổ yến cao
                cấp, Rong nho tách nước hữu cơ Okinawa và Thức uống dinh dưỡng Baby Joy đạt chuẩn
                ISO, HACCP, ATTP.
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.82rem',
                  color: '#f0d38c',
                }}
              >
                <ShieldCheck size={16} /> MST: {settings.taxCode}
              </div>
            </div>

            <div>
              <h4>Liên hệ</h4>
              <ul className="footer-links">
                <li>{settings.address}</li>
                <li>Hotline: {settings.hotline}</li>
                <li>PKD: {settings.salesPhone}</li>
                <li>Email: {settings.email}</li>
                <li>
                  <Link to="/lien-he">Gửi yêu cầu hỗ trợ →</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>Danh mục &amp; Mua sắm</h4>
              <ul className="footer-links">
                <li>
                  <Link to="/san-pham">Tất cả sản phẩm</Link>
                </li>
                {sortedCategories.slice(0, 4).map((cat) => (
                  <li key={cat.id}>
                    <Link to={`/san-pham/${cat.slug}`}>{cat.name}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/tra-cuu-don-hang">Tra cứu đơn hàng</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>Chính sách &amp; Điều khoản</h4>
              <ul className="footer-links">
                <li>
                  <Link to="/gioi-thieu">Về DT FOOD &amp; Chứng nhận</Link>
                </li>
                <li>
                  <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
                </li>
                <li>
                  <Link to="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
                </li>
                <li>
                  <Link to="/thong-tin-khach-hang/nhac-mua-lai">Dịch vụ nhắc mua lại</Link>
                </li>
                <li>
                  <Link to="/gio-hang">Giỏ hàng của bạn</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {settings.companyName}. Bảo lưu mọi quyền.
            </span>
            <span>Nhà máy Yến sào Duy Trang • Nha Trang, Khánh Hòa</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh di động">
        <div className="mobile-bottom-nav-inner">
          <NavLink to="/" end className="mobile-bottom-item">
            <Home size={20} />
            <span>Trang chủ</span>
          </NavLink>
          <NavLink to="/san-pham" className="mobile-bottom-item">
            <LayoutGrid size={20} />
            <span>Sản phẩm</span>
          </NavLink>
          <NavLink to="/tim-kiem" className="mobile-bottom-item">
            <Search size={20} />
            <span>Tìm kiếm</span>
          </NavLink>
          <NavLink to="/gio-hang" className="mobile-bottom-item">
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="mobile-bottom-badge">{cartCount}</span>}
            <span>Giỏ hàng</span>
          </NavLink>
          <NavLink to={accountUrl} className="mobile-bottom-item">
            <User size={20} />
            <span>Tài khoản</span>
          </NavLink>
        </div>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
