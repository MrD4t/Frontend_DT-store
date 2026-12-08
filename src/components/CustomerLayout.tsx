import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,

  Award,
  Baby,
  CupSoda,
  Gift,
  Headphones,

  Home,
  LayoutGrid,
  Leaf,
  Mail,
  Menu,
  MessageCircle,
  PackageSearch,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const YEN_SAO_SLUGS = [
  'yen-sao',
  'yen-chung-dtnest',
  'yen-chung-khanest',
  'yen-cho-tre-em',
  'che-to-yen-yen-tuoi',
];

const NEED_LINKS = [
  { label: 'Người lớn', to: '/tim-kiem?q=đông%20trùng' },
  { label: 'Trẻ em', to: '/san-pham/yen-cho-tre-em' },
  { label: 'Cả gia đình', to: '/san-pham/yen-chung-dtnest' },
  { label: 'Ít / Không đường', to: '/tim-kiem?q=không%20đường' },
];

function getCategoryIcon(slug: string) {
  switch (slug) {
    case 'yen-chung-dtnest':
      return <Award size={15} />;
    case 'yen-chung-khanest':
      return <Star size={15} />;
    case 'yen-cho-tre-em':
      return <Baby size={15} />;
    case 'che-to-yen-yen-tuoi':
      return <Gift size={15} />;
    case 'rong-nho-thach-okinawa':
      return <Leaf size={15} />;
    case 'nuoc-trai-cay-baby-joy':
      return <CupSoda size={15} />;
    default:
      return <Tag size={15} />;
  }
}

