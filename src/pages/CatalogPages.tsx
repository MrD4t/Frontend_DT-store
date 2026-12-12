import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  ProductFilterBar,
  type OtherFilterKey,
  type SortOptionValue,
} from '../components/ProductFilterBar';
import { matchesPriceRange, parsePriceRange } from '../components/PriceRangeSlider';
import {
  getEffectivePrice,
  getFilterScrollOffset,
  getProductBestDiscount,
  productBelongsToCategory,
} from '../utils/format';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { db } = useStore();
  const filterBarRef = useRef<HTMLDivElement | null>(null);
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const catFilter = searchParams.get('danh_muc') || 'ALL';
  const brandFilters = useMemo(() => {
    const raw = searchParams.get('thuong_hieu');
    return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  }, [searchParams]);
  const priceFilter = searchParams.get('gia') || 'ALL';
  const otherFilters = useMemo<OtherFilterKey[]>(() => {
    const list: OtherFilterKey[] = [];
    if (searchParams.get('khong_duong') === '1') list.push('sugar_free');
    if (searchParams.get('khuyen_mai') === '1') list.push('promo');
    return list;
  }, [searchParams]);
  const rawSort = searchParams.get('sap_xep');
  const sortBy: SortOptionValue =
    rawSort === 'price_asc' || rawSort === 'price_desc' || rawSort === 'discount'
      ? rawSort
      : 'default';

  const [visibleCount, setVisibleCount] = useState(10);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const updateFilterParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL' || value === 'default') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const toggleBrandFilter = (brand: string) => {
    const nextList = brandFilters.includes(brand)
      ? brandFilters.filter((b) => b !== brand)
      : [...brandFilters, brand];
    updateFilterParam('thuong_hieu', nextList.join(','));
  };

  const toggleOtherFilter = (key: OtherFilterKey) => {
    const next = new URLSearchParams(searchParams);
    const paramKey = key === 'sugar_free' ? 'khong_duong' : 'khuyen_mai';
    if (next.get(paramKey) === '1') {
      next.delete(paramKey);
    } else {
      next.set(paramKey, '1');
    }
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilters =
    catFilter !== 'ALL' ||
    brandFilters.length > 0 ||
    priceFilter !== 'ALL' ||
    otherFilters.length > 0 ||
    sortBy !== 'default';

  const handleClearFilters = () => {
    const next = new URLSearchParams();
    const rawQ = searchParams.get('q');
    if (rawQ) next.set('q', rawQ);
    setSearchParams(next, { replace: true });
  };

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
    if (brandFilters.length > 0) {
      list = list.filter((p) => p.thuong_hieu != null && brandFilters.includes(p.thuong_hieu));
    }
    if (otherFilters.includes('sugar_free')) {
      list = list.filter((p) => p.khong_duong === 1);
    }
    if (otherFilters.includes('promo')) {
      list = list.filter((p) => getProductBestDiscount(db, p.ma_san_pham) !== null);
    }
    const [priceMin, priceMax] = parsePriceRange(priceFilter);
    list = list.filter((p) => matchesPriceRange(getEffectivePrice(db, p).finalPrice, priceMin, priceMax));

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
  }, [db, baseResults, catFilter, brandFilters, priceFilter, otherFilters, sortBy]);

  useEffect(() => {
    setVisibleCount(10);
  }, [searchParams]);

  useEffect(() => {
    const locState = location.state as { scrollToFilter?: unknown } | null;
    if (!locState?.scrollToFilter) return;
    requestAnimationFrame(() => {
      const el = filterBarRef.current;
      if (!el) return;
      const offset = getFilterScrollOffset();
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }, [location.state]);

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '18px 20px' }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
          {q ? `Kết quả tìm kiếm cho "${searchParams.get('q')}"` : 'Tìm kiếm sản phẩm'} ({results.length})
        </h1>
      </div>

      {/* Unified Responsive Filter & Sort Bar (Desktop & Mobile) */}
      <div ref={filterBarRef} style={{ scrollMarginTop: 84 }}>
        <ProductFilterBar
          catFilter={catFilter}
          brandFilters={brandFilters}
          priceFilter={priceFilter}
          otherFilters={otherFilters}
          sortBy={sortBy}
          resultCount={results.length}
          onChangeCat={(val) => updateFilterParam('danh_muc', val)}
          onToggleBrand={toggleBrandFilter}
          onChangePrice={(val) => updateFilterParam('gia', val)}
          onToggleOther={toggleOtherFilter}
          onChangeSort={(val) => updateFilterParam('sap_xep', val)}
          onClearAll={handleClearFilters}
        />
      </div>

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
              <RotateCcw size={13} /> 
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
    </div>
  );
};
