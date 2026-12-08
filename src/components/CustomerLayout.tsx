import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Database,
  Headphones,
  Home,
  Info,
  LayoutGrid,
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CustomerLayout: React.FC = () => {
  const { db, loading, loadError, cartCount, currentCustomer, settings, toast, reloadFromJson } =
    useStore();
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const { activeTotalCount, categoryCountMap } = useMemo(() => {
    const visible = db.san_pham.filter((p) => p.hien_thi === 1);
    const map: Record<number, number> = {};
    for (const p of visible) {
      map[p.ma_danh_muc] = (map[p.ma_danh_muc] ?? 0) + 1;
    }
    return { activeTotalCount: visible.length, categoryCountMap: map };
  }, [db.san_pham]);

  const accountUrl = currentCustomer ? '/thong-tin-khach-hang/thong-tin-ca-nhan' : '/dang-nhap';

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

        {db.danh_muc.map((cat) => (
          <NavLink key={cat.ma_danh_muc} to={`/san-pham/${cat.ma_danh_muc}`} className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Tag size={15} />
              </span>
              <span className="dt-sidebar-label">{cat.ten_danh_muc}</span>
            </span>
            <span className="dt-sidebar-count">{categoryCountMap[cat.ma_danh_muc] ?? 0}</span>
          </NavLink>
        ))}
      </nav>

      <div className="dt-sidebar-group">
        <div className="dt-sidebar-group-title">Mua theo nhu cầu</div>
        <div className="dt-need-chips">
          <Link to="/tim-kiem?q=đông%20trùng" className="dt-need-chip">
            Cho người lớn
          </Link>
          <Link to="/tim-kiem?q=trẻ%20em" className="dt-need-chip">
            Cho trẻ em
          </Link>
          <Link to="/san-pham" className="dt-need-chip">
            Cho cả gia đình
          </Link>
          <Link to="/san-pham?khong_duong=1" className="dt-need-chip">
            Ít đường &amp; không đường
          </Link>
        </div>
      </div>

      <div className="dt-sidebar-group">
        <div className="dt-sidebar-group-title">Thông tin &amp; Hỗ trợ</div>
        <nav className="dt-sidebar-nav">
          <Link to="/gioi-thieu" className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Info size={14} />
              </span>
              <span className="dt-sidebar-label">Giới thiệu Siêu thị DT</span>
            </span>
          </Link>
          <Link to="/tra-cuu-don-hang" className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <PackageSearch size={14} />
              </span>
              <span className="dt-sidebar-label">Tra cứu đơn hàng</span>
            </span>
          </Link>
          <Link to="/lien-he" className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Headphones size={14} />
              </span>
              <span className="dt-sidebar-label">Liên hệ &amp; Tư vấn</span>
            </span>
          </Link>
        </nav>
      </div>
    </>
  );

  return (
    <div>
      <header className="dt-header">
        <div className="dt-header-inner">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Mở menu danh mục"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link to="/" className="dt-brand">
            <span className="dt-brand-box">
              DT
              <small>FOOD</small>
            </span>
            <span className="dt-brand-title">
              <strong>Siêu thị DT</strong>
              <span>Yến sào &amp; Rong nho Khánh Hòa</span>
            </span>
          </Link>

          <form className="dt-search" style={{ maxWidth: 460 }} onSubmit={handleSearch}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Bạn muốn tìm sản phẩm gì hôm nay?"
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit" aria-label="Tìm kiếm">
              <Search size={17} />
            </button>
          </form>

          <div className="dt-header-actions">
            <Link to="/gio-hang" className="dt-pill-btn">
              <ShoppingCart size={16} />
              <span>Giỏ hàng</span>
              <span className="dt-cart-count">{cartCount}</span>
            </Link>

            <Link to={accountUrl} className="dt-pill-btn">
              <User size={16} />
              <span>
                {currentCustomer
                  ? currentCustomer.ho_ten || currentCustomer.so_dien_thoai
                  : 'Đăng nhập'}
              </span>
            </Link>

            <Link to="/admin/tong-quan" className="dt-pill-btn" title="Khu vực Quản trị">
              <ShieldCheck size={16} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <>
          <div className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)} />
          <aside className="mobile-drawer">
            <div className="mobile-drawer-header">
              <strong>Danh mục Siêu thị DT</strong>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
                aria-label="Đóng menu"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mobile-drawer-body">{renderSidebarContent()}</div>
          </aside>
        </>
      )}

      <div className="dt-shell">
        <aside className="dt-sidebar">{renderSidebarContent()}</aside>

        <main className="dt-main">
          {loading ? (
            <div className="card" style={{ padding: 36, textAlign: 'center' }}>
              <Database size={28} style={{ color: 'var(--brand-primary)', margin: '0 auto 8px' }} />
              <div style={{ fontWeight: 700 }}>Đang đọc dữ liệu từ /database.json...</div>
            </div>
          ) : loadError ? (
            <div className="card" style={{ padding: 32, textAlign: 'center' }}>
              <h3 style={{ marginTop: 0, color: '#b91c1c' }}>Lỗi tải Database JSON</h3>
              <p style={{ color: 'var(--text-muted)' }}>{loadError}</p>
              <button type="button" className="btn btn-primary" onClick={() => void reloadFromJson()}>
                Thử tải lại /database.json
              </button>
            </div>
          ) : (
            <Outlet />
          )}

          {/* 4-column Figma Footer */}
          <footer className="card" style={{ marginTop: 28, padding: '22px 24px 16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 20,
                paddingBottom: 16,
                borderBottom: '1px solid var(--border)',
                fontSize: '0.84rem',
              }}
            >
              <div>
                <strong style={{ fontSize: '0.95rem', color: 'var(--brand-primary)' }}>
                  DT FOODS — Siêu thị DT
                </strong>
                <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Chuyên sản xuất &amp; phân phối Yến sào Khánh Hòa, Rong nho hữu cơ đạt chuẩn ISO &amp; HACCP.
                </p>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: 6 }}>Hỗ trợ mua sắm</strong>
                <div style={{ display: 'grid', gap: 4, color: 'var(--text-muted)' }}>
                  <Link to="/san-pham">Tất cả sản phẩm</Link>
                  <Link to="/tra-cuu-don-hang">Tra cứu đơn hàng</Link>
                  <Link to="/gio-hang">Giỏ hàng &amp; Thanh toán</Link>
                </div>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: 6 }}>Chính sách &amp; Thông tin</strong>
                <div style={{ display: 'grid', gap: 4, color: 'var(--text-muted)' }}>
                  <Link to="/gioi-thieu">Giới thiệu DT FOOD</Link>
                  <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
                  <Link to="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
                </div>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: 6 }}>Thông tin liên hệ</strong>
                <div style={{ display: 'grid', gap: 4, color: 'var(--text-muted)' }}>
                  <span>Hotline: <strong style={{ color: 'var(--text-main)' }}>{settings.hotline}</strong></span>
                  <span>Email: {settings.email}</span>
                  <span>{settings.address}</span>
                </div>
              </div>
            </div>
            <div
              style={{
                paddingTop: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>© 2026 Siêu thị DT — Công Ty Cổ Phần DT FOOD</span>
              <Link to="/admin/database-json" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                Database JSON ({db.san_pham.length} sản phẩm · 10 bảng)
              </Link>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Điều hướng di động">
        <div className="mobile-bottom-nav-inner">
          <NavLink to="/" end className="mobile-bottom-item">
            <Home size={18} />
            <span>Trang chủ</span>
          </NavLink>
          <NavLink to="/san-pham" className="mobile-bottom-item">
            <LayoutGrid size={18} />
            <span>Sản phẩm</span>
          </NavLink>
          <NavLink to="/tim-kiem" className="mobile-bottom-item">
            <Search size={18} />
            <span>Tìm kiếm</span>
          </NavLink>
          <NavLink to="/gio-hang" className="mobile-bottom-item">
            <ShoppingCart size={18} />
            <span>Giỏ ({cartCount})</span>
          </NavLink>
          <NavLink to={accountUrl} className="mobile-bottom-item">
            <User size={18} />
            <span>Tài khoản</span>
          </NavLink>
        </div>
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