export const CustomerLayout: React.FC = () => {
  const { categories, products, cartCount, currentUser, settings, toast } = useStore();
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    if (pathname.startsWith('/san-pham/')) {
      setCategoriesOpen(true);
    }
  }, [pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/tim-kiem?q=${encodeURIComponent(trimmed)}` : '/tim-kiem');
  };

  const sortedCategories = categories.slice().sort((a, b) => a.order - b.order);
  const accountUrl = currentUser ? '/thong-tin-khach-hang/thong-tin-ca-nhan' : '/dang-nhap';
  const isYenSaoRoute = YEN_SAO_SLUGS.some(
    (slug) => pathname === `/san-pham/${slug}` || pathname.startsWith(`/san-pham/${slug}/`)
  );

  const { activeTotalCount, categoryCountMap } = useMemo(() => {
    const active = products.filter((p) => p.active);
    const map: Record<string, number> = {};
    for (const p of active) {
      map[p.categorySlug] = (map[p.categorySlug] ?? 0) + 1;
    }
    return { activeTotalCount: active.length, categoryCountMap: map };
  }, [products]);

  const currentFullUrl = `${pathname}${search}`;

  const renderSidebarContent = () => (
    <>
      <div className="dt-sidebar-head">
        <span className="dt-sidebar-head-icon">
          <LayoutGrid size={15} />
        </span>
        <span>Danh mục sản phẩm</span>
      </div>


      <nav className="dt-sidebar-nav" aria-label="Danh sách danh mục">
        <NavLink to="/san-pham" end className="dt-sidebar-link">
          <span className="dt-sidebar-link-main">
            <span className="dt-sidebar-icon">
              <Sparkles size={15} />
            </span>
            <span className="dt-sidebar-label">Tất cả sản phẩm</span>
          </span>
          <span className="dt-sidebar-count">{activeTotalCount}</span>
        </NavLink>

        {sortedCategories.map((cat) => (
          <NavLink key={cat.id} to={`/san-pham/${cat.slug}`} className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">{getCategoryIcon(cat.slug)}</span>
              <span className="dt-sidebar-label">{cat.name}</span>
            </span>
            <span className="dt-sidebar-count">{categoryCountMap[cat.slug] ?? 0}</span>
          </NavLink>
        ))}
      </nav>

      <div className="dt-sidebar-group">
        <div className="dt-sidebar-group-title">Mua theo nhu cầu</div>
        <div className="dt-need-chips">
          {NEED_LINKS.map((item) => {
            const isNeedActive = currentFullUrl === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`dt-need-chip${isNeedActive ? ' active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="dt-sidebar-group">
        <div className="dt-sidebar-group-title">Hỗ trợ nhanh</div>
        <NavLink to="/tra-cuu-don-hang" className="dt-sidebar-util">
          <PackageSearch size={15} />
          <span>Tra cứu đơn hàng</span>
        </NavLink>
        <NavLink to="/lien-he" className="dt-sidebar-util">
          <Headphones size={15} />
          <span>Liên hệ &amp; Tư vấn</span>
        </NavLink>
        <NavLink to="/lien-he" className="dt-sidebar-util">
          <Headphones size={15} />
          <span>Giới thiệu</span>
        </NavLink>
      </div>

      {/* <div className="dt-sidebar-admin">
        <Link
          to={currentUser?.role === 'admin' ? '/admin/tong-quan' : '/admin/dang-nhap'}
          className="dt-sidebar-admin-btn"
        >
          <ShieldCheck size={15} />
          <span>Quản trị hệ thống</span>
        </Link>
      </div> */}
    </>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Single Sticky Full-Width Green Header */}
      <header className="dt-header">
        <div className="dt-header-inner">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Mở danh mục sản phẩm"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={20} />
          </button>

          <Link to="/" className="dt-brand" aria-label="Siêu thị DT — DT Foods">
            <div className="dt-brand-box">
              <span>DT</span>
              <small>FOODS</small>
            </div>
            <div className="dt-brand-title">
              <strong>Siêu thị DT</strong>
              <span>Yến Sào &amp; Rong Nho Khánh Hòa</span>
            </div>
          </Link>

          <nav className="dt-header-nav" aria-label="Điều hướng chính">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `dt-nav-link${isActive ? ' active' : ''}`}
            >
              Trang chủ
            </NavLink>
            <NavLink
              to="/gioi-thieu"
              className={({ isActive }) => `dt-nav-link${isActive ? ' active' : ''}`}
            >
              Giới thiệu
            </NavLink>
            <NavLink
              to="/san-pham/yen-sao"
              className={({ isActive }) =>
                `dt-nav-link${isActive || isYenSaoRoute ? ' active' : ''}`
              }
            >
              Yến Sào
            </NavLink>
            <NavLink
              to="/san-pham/rong-nho-thach-okinawa"
              className={({ isActive }) => `dt-nav-link${isActive ? ' active' : ''}`}
            >
              Rong Nho
            </NavLink>
          </nav>

          <form className="dt-search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              placeholder="Tìm yến sào, rong nho..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit" aria-label="Tìm kiếm">
              <Search size={17} />
            </button>
          </form>

          <div className="dt-header-actions">
            <Link to="/gio-hang" className="dt-pill-btn">
              <ShoppingCart size={18} />
              <span>Giỏ hàng</span>
              <span className="dt-cart-count">{cartCount}</span>
            </Link>

            <Link to={accountUrl} className="dt-pill-btn dt-login-btn">
              <User size={18} />
              <span>
                {currentUser ? currentUser.fullName.split(' ').slice(-1)[0] : 'Đăng nhập'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Slide-out Sidebar Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="mobile-drawer" aria-label="Danh mục di động">
            <div className="mobile-drawer-header">
              <strong>Siêu thị DT — Danh mục</strong>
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
                <X size={21} />
              </button>
            </div>
            <div className="mobile-drawer-body">{renderSidebarContent()}</div>
          </aside>
        </>
      )}

      {/* 2-Column Supermarket Shell */}
      <div className="dt-shell">
        <aside className="dt-sidebar" aria-label="Danh mục sản phẩm">
          {renderSidebarContent()}
        </aside>

        <div className="dt-main">
          <main style={{ flex: 1 }}>
            <Outlet />
          </main>

          {/* White 4-Column Footer inside Main Column (sieuthidt.com style) */}
          <footer className="dt-footer">
            <div className="footer-grid">
              <div>
                <Link to="/" className="dt-brand" style={{ marginBottom: 14 }}>
                  <div
                    className="dt-brand-box"
                    style={{
                      background: 'var(--brand-primary)',
                      color: '#fff',
                      boxShadow: 'none',
                    }}
                  >
                    <span>DT</span>
                    <small style={{ color: '#c7f2d8' }}>FOODS</small>
                  </div>
                  <div className="dt-brand-title">
                    <strong style={{ color: 'var(--brand-primary)' }}>DT Foods</strong>
                    <span style={{ color: 'var(--text-muted)' }}>DT Group — Khánh Hòa</span>
                  </div>
                </Link>
                <ul className="footer-links">
                  <li>
                    <Link to="/gioi-thieu">Giới thiệu Siêu thị DT</Link>
                  </li>
                  <li>
                    <Link to="/san-pham">Catalogue sản phẩm</Link>
                  </li>
                  <li>
                    <Link to="/gioi-thieu">Thông tin doanh nghiệp &amp; Chứng nhận</Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4>Hỗ trợ mua sắm</h4>
                <ul className="footer-links">
                  <li>
                    <Link to="/san-pham">Hướng dẫn đặt hàng</Link>
                  </li>
                  <li>
                    <Link to="/gio-hang">Giỏ hàng &amp; Thanh toán</Link>
                  </li>
                  <li>
                    <Link to="/tra-cuu-don-hang">Theo dõi đơn hàng</Link>
                  </li>
                  <li>
                    <Link to="/thong-tin-khach-hang/nhac-mua-lai">Nhắc mua lại định kỳ</Link>
                  </li>
                  <li>
                    <Link to="/lien-he">Liên hệ &amp; Góp ý</Link>
                  </li>
                  <li>PKD / Khiếu nại: {settings.salesPhone}</li>
                </ul>
              </div>

              <div>
                <h4>Chính sách &amp; thông tin</h4>
                <ul className="footer-links">
                  <li>
                    <Link to="/dieu-khoan-su-dung">Giao nhận hàng toàn quốc</Link>
                  </li>
                  <li>
                    <Link to="/dieu-khoan-su-dung">Đổi trả &amp; Hoàn tiền 7 ngày</Link>
                  </li>
                  <li>
                    <Link to="/chinh-sach-bao-mat">Bảo vệ dữ liệu cá nhân</Link>
                  </li>
                  <li>
                    <Link to="/dieu-khoan-su-dung">Điều kiện giao dịch</Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4>Kết nối với DT</h4>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to="/lien-he" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                    <MessageCircle size={15} /> Zalo
                  </Link>
                  <a
                    href={`tel:${settings.salesPhone.replace(/\s+/g, '')}`}
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                  >
                    <Phone size={15} /> Gọi DT
                  </a>
                </div>

                <div className="dt-footer-email">
                  <Mail size={15} />
                  <span>{settings.email}</span>
                </div>

                <div
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    marginBottom: 6,
                  }}
                >
                  Thương hiệu từ DT
                </div>
                <div className="dt-brand-tags">
                  {['DTNEST', 'KHANEST', 'OKINAWA', 'KHASEA', 'BABY JOY'].map((b) => (
                    <Link
                      key={b}
                      to={`/tim-kiem?q=${encodeURIComponent(b)}`}
                      className="dt-brand-tag"
                    >
                      {b}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="footer-bottom">
              <div>
                © {new Date().getFullYear()} Siêu thị DT — {settings.companyName} (MST:{' '}
                {settings.taxCode}).
              </div>
              <div>
                {settings.address} • Hotline: {settings.hotline} • Email: {settings.email}
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label="Điều hướng nhanh di động">
        <div className="mobile-bottom-nav-inner">
          <NavLink to="/" end className="mobile-bottom-item">
            <Home size={19} />
            <span>Trang chủ</span>
          </NavLink>
          <NavLink to="/san-pham" className="mobile-bottom-item">
            <LayoutGrid size={19} />
            <span>Sản phẩm</span>
          </NavLink>
          <NavLink to="/tim-kiem" className="mobile-bottom-item">
            <Search size={19} />
            <span>Tìm kiếm</span>
          </NavLink>
          <NavLink to="/gio-hang" className="mobile-bottom-item">
            <ShoppingCart size={19} />
            {cartCount > 0 && <span className="mobile-bottom-badge">{cartCount}</span>}
            <span>Giỏ hàng</span>
          </NavLink>
          <NavLink to={accountUrl} className="mobile-bottom-item">
            <User size={19} />
            <span>Tài khoản</span>
          </NavLink>
        </div>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
