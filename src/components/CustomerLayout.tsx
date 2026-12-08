import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Database,
  LayoutGrid,
  Menu,
  PackageSearch,
  Phone,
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
        <span>Danh mục (danh_muc)</span>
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

      <div className="dt-sidebar-section">
        <div className="dt-sidebar-section-title">Bộ lọc nhanh</div>
        <div className="dt-sidebar-chips">
          <Link to="/san-pham?khong_duong=1" className="dt-sidebar-chip">
            Không đường
          </Link>
          <Link to="/san-pham?khuyen_mai=1" className="dt-sidebar-chip">
            Đang khuyến mãi
          </Link>
          <Link to="/tra-cuu-don-hang" className="dt-sidebar-chip">
            Tra cứu đơn
          </Link>
        </div>
      </div>

      <div className="dt-sidebar-section">
        <div className="dt-sidebar-section-title">Quản trị &amp; Dữ liệu JSON</div>
        <div className="dt-sidebar-chips">
          <Link to="/admin/tong-quan" className="dt-sidebar-chip">
            Trang Admin
          </Link>
          <Link to="/admin/database-json" className="dt-sidebar-chip">
            Xem JSON DB
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <div className="dt-app-root">
      <header className="dt-header">
        <div className="dt-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="dt-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu danh mục"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link to="/" className="dt-brand">
              <span className="dt-brand-mark">DT</span>
              <span className="dt-brand-info">
                <strong>Siêu thị DT</strong>
                <span>JSON Database Driven</span>
              </span>
            </Link>
          </div>

          <form className="dt-search-form" onSubmit={handleSearch}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên sản phẩm, quy cách, thành phần..."
              aria-label="Tìm kiếm sản phẩm"
            />
            <button type="submit" aria-label="Tìm kiếm">
              <Search size={17} />
            </button>
          </form>

          <div className="dt-header-actions">
            <Link to="/tra-cuu-don-hang" className="dt-header-pill">
              <PackageSearch size={16} />
              <span>Tra cứu đơn</span>
            </Link>

            <Link to="/gio-hang" className="dt-header-pill">
              <ShoppingCart size={16} />
              <span>Giỏ hàng ({cartCount})</span>
            </Link>

            <Link to={accountUrl} className="dt-header-pill">
              <User size={16} />
              <span>
                {currentCustomer
                  ? currentCustomer.ho_ten || currentCustomer.so_dien_thoai
                  : 'Đăng nhập OTP'}
              </span>
            </Link>

            <Link to="/admin/tong-quan" className="dt-header-pill" title="Khu vực Quản trị">
              <ShieldCheck size={16} />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="dt-mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}>
          <aside className="dt-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="dt-shell">
        <aside className="dt-sidebar">{renderSidebarContent()}</aside>

        <main className="dt-main">
          {loading ? (
            <div className="card" style={{ padding: 36, textAlign: 'center' }}>
              <Database size={28} style={{ color: 'var(--brand-primary)', marginBottom: 8 }} />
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

          <footer className="dt-footer" style={{ marginTop: 32 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                padding: '18px 20px',
                background: '#fff',
                borderRadius: 12,
                border: '1px solid var(--border-color)',
                fontSize: '0.86rem',
              }}
            >
              <div>
                <strong>{settings.companyName}</strong>
                <div style={{ color: 'var(--text-muted)' }}>{settings.address}</div>
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={14} /> Hotline: <strong>{settings.hotline}</strong>
                </span>
                <Link to="/gioi-thieu">Giới thiệu</Link>
                <Link to="/lien-he">Liên hệ</Link>
                <Link to="/admin/database-json" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
                  JSON Database ({db.san_pham.length} SP)
                </Link>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
};
