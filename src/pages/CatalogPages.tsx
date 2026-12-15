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
  getEffectiveVariantPrice,
  getFilterScrollOffset,
  getProductBestDiscount,
  getProductVariants,
  productBelongsToCategory,
} from '../utils/format';
import { SanPham } from '../types';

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

  const [visibleCount, setVisibleCount] = useState(12);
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
    const visible = db.san_pham.filter(
      (p) => p.hien_thi === 1 && getProductVariants(db, p.ma_san_pham, true).length > 0
    );
    if (!q) return visible;
    return visible.filter((p) => {
      const variants = getProductVariants(db, p.ma_san_pham, true);
      const variantText = variants.map((v) => `${v.sku} ${v.ten_quy_cach}`).join(' ');
      return [
        p.ten_san_pham,
        p.slug,
        p.thuong_hieu ?? '',
        p.mo_ta ?? '',
        p.thanh_phan ?? '',
        p.cach_dung ?? '',
        variantText,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [db, q]);

  const results = useMemo(() => {
    const [priceMin, priceMax] = parsePriceRange(priceFilter);

    const entries: {
      product: SanPham;
      initialVariantId: number;
      minPrice: number;
      maxPrice: number;
      discountPercent: number;
    }[] = [];

    for (const p of baseResults) {
      if (catFilter !== 'ALL' && !productBelongsToCategory(db, p, Number(catFilter))) continue;
      if (brandFilters.length > 0 && (!p.thuong_hieu || !brandFilters.includes(p.thuong_hieu))) {
        continue;
      }
      if (otherFilters.includes('sugar_free') && p.khong_duong !== 1) continue;
      const promo = getProductBestDiscount(db, p.ma_san_pham);
      if (otherFilters.includes('promo') && !promo) continue;

      const variants = getProductVariants(db, p.ma_san_pham, true);
      const matchingVariants = variants
        .map((v) => ({
          variant: v,
          finalPrice: getEffectiveVariantPrice(db, p.ma_san_pham, v.gia_ban).finalPrice,
        }))
        .filter((item) => matchesPriceRange(item.finalPrice, priceMin, priceMax));

      if (matchingVariants.length === 0) continue;

      const sortedByPrice = [...matchingVariants].sort((a, b) => a.finalPrice - b.finalPrice);
      const minPrice = sortedByPrice[0].finalPrice;
      const maxPrice = sortedByPrice[sortedByPrice.length - 1].finalPrice;

      // Prefer a variant whose SKU/name matches query if user searched for a specific packaging
      const queryMatchedVariant = q
        ? matchingVariants.find((item) =>
            `${item.variant.sku} ${item.variant.ten_quy_cach}`.toLowerCase().includes(q)
          )
        : undefined;

      let initialVariantId = (queryMatchedVariant ?? matchingVariants[0]).variant.ma_quy_cach;
      if (sortBy === 'price_asc') {
        initialVariantId = sortedByPrice[0].variant.ma_quy_cach;
      } else if (sortBy === 'price_desc') {
        initialVariantId = sortedByPrice[sortedByPrice.length - 1].variant.ma_quy_cach;
      }

      entries.push({
        product: p,
        initialVariantId,
        minPrice,
        maxPrice,
        discountPercent: promo?.phan_tram_giam ?? 0,
      });
    }

    if (sortBy === 'price_asc') {
      entries.sort((a, b) => a.minPrice - b.minPrice);
    } else if (sortBy === 'price_desc') {
      entries.sort((a, b) => b.maxPrice - a.maxPrice);
    } else if (sortBy === 'discount') {
      entries.sort((a, b) => b.discountPercent - a.discountPercent);
    }

    return entries;
  }, [db, baseResults, q, catFilter, brandFilters, priceFilter, otherFilters, sortBy]);

  useEffect(() => {
    setVisibleCount(12);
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
          setVisibleCount((c) => Math.min(c + 12, results.length));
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
              <RotateCcw size={13} /> Hủy bộ lọc
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="product-grid">
            {shownResults.map(({ product, initialVariantId }) => (
              <ProductCard
                key={product.ma_san_pham}
                product={product}
                initialVariantId={initialVariantId}
              />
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
