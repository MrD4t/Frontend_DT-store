import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { FilterDialog } from '../components/FilterDialog';
import {
  getEffectivePrice,
  getProductBestDiscount,
  productBelongsToCategory,
} from '../utils/format';

type CatalogDialog = null | 'category' | 'diet' | 'sort';
type SearchDialog = null | 'category' | 'brand' | 'price' | 'other' | 'sort';
type OtherFilterKey = 'sugar_free' | 'promo';

export const ProductListPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { db } = useStore();
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [activeDialog, setActiveDialog] = useState<CatalogDialog>(null);

  const selectedCatId = categoryId ? Number(categoryId) : null;
  const onlySugarFree = searchParams.get('khong_duong') === '1';
  const onlyPromo = searchParams.get('khuyen_mai') === '1';

  const currentCategory = selectedCatId
    ? db.danh_muc.find((c) => c.ma_danh_muc === selectedCatId) ?? null
    : null;

  const filtered = useMemo(() => {
    let list = db.san_pham.filter((p) => p.hien_thi === 1);
    if (selectedCatId && !Number.isNaN(selectedCatId)) {
      list = list.filter((p) => p.ma_danh_muc === selectedCatId);
    }
    if (onlySugarFree) {
      list = list.filter((p) => p.khong_duong === 1);
    }
    if (onlyPromo) {
      list = list.filter((p) => getProductBestDiscount(db, p.ma_san_pham) !== null);
    }
    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, a).finalPrice - getEffectivePrice(db, b).finalPrice
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, b).finalPrice - getEffectivePrice(db, a).finalPrice
      );
    }
    return list;
  }, [db, selectedCatId, onlySugarFree, onlyPromo, sortBy]);

  const toggleParam = (key: string) => {
    const next = new URLSearchParams(searchParams);
    if (next.get(key) === '1') next.delete(key);
    else next.set(key, '1');
    setSearchParams(next);
  };

  const categoryOptions = [
    {
      value: 'ALL',
      label: 'Tất cả danh mục',
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1).length} sản phẩm`,
    },
    ...db.danh_muc.map((c) => ({
      value: String(c.ma_danh_muc),
      label: c.ten_danh_muc,
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1 && p.ma_danh_muc === c.ma_danh_muc).length} sản phẩm`,
    })),
  ];

  const dietValue = onlySugarFree ? 'sugar_free' : onlyPromo ? 'promo' : 'ALL';
  const dietOptions = [
    { value: 'ALL', label: 'Tất cả sản phẩm' },
    { value: 'sugar_free', label: 'Không đường' },
    { value: 'promo', label: 'Đang khuyến mãi' },
  ];

  const sortOptions = [
    { value: 'default', label: 'Mặc định' },
    { value: 'price_asc', label: 'Giá tăng dần' },
    { value: 'price_desc', label: 'Giá giảm dần' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
              {currentCategory ? currentCategory.ten_danh_muc : 'Tất cả sản phẩm'} ({filtered.length})
            </h1>
            {currentCategory?.mo_ta && (
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {currentCategory.mo_ta}
              </p>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="desktop-filter-inline" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${onlySugarFree ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => toggleParam('khong_duong')}
            >
              Không đường
            </button>
            <button
              type="button"
              className={`btn btn-sm ${onlyPromo ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => toggleParam('khuyen_mai')}
            >
              Đang khuyến mãi
            </button>
            <select
              className="dt-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  Sắp xếp: {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Filter Pills */}
      <section className="mobile-filter-pills" aria-label="Bộ lọc danh mục di động">
        <button
          type="button"
          className={`mobile-filter-pill ${selectedCatId ? 'active' : ''}`}
          onClick={() => setActiveDialog('category')}
        >
          <span>{currentCategory ? currentCategory.ten_danh_muc : 'Danh mục'}</span>
          <ChevronDown size={14} />
        </button>

        <button
          type="button"
          className={`mobile-filter-pill ${dietValue !== 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveDialog('diet')}
        >
          <span>
            {dietValue === 'sugar_free' ? 'Không đường' : dietValue === 'promo' ? 'Khuyến mãi' : 'Nhu cầu'}
          </span>
          <ChevronDown size={14} />
        </button>

        <button
          type="button"
          className={`mobile-filter-pill ${sortBy !== 'default' ? 'active' : ''}`}
          onClick={() => setActiveDialog('sort')}
        >
          <span>{sortOptions.find((o) => o.value === sortBy)?.label ?? 'Sắp xếp'}</span>
          <ChevronDown size={14} />
        </button>
      </section>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
          </p>
          <Link to="/san-pham" className="btn btn-primary">
            Xem tất cả sản phẩm
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard key={p.ma_san_pham} product={p} />
          ))}
        </div>
      )}

      <FilterDialog
        open={activeDialog === 'category'}
        title="Chọn danh mục"
        options={categoryOptions}
        selectedValue={selectedCatId ? String(selectedCatId) : 'ALL'}
        onSelect={(val) => {
          navigate(val === 'ALL' ? '/san-pham' : `/san-pham/${val}`);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'diet'}
        title="Chọn nhu cầu"
        options={dietOptions}
        selectedValue={dietValue}
        onSelect={(val) => {
          const next = new URLSearchParams(searchParams);
          next.delete('khong_duong');
          next.delete('khuyen_mai');
          if (val === 'sugar_free') next.set('khong_duong', '1');
          if (val === 'promo') next.set('khuyen_mai', '1');
          setSearchParams(next);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'sort'}
        title="Sắp xếp sản phẩm"
        options={sortOptions}
        selectedValue={sortBy}
        onSelect={(val) => setSortBy(val as 'default' | 'price_asc' | 'price_desc')}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { db } = useStore();
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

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
  const [activeDialog, setActiveDialog] = useState<SearchDialog>(null);

  const updateFilterParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL' || value === 'default') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const setCatFilter = (val: string) => updateFilterParam('danh_muc', val);
  const setBrandFilter = (val: string) => updateFilterParam('thuong_hieu', val);
  const setPriceFilter = (val: string) => updateFilterParam('gia', val);
  const setSortBy = (val: 'default' | 'price_asc' | 'price_desc' | 'discount') =>
    updateFilterParam('sap_xep', val);

  const setOtherFilters = (nextList: OtherFilterKey[]) => {
    const next = new URLSearchParams(searchParams);
    if (nextList.includes('sugar_free')) next.set('khong_duong', '1');
    else next.delete('khong_duong');
    if (nextList.includes('promo')) next.set('khuyen_mai', '1');
    else next.delete('khuyen_mai');
    setSearchParams(next, { replace: true });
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
    const next = new URLSearchParams();
    const rawQ = searchParams.get('q');
    if (rawQ) next.set('q', rawQ);
    setSearchParams(next, { replace: true });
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

  const baseResults = useMemo(() => {
    const visible = db.san_pham.filter((p) => p.hien_thi === 1);
    if (!q) return visible;
    return visible.filter((p) =>
      [p.sku, p.ten_san_pham, p.thuong_hieu ?? '', p.mo_ta ?? '', p.quy_cach ?? '', p.thanh_phan ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [db.san_pham, q]);

  const results = useMemo(() => {
    let list = baseResults;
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
  }, [db, baseResults, catFilter, brandFilter, priceFilter, otherFilters, sortBy]);

  useEffect(() => {
    setVisibleCount(10);
  }, [searchParams]);

  const shownResults = results.slice(0, visibleCount);
  const remaining = results.length - shownResults.length;

  useEffect(() => {
    if (remaining <= 0) return;
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + 10, results.length));
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [remaining, results.length]);

  const categoryOptions = useMemo(
    () => [
      {
        value: 'ALL',
        label: 'Tất cả danh mục',
        sublabel: `${baseResults.length} sản phẩm`,
      },
      ...db.danh_muc.map((c) => ({
        value: String(c.ma_danh_muc),
        label: c.ten_danh_muc,
        sublabel: `${baseResults.filter((p) => productBelongsToCategory(db, p, c.ma_danh_muc)).length} sản phẩm`,
      })),
    ],
    [db, baseResults]
  );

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '18px 20px' }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
          {q ? `Kết quả tìm kiếm cho "${searchParams.get('q')}"` : 'Tìm kiếm sản phẩm'} ({results.length})
        </h1>
      </div>

      {/* Desktop Filter Bar */}
      <section className="card desktop-filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: '0.86rem' }}>
            <SlidersHorizontal size={15} /> Bộ lọc:
          </span>

          <select
            className="dt-filter-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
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
            onChange={(e) => setBrandFilter(e.target.value)}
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
            onChange={(e) => setPriceFilter(e.target.value)}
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
                    onClick={() => setOtherFilters([])}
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

      {/* Mobile Filter Pills */}
      <section className="mobile-filter-pills" aria-label="Bộ lọc tìm kiếm di động">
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

      {results.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
          <p style={{ margin: 0 }}>
            {baseResults.length === 0
              ? 'Không có sản phẩm nào khớp với từ khóa của bạn.'
              : 'Không có sản phẩm phù hợp với bộ lọc hiện tại.'}
          </p>
          {baseResults.length > 0 && hasActiveFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 12 }}
              onClick={handleClearFilters}
            >
              <RotateCcw size={13} /> Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="product-grid">
            {shownResults.map((p) => (
              <ProductCard key={p.ma_san_pham} product={p} />
            ))}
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
        </>
      )}

      {/* Individual Mobile Filter Dialogs */}
      <FilterDialog
        open={activeDialog === 'category'}
        title="Chọn danh mục sản phẩm"
        options={categoryOptions}
        selectedValue={catFilter}
        onSelect={(val) => setCatFilter(val)}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'brand'}
        title="Chọn thương hiệu"
        options={brandOptions}
        selectedValue={brandFilter}
        onSelect={(val) => setBrandFilter(val)}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'price'}
        title="Chọn khoảng giá"
        options={priceOptions}
        selectedValue={priceFilter}
        onSelect={(val) => setPriceFilter(val)}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'other'}
        title="Khác"
        options={otherOptions}
        multiple
        selectedValues={otherFilters}
        onToggle={(val) => toggleOtherFilter(val as OtherFilterKey)}
        onClear={() => setOtherFilters([])}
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
