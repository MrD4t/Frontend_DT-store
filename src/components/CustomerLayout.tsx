import React, { useEffect, useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Database,
  Factory,
  Headphones,
  Info,
  LayoutGrid,
  PackageSearch,
  RotateCcw,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PRICE_PRESETS,
  PriceRangeSlider,
  parsePriceRange,
  serializePriceRange,
} from './PriceRangeSlider';
import { ConfirmDialog } from './ConfirmDialog';
import { getProductVariants, productBelongsToCategory, resolveAssetUrl } from '../utils/format';

const SEARCH_STORAGE_KEY = 'dt_search_query';

export const CustomerLayout: React.FC = () => {
  const { db, loading, loadError, cartCount, currentCustomer, settings, toast, reloadFromJson } =
    useStore();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [query, setQuery] = useState(() => {
    if (pathname !== '/tim-kiem') return '';
    const qFromUrl = new URLSearchParams(search).get('q');
    if (qFromUrl !== null) return qFromUrl;
    try {
      return sessionStorage.getItem(SEARCH_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/tim-kiem') {
      const qFromUrl = new URLSearchParams(search).get('q') ?? '';
      setQuery(qFromUrl);
      try {
        if (qFromUrl) sessionStorage.setItem(SEARCH_STORAGE_KEY, qFromUrl);
        else sessionStorage.removeItem(SEARCH_STORAGE_KEY);
      } catch {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
    } else {
      setQuery('');
      setMobileSearchOpen(false);
      try {
        sessionStorage.removeItem(SEARCH_STORAGE_KEY);
      } catch {
        // Bỏ qua nếu trình duyệt chặn sessionStorage
      }
    }
  }, [pathname, search]);
  const isSubPage = pathname !== '/';
  const hideProductSidebar =
    pathname.startsWith('/thong-tin-khach-hang') ||
    pathname.startsWith('/san-pham') ||
    pathname.startsWith('/gioi-thieu') ||
    pathname.startsWith('/thanh-toan');
  const currentParams = useMemo(() => new URLSearchParams(search), [search]);
  const activeCategoryParam =
    pathname === '/' || pathname === '/tim-kiem' ? currentParams.get('danh_muc') : null;
  const isFilterPage = pathname === '/' || pathname === '/tim-kiem';
  const sidebarCat = isFilterPage ? currentParams.get('danh_muc') || 'ALL' : 'ALL';
  const sidebarBrandsSelected = useMemo(() => {
    if (!isFilterPage) return [] as string[];
    const raw = currentParams.get('thuong_hieu');
    return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }, [isFilterPage, currentParams]);
  const [sidebarPriceMin, sidebarPriceMax] = useMemo(
    () => (isFilterPage ? parsePriceRange(currentParams.get('gia')) : parsePriceRange(null)),
    [isFilterPage, currentParams]
  );
  const sidebarPriceSerialized = serializePriceRange(sidebarPriceMin, sidebarPriceMax);
  const sidebarSugarFree = isFilterPage && currentParams.get('khong_duong') === '1';
  const sidebarPromo = isFilterPage && currentParams.get('khuyen_mai') === '1';
  const sidebarSort = isFilterPage ? currentParams.get('sap_xep') || 'default' : 'default';

  const isAllProductsActive =
    pathname === '/' &&
    !activeCategoryParam &&
    !currentParams.get('khong_duong') &&
    !currentParams.get('khuyen_mai');

  const updateSidebarFilter = (key: string, value: string, shouldScroll = true) => {
    const targetPath = pathname === '/tim-kiem' ? '/tim-kiem' : '/';
    const next = isFilterPage ? new URLSearchParams(search) : new URLSearchParams();
    next.delete('scroll');
    if (!value || value === 'ALL' || value === 'default') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const qs = next.toString();
    navigate(qs ? `${targetPath}?${qs}` : targetPath, {
      replace: pathname === targetPath,
      state: shouldScroll ? { scrollToFilter: Date.now() } : undefined,
    });
  };

  const toggleSidebarFlag = (key: 'khong_duong' | 'khuyen_mai') => {
    const isChecked = isFilterPage && currentParams.get(key) === '1';
    updateSidebarFilter(key, isChecked ? '' : '1');
  };

  const toggleSidebarBrand = (brand: string) => {
    const nextList = sidebarBrandsSelected.includes(brand)
      ? sidebarBrandsSelected.filter((b) => b !== brand)
      : [...sidebarBrandsSelected, brand];
    updateSidebarFilter('thuong_hieu', nextList.join(','));
  };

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
    setQuery(trimmed);
    setMobileSearchOpen(false);
    try {
      if (trimmed) sessionStorage.setItem(SEARCH_STORAGE_KEY, trimmed);
      else sessionStorage.removeItem(SEARCH_STORAGE_KEY);
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
    navigate(trimmed ? `/tim-kiem?q=${encodeURIComponent(trimmed)}` : '/tim-kiem');
  };

  const { activeTotalCount, categoryCountMap, sidebarBrands } = useMemo(() => {
    const visibleItems = db.san_pham
      .filter((p) => p.hien_thi === 1)
      .flatMap((p) =>
        getProductVariants(db, p.ma_san_pham, true).map((variant) => ({ product: p, variant }))
      );
    const map: Record<number, number> = {};
    for (const cat of db.danh_muc) {
      map[cat.ma_danh_muc] = visibleItems.filter(({ product }) =>
        productBelongsToCategory(db, product, cat.ma_danh_muc)
      ).length;
    }
    const brands = Array.from(
      new Set(
        visibleItems
          .map(({ product }) => product.thuong_hieu)
          .filter((b): b is string => Boolean(b))
      )
    );
    return { activeTotalCount: visibleItems.length, categoryCountMap: map, sidebarBrands: brands };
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
        <button
          type="button"
          onClick={() => updateSidebarFilter('danh_muc', 'ALL')}
          className={`dt-sidebar-link ${isAllProductsActive || (pathname === '/tim-kiem' && sidebarCat === 'ALL') ? 'active' : ''}`}
        >
          <span className="dt-sidebar-link-main">
            <span className="dt-sidebar-icon">
              <Sparkles size={15} />
            </span>
            <span className="dt-sidebar-label">Tất cả sản phẩm</span>
          </span>
          <span className="dt-sidebar-count">{activeTotalCount}</span>
        </button>

        {db.danh_muc.map((cat) => (
          <button
            key={cat.ma_danh_muc}
            type="button"
            onClick={() => updateSidebarFilter('danh_muc', String(cat.ma_danh_muc))}
            className={`dt-sidebar-link ${activeCategoryParam === String(cat.ma_danh_muc) ? 'active' : ''}`}
          >
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Tag size={15} />
              </span>
              <span className="dt-sidebar-label">{cat.ten_danh_muc}</span>
            </span>
            <span className="dt-sidebar-count">{categoryCountMap[cat.ma_danh_muc] ?? 0}</span>
          </button>
        ))}
      </nav>

      <div className="dt-sidebar-group">
        <div className="dt-sidebar-group-header">
          <div className="dt-sidebar-group-title">
            <SlidersHorizontal size={12} /> Bộ lọc sản phẩm
          </div>
        </div>

        <div className="dt-sidebar-filters">
          <div className="dt-sidebar-filter-field">
            <span>Thương hiệu</span>
            <div className="dt-sidebar-checks">
              {sidebarBrands.map((b) => {
                const checked = sidebarBrandsSelected.includes(b);
                return (
                  <label key={b} className={`dt-sidebar-check ${checked ? 'active' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSidebarBrand(b)}
                    />
                    <span>{b}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="dt-sidebar-filter-field">
            <span>Khoảng giá</span>
            <div
              className="dt-sidebar-options"
              style={{ marginBottom: 8 }}
              role="radiogroup"
              aria-label="Chọn nhanh khoảng giá"
            >
              {[
                { value: 'ALL', label: 'Tất cả mức giá' },
                ...PRICE_PRESETS,
              ].map((preset) => {
                const selected =
                  preset.value === 'ALL'
                    ? !sidebarPriceSerialized
                    : sidebarPriceSerialized === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`dt-sidebar-option ${selected ? 'active' : ''}`}
                    onClick={() =>
                      updateSidebarFilter(
                        'gia',
                        preset.value === 'ALL' || selected ? 'ALL' : preset.value
                      )
                    }
                  >
                    <span className="dt-sidebar-radio" aria-hidden="true" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
            <PriceRangeSlider
              compact
              min={sidebarPriceMin}
              max={sidebarPriceMax}
              onChange={(nextMin, nextMax) =>
                updateSidebarFilter('gia', serializePriceRange(nextMin, nextMax), false)
              }
              onCommit={(nextMin, nextMax) =>
                updateSidebarFilter('gia', serializePriceRange(nextMin, nextMax), true)
              }
            />
          </div>

          <div className="dt-sidebar-filter-field">
            <span>Khác</span>
            <div className="dt-sidebar-checks">
              <label className={`dt-sidebar-check ${sidebarSugarFree ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={sidebarSugarFree}
                  onChange={() => toggleSidebarFlag('khong_duong')}
                />
                <span>Không đường</span>
              </label>
              <label className={`dt-sidebar-check ${sidebarPromo ? 'active' : ''}`}>
                <input
                  type="checkbox"
                  checked={sidebarPromo}
                  onChange={() => toggleSidebarFlag('khuyen_mai')}
                />
                <span>Khuyến mãi</span>
              </label>
            </div>
          </div>

          <div className="dt-sidebar-filter-field">
            <span>Sắp xếp</span>
            <div className="dt-sidebar-options" role="radiogroup" aria-label="Sắp xếp sản phẩm">
              {[
                { value: 'default', label: 'Đề xuất' },
                { value: 'price_asc', label: 'Giá tăng dần' },
                { value: 'price_desc', label: 'Giá giảm dần' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={sidebarSort === opt.value}
                  className={`dt-sidebar-option ${sidebarSort === opt.value ? 'active' : ''}`}
                  onClick={() => updateSidebarFilter('sap_xep', opt.value)}
                >
                  <span className="dt-sidebar-radio" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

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
          <Link to="/gioi-thieu/nha-may-yen-sao" className="dt-sidebar-link">
            <span className="dt-sidebar-link-main">
              <span className="dt-sidebar-icon">
                <Factory size={14} />
              </span>
              <span className="dt-sidebar-label">Nhà máy Yến sào</span>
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

      <div className={`dt-shell ${hideProductSidebar ? 'dt-shell-no-sidebar' : ''}`}>
        {!hideProductSidebar && <aside className="dt-sidebar">{renderSidebarContent()}</aside>}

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
                  <Link to="/gioi-thieu/nha-may-yen-sao">Nhà máy Yến sào Duy Trang</Link>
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

          {/* Khối tiện ích thử nghiệm tách riêng khỏi Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border)',
              background: '#ffffff',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>Dữ liệu thử nghiệm đang lưu cục bộ trên trình duyệt (Frontend JSON).</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setConfirmResetOpen(true)}
              title="Reset dữ liệu về mặc định từ database.json"
              style={{ padding: '5px 12px', fontSize: '0.78rem' }}
            >
              <RotateCcw size={13} /> Reset Database
            </button>
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset dữ liệu về mặc định?"
        description="Toàn bộ thay đổi cục bộ trong trình duyệt sẽ được xóa và tải lại dữ liệu gốc từ public/database.json."
        confirmLabel="Reset ngay"
        cancelLabel="Hủy"
        variant="danger"
        onConfirm={() => {
          setConfirmResetOpen(false);
          void reloadFromJson();
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
