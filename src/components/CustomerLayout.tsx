import React, { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Database,
  Headphones,
  Info,
  LayoutGrid,
  PackageSearch,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { productBelongsToCategory, resolveAssetUrl } from '../utils/format';

export const CustomerLayout: React.FC = () => {
  const { db, loading, loadError, cartCount, currentCustomer, settings, toast, reloadFromJson } =
    useStore();
  const [query, setQuery] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const isSubPage = pathname !== '/';
  const currentParams = useMemo(() => new URLSearchParams(search), [search]);
  const activeCategoryParam = pathname === '/' ? currentParams.get('danh_muc') : null;
  const isAllProductsActive =
    pathname === '/' &&
    !activeCategoryParam &&
    !currentParams.get('khong_duong') &&
    !currentParams.get('khuyen_mai');

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileSearchOpen(false);
    navigate(trimmed ? `/tim-kiem?q=${encodeURIComponent(trimmed)}` : '/tim-kiem');
  };

  const { activeTotalCount, categoryCountMap } = useMemo(() => {
    const visible = db.san_pham.filter((p) => p.hien_thi === 1);
    const map: Record<number, number> = {};
    for (const cat of db.danh_muc) {
      map[cat.ma_danh_muc] = visible.filter((p) =>
        productBelongsToCategory(db, p, cat.ma_danh_muc)
      ).length;
    }
    return { activeTotalCount: visible.length, categoryCountMap: map };
  }, [db]);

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
        <Link
          to="/?scroll=san-pham"
          state={{ scrollToProducts: Date.now() }}
          className={`dt-sidebar-link ${isAllProductsActive ? 'active' : ''}`}
        >
          <span className="dt-sidebar-link-main">
            <span className="dt-sidebar-icon">
              <Sparkles size={15} />
            </span>
            <span className="dt-sidebar-label">Tất cả sản phẩm</span>
          </span>
          <span className="dt-sidebar-count">{activeTotalCount}</span>
        </Link>

        {db.danh_muc.map((cat) => (
          <Link
            key={cat.ma_danh_muc}
            to={`/?danh_muc=${cat.ma_danh_muc}`}
            state={{ scrollToProducts: Date.now() }}
            className={`dt-sidebar-link ${activeCategoryParam === String(cat.ma_danh_muc) ? 'active' : ''}`}
          >
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Tag size={15} />
              </span>
              <span className="dt-sidebar-label">{cat.ten_danh_muc}</span>
            </span>
            <span className="dt-sidebar-count">{categoryCountMap[cat.ma_danh_muc] ?? 0}</span>
          </Link>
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
          <Link to="/?scroll=san-pham" state={{ scrollToProducts: Date.now() }} className="dt-need-chip">
            Cho cả gia đình
          </Link>
          <Link to="/?khong_duong=1" state={{ scrollToProducts: Date.now() }} className="dt-need-chip">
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
          <Link to="/" className="dt-brand">
            <span className="dt-brand-box" style={{ overflow: 'hidden', padding: 3 }}>
              <img
                src={resolveAssetUrl('/images/logo.png')}
                alt="Siêu thị DT"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </span>
            <span className="dt-brand-title">
              <strong>Siêu thị DT</strong>
              <span>Yến sào &amp; Rong nho Khánh Hòa</span>
            </span>
          </Link>

          <form className={`dt-search ${mobileSearchOpen ? 'open' : ''}`} onSubmit={handleSearch}>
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
            <button
              type="button"
              className="dt-pill-btn dt-mobile-search-btn"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label={mobileSearchOpen ? 'Đóng tìm kiếm' : 'Mở tìm kiếm'}
            >
              {mobileSearchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            <Link to="/gio-hang" className="dt-pill-btn" aria-label="Giỏ hàng">
              <ShoppingCart size={18} />
              <span className="dt-pill-label">Giỏ hàng</span>
              {cartCount > 0 && <span className="dt-cart-count">{cartCount}</span>}
            </Link>

            <Link to={accountUrl} className="dt-pill-btn" aria-label="Tài khoản">
              <User size={18} />
              <span className="dt-pill-label">
                {currentCustomer
                  ? currentCustomer.ho_ten || currentCustomer.so_dien_thoai
                  : 'Đăng nhập'}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="dt-shell">
        <aside className="dt-sidebar">{renderSidebarContent()}</aside>

        <main className="dt-main">
          {loading ? (
            <div className="card" style={{ padding: 36, textAlign: 'center' }}>
              <Database size={28} style={{ color: 'var(--brand-primary)', margin: '0 auto 8px' }} />
              <div style={{ fontWeight: 700 }}>Đang tải dữ liệu cửa hàng...</div>
            </div>
          ) : loadError ? (
            <div className="card" style={{ padding: 32, textAlign: 'center' }}>
              <h3 style={{ marginTop: 0, color: '#b91c1c' }}>Không thể tải dữ liệu</h3>
              <p style={{ color: 'var(--text-muted)' }}>{loadError}</p>
              <button type="button" className="btn btn-primary" onClick={() => void reloadFromJson()}>
                Thử tải lại
              </button>
            </div>
          ) : (
            <>
              {isSubPage && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleBack}
                    style={{ borderRadius: 999, padding: '6px 14px' }}
                  >
                    <ArrowLeft size={15} /> Quay lại
                  </button>
                  <Link
                    to="/"
                    style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}
                  >
                    Về trang chủ
                  </Link>
                </div>
              )}
              <Outlet />
            </>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <img
                    src={resolveAssetUrl('/images/logo.png')}
                    alt="DT FOOD"
                    style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 6 }}
                  />
                  <strong style={{ fontSize: '0.95rem', color: 'var(--brand-primary)' }}>
                    DT FOODS — Siêu thị DT
                  </strong>
                </div>
                <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Chuyên sản xuất &amp; phân phối Yến sào Khánh Hòa, Rong nho hữu cơ đạt chuẩn ISO &amp; HACCP.
                </p>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: 6 }}>Hỗ trợ mua sắm</strong>
                <div style={{ display: 'grid', gap: 4, color: 'var(--text-muted)' }}>
                  <Link to="/?scroll=san-pham" state={{ scrollToProducts: Date.now() }}>Tất cả sản phẩm</Link>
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
              <span>Yến sào &amp; Rong nho Khánh Hòa chính hãng</span>
            </div>
          </footer>
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
