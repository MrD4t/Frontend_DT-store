import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { FilterDialog } from '../components/FilterDialog';
import {
  getEffectivePrice,
  getProductBestDiscount,
  getVisibleBanners,
  handleImageError,
  productBelongsToCategory,
  resolveAssetUrl,
} from '../utils/format';

type ActiveDialog = null | 'category' | 'brand' | 'price' | 'other' | 'sort';
type OtherFilterKey = 'sugar_free' | 'promo';

export const HomePage: React.FC = () => {
  const { db } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const productsSectionRef = useRef<HTMLDivElement | null>(null);

  const banners = useMemo(() => getVisibleBanners(db), [db]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const activeBanner = banners[bannerIdx % Math.max(1, banners.length)] ?? null;

  const catFilter = searchParams.get('danh_muc') || 'ALL';
  const brandFilter = searchParams.get('thuong_hieu') || 'ALL';
  const priceFilter = searchParams.get('gia') || 'ALL';
  const otherFilters = useMemo<OtherFilterKey[]>(() => {
    const list: OtherFilterKey[] = [];
    if (searchParams.get('khong_duong') === '1') list.push('sugar_free');
    if (searchParams.get('khuyen_mai') === '1') list.push('promo');
    return list;
  }, [searchParams]);
  const rawSort = searchParams.get('sap_xep');
  const sortBy: 'default' | 'price_asc' | 'price_desc' | 'discount' =
    rawSort === 'price_asc' || rawSort === 'price_desc' || rawSort === 'discount'
      ? rawSort
      : 'default';

  const [otherDropdownOpen, setOtherDropdownOpen] = useState(false);
  const otherDropdownRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);

  const updateFilterParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('scroll');
    if (!value || value === 'ALL' || value === 'default') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
    setVisibleCount(10);
  };

  const setCatFilter = (val: string) => updateFilterParam('danh_muc', val);
  const setBrandFilter = (val: string) => updateFilterParam('thuong_hieu', val);
  const setPriceFilter = (val: string) => updateFilterParam('gia', val);
  const setSortBy = (val: 'default' | 'price_asc' | 'price_desc' | 'discount') =>
    updateFilterParam('sap_xep', val);

  const setOtherFilters = (nextList: OtherFilterKey[]) => {
    const next = new URLSearchParams(searchParams);
    next.delete('scroll');
    if (nextList.includes('sugar_free')) next.set('khong_duong', '1');
    else next.delete('khong_duong');
    if (nextList.includes('promo')) next.set('khuyen_mai', '1');
    else next.delete('khuyen_mai');
    setSearchParams(next, { replace: true });
    setVisibleCount(10);
  };

  const toggleOtherFilter = (key: OtherFilterKey) => {
    const nextList = otherFilters.includes(key)
      ? otherFilters.filter((k) => k !== key)
      : [...otherFilters, key];
    setOtherFilters(nextList);
  };

  const hasActiveFilters =
    catFilter !== 'ALL' ||
    brandFilter !== 'ALL' ||
    priceFilter !== 'ALL' ||
    otherFilters.length > 0 ||
    sortBy !== 'default';

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setVisibleCount(10);
    setOtherDropdownOpen(false);
  };

  useEffect(() => {
    if (!otherDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (otherDropdownRef.current && !otherDropdownRef.current.contains(e.target as Node)) {
        setOtherDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [otherDropdownOpen]);

  const scrollToProducts = () => {
    requestAnimationFrame(() => {
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  useEffect(() => {
    const shouldScroll =
      Boolean((location.state as { scrollToProducts?: unknown } | null)?.scrollToProducts) ||
      searchParams.get('scroll') === 'san-pham';

    setVisibleCount(10);

    if (shouldScroll) {
      scrollToProducts();
    }
  }, [searchParams, location.state]);

  const filteredProducts = useMemo(() => {
    let list = db.san_pham.filter((p) => p.hien_thi === 1);
    if (catFilter !== 'ALL') {
      list = list.filter((p) => productBelongsToCategory(db, p, Number(catFilter)));
    }
    if (brandFilter !== 'ALL') {
      list = list.filter((p) => p.thuong_hieu === brandFilter);
    }
    if (otherFilters.includes('sugar_free')) {
      list = list.filter((p) => p.khong_duong === 1);
    }
    if (otherFilters.includes('promo')) {
      list = list.filter((p) => getProductBestDiscount(db, p.ma_san_pham) !== null);
    }
    if (priceFilter === 'under_250') {
      list = list.filter((p) => getEffectivePrice(db, p).finalPrice < 250000);
    } else if (priceFilter === '250_350') {
      list = list.filter((p) => {
        const price = getEffectivePrice(db, p).finalPrice;
        return price >= 250000 && price <= 350000;
      });
    } else if (priceFilter === 'over_350') {
      list = list.filter((p) => getEffectivePrice(db, p).finalPrice > 350000);
    }

    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, a).finalPrice - getEffectivePrice(db, b).finalPrice
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, b).finalPrice - getEffectivePrice(db, a).finalPrice
      );
    } else if (sortBy === 'discount') {
      list = [...list].sort(
        (a, b) =>
          (getProductBestDiscount(db, b.ma_san_pham)?.phan_tram_giam ?? 0) -
          (getProductBestDiscount(db, a.ma_san_pham)?.phan_tram_giam ?? 0)
      );
    }
    return list;
  }, [db, catFilter, brandFilter, priceFilter, otherFilters, sortBy]);

  const brandOptions = useMemo(() => {
    const brands = Array.from(
      new Set(
        db.san_pham
          .filter((p) => p.hien_thi === 1 && p.thuong_hieu)
          .map((p) => p.thuong_hieu as string)
      )
    );
    return [
      { value: 'ALL', label: 'Tất cả thương hiệu' },
      ...brands.map((b) => ({ value: b, label: b })),
    ];
  }, [db.san_pham]);

  const shownProducts = filteredProducts.slice(0, visibleCount);
  const remaining = filteredProducts.length - shownProducts.length;

  useEffect(() => {
    if (remaining <= 0) return;
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + 10, filteredProducts.length));
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [remaining, filteredProducts.length]);

  const categoryOptions = [
    {
      value: 'ALL',
      label: 'Tất cả danh mục',
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1).length} sản phẩm`,
    },
    ...db.danh_muc.map((c) => ({
      value: String(c.ma_danh_muc),
      label: c.ten_danh_muc,
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1 && productBelongsToCategory(db, p, c.ma_danh_muc)).length} sản phẩm`,
    })),
  ];

  const priceOptions = [
    { value: 'ALL', label: 'Tất cả mức giá' },
    { value: 'under_250', label: 'Dưới 250.000đ' },
    { value: '250_350', label: '250.000đ – 350.000đ' },
    { value: 'over_350', label: 'Trên 350.000đ' },
  ];

  const otherOptions = [
    { value: 'sugar_free', label: 'Không đường', sublabel: 'Sản phẩm dùng đường ăn kiêng / nguyên chất' },
    { value: 'promo', label: 'Khuyến mãi', sublabel: 'Sản phẩm đang giảm giá' },
  ];

  const sortOptions = [
    { value: 'default', label: 'Đề xuất' },
    { value: 'discount', label: 'Giảm giá nhiều nhất' },
    { value: 'price_asc', label: 'Giá tăng dần' },
    { value: 'price_desc', label: 'Giá giảm dần' },
  ];

  const currentCatLabel =
    catFilter === 'ALL'
      ? 'Danh mục'
      : db.danh_muc.find((c) => String(c.ma_danh_muc) === catFilter)?.ten_danh_muc ?? 'Danh mục';
  const currentPriceLabel =
    priceFilter === 'ALL'
      ? 'Khoảng giá'
      : priceOptions.find((o) => o.value === priceFilter)?.label ?? 'Khoảng giá';
  const currentOtherLabel =
    otherFilters.length === 0 ? 'Khác' : `Khác (${otherFilters.length})`;
  const currentSortLabel =
    sortBy === 'default'
      ? 'Sắp xếp'
      : sortOptions.find((o) => o.value === sortBy)?.label ?? 'Sắp xếp';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Luxury Compact Editorial Hero Banner */}
      <section
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          minHeight: 220,
          background: 'linear-gradient(135deg, #004223 0%, #005c32 65%, #0a6e3e 100%)',
          border: '1px solid rgba(201, 150, 44, 0.35)',
          boxShadow: '0 10px 28px rgba(0, 66, 35, 0.14)',
        }}
      >
        <div
          style={{
            padding: '26px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 10,
            color: '#fff',
          }}
        >
          <span
            style={{
              width: 'fit-content',
              padding: '4px 11px',
              borderRadius: 999,
              background: 'rgba(201, 150, 44, 0.2)',
              border: '1px solid rgba(201, 150, 44, 0.55)',
              color: '#f5d98e',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            TINH HOA YẾN SÀO KHÁNH HÒA
          </span>
          <h1 style={{ margin: 0, fontSize: '1.62rem', lineHeight: 1.24, fontWeight: 700, letterSpacing: '-0.02em' }}>
            {activeBanner?.tieu_de || 'Yến Sào Nguyên Chất & Rong Nho Hữu Cơ'}
          </h1>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.84)', fontSize: '0.88rem', lineHeight: 1.55 }}>
            Chuẩn ISO &amp; HACCP từ Nhà máy Yến sào Duy Trang · Miễn phí vận chuyển đơn từ 500.000đ.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#c9962c', color: '#fff', borderColor: '#c9962c', padding: '8px 18px' }}
              onClick={() => {
                if (activeBanner?.duong_dan_lien_ket) {
                  navigate(activeBanner.duong_dan_lien_ket, { state: { scrollToProducts: Date.now() } });
                } else {
                  const next = new URLSearchParams();
                  next.set('khuyen_mai', '1');
                  setSearchParams(next, { replace: true });
                  setVisibleCount(10);
                  scrollToProducts();
                }
              }}
            >
              Khám phá ngay
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.32)',
                padding: '8px 16px',
              }}
              onClick={() => {
                const next = new URLSearchParams();
                next.set('khong_duong', '1');
                setSearchParams(next, { replace: true });
                setVisibleCount(10);
                scrollToProducts();
              }}
            >
              Yến Không Đường
            </button>
            {banners.length > 1 && (
              <div style={{ display: 'inline-flex', gap: 6, marginLeft: 'auto' }}>
                {banners.map((b, i) => (
                  <button
                    key={b.ma_banner}
                    type="button"
                    aria-label={`Banner ${i + 1}`}
                    onClick={() => setBannerIdx(i)}
                    style={{
                      width: i === bannerIdx % banners.length ? 22 : 8,
                      height: 8,
                      borderRadius: 999,
                      border: 'none',
                      cursor: 'pointer',
                      background:
                        i === bannerIdx % banners.length ? '#f5d98e' : 'rgba(255,255,255,0.38)',
                      transition: 'all 0.2s ease',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ position: 'relative', minHeight: 200, maxHeight: 260, overflow: 'hidden' }}>
          <img
            src={resolveAssetUrl(
              activeBanner?.duong_dan_anh || '/images/products/dtnest-duong-phen-hop.webp'
            )}
            alt={activeBanner?.tieu_de || 'DTNest Tổ Yến Chưng Đường Phèn'}
            onError={handleImageError}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </section>

      {/* Anchor target for smooth scroll to products */}
      <div id="san-pham" ref={productsSectionRef} style={{ scrollMarginTop: 80, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Desktop Filter Bar */}
        <section className="card desktop-filter-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: '0.86rem' }}>
              <SlidersHorizontal size={15} /> Bộ lọc:
            </span>

            <select
              className="dt-filter-select"
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setVisibleCount(10);
              }}
            >
              {categoryOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              className="dt-filter-select"
              value={brandFilter}
              onChange={(e) => {
                setBrandFilter(e.target.value);
                setVisibleCount(10);
              }}
            >
              {brandOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              className="dt-filter-select"
              value={priceFilter}
              onChange={(e) => {
                setPriceFilter(e.target.value);
                setVisibleCount(10);
              }}
            >
              {priceOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <div className="dt-multi-dropdown" ref={otherDropdownRef}>
              <button
                type="button"
                className={`dt-filter-select dt-multi-trigger ${otherFilters.length > 0 ? 'active' : ''}`}
                onClick={() => setOtherDropdownOpen((v) => !v)}
                aria-expanded={otherDropdownOpen}
              >
                <span>{currentOtherLabel}</span>
                <ChevronDown size={14} />
              </button>

              {otherDropdownOpen && (
                <div className="dt-multi-menu">
                  {otherOptions.map((o) => {
                    const checked = otherFilters.includes(o.value as OtherFilterKey);
                    return (
                      <label key={o.value} className={`dt-multi-item ${checked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOtherFilter(o.value as OtherFilterKey)}
                        />
                        <span>{o.label}</span>
                      </label>
                    );
                  })}
                  {otherFilters.length > 0 && (
                    <button
                      type="button"
                      className="dt-multi-clear"
                      onClick={() => {
                        setOtherFilters([]);
                        setVisibleCount(10);
                      }}
                    >
                      Bỏ chọn tất cả
                    </button>
                  )}
                </div>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                style={{ height: 36, padding: '0 12px', fontSize: '0.82rem' }}
                onClick={handleClearFilters}
              >
                <RotateCcw size={13} /> Xóa lọc
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Sắp xếp:</span>
            <select
              className="dt-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc' | 'discount')}
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Mobile Filter Pills (each opens its own FilterDialog) */}
        <section className="mobile-filter-pills" aria-label="Bộ lọc di động">
          <button
            type="button"
            className={`mobile-filter-pill ${catFilter !== 'ALL' ? 'active' : ''}`}
            onClick={() => setActiveDialog('category')}
          >
            <span>{currentCatLabel}</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            className={`mobile-filter-pill ${brandFilter !== 'ALL' ? 'active' : ''}`}
            onClick={() => setActiveDialog('brand')}
          >
            <span>{brandFilter === 'ALL' ? 'Thương hiệu' : brandFilter}</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            className={`mobile-filter-pill ${priceFilter !== 'ALL' ? 'active' : ''}`}
            onClick={() => setActiveDialog('price')}
          >
            <span>{currentPriceLabel}</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            className={`mobile-filter-pill ${otherFilters.length > 0 ? 'active' : ''}`}
            onClick={() => setActiveDialog('other')}
          >
            <span>{currentOtherLabel}</span>
            <ChevronDown size={14} />
          </button>

          <button
            type="button"
            className={`mobile-filter-pill ${sortBy !== 'default' ? 'active' : ''}`}
            onClick={() => setActiveDialog('sort')}
          >
            <span>{currentSortLabel}</span>
            <ChevronDown size={14} />
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="mobile-filter-pill"
              style={{
                background: '#fee2e2',
                borderColor: '#fecaca',
                color: '#b91c1c',
              }}
              onClick={handleClearFilters}
            >
              <RotateCcw size={13} />
              <span>Xóa lọc</span>
            </button>
          )}
        </section>

        {/* 5-Column Product Grid */}
        {shownProducts.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            Không có sản phẩm phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <section className="product-grid">
            {shownProducts.map((p) => (
              <ProductCard key={p.ma_san_pham} product={p} />
            ))}
          </section>
        )}
      </div>

      {remaining > 0 && (
        <div
          ref={loadMoreRef}
          style={{
            textAlign: 'center',
            padding: '12px 0',
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
          }}
        >
          Đang tải thêm sản phẩm...
        </div>
      )}

      {/* Individual Mobile Filter Dialogs */}
      <FilterDialog
        open={activeDialog === 'category'}
        title="Chọn danh mục sản phẩm"
        options={categoryOptions}
        selectedValue={catFilter}
        onSelect={(val) => {
          setCatFilter(val);
          setVisibleCount(10);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'brand'}
        title="Chọn thương hiệu"
        options={brandOptions}
        selectedValue={brandFilter}
        onSelect={(val) => {
          setBrandFilter(val);
          setVisibleCount(10);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'price'}
        title="Chọn khoảng giá"
        options={priceOptions}
        selectedValue={priceFilter}
        onSelect={(val) => {
          setPriceFilter(val);
          setVisibleCount(10);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'other'}
        title="Khác"
        options={otherOptions}
        multiple
        selectedValues={otherFilters}
        onToggle={(val) => toggleOtherFilter(val as OtherFilterKey)}
        onClear={() => {
          setOtherFilters([]);
          setVisibleCount(10);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'sort'}
        title="Sắp xếp sản phẩm"
        options={sortOptions}
        selectedValue={sortBy}
        onSelect={(val) => setSortBy(val as 'default' | 'price_asc' | 'price_desc' | 'discount')}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
};
