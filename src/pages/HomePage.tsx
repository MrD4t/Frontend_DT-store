import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { BannerCarousel } from '../components/BannerCarousel';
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
  getVisibleBanners,
  productBelongsToCategory,
} from '../utils/format';
import { SanPham } from '../types';

export const HomePage: React.FC = () => {
  const { db } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const productsSectionRef = useRef<HTMLDivElement | null>(null);

  const banners = useMemo(() => getVisibleBanners(db), [db]);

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
    next.delete('scroll');
    if (!value || value === 'ALL' || value === 'default') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
    setVisibleCount(12);
  };

  const toggleBrandFilter = (brand: string) => {
    const nextList = brandFilters.includes(brand)
      ? brandFilters.filter((b) => b !== brand)
      : [...brandFilters, brand];
    updateFilterParam('thuong_hieu', nextList.join(','));
  };

  const toggleOtherFilter = (key: OtherFilterKey) => {
    const next = new URLSearchParams(searchParams);
    next.delete('scroll');
    const paramKey = key === 'sugar_free' ? 'khong_duong' : 'khuyen_mai';
    if (next.get(paramKey) === '1') {
      next.delete(paramKey);
    } else {
      next.set(paramKey, '1');
    }
    setSearchParams(next, { replace: true });
    setVisibleCount(12);
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setVisibleCount(12);
  };

  const scrollToFilterBar = () => {
    requestAnimationFrame(() => {
      const el = productsSectionRef.current;
      if (!el) return;
      const offset = getFilterScrollOffset();
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  };

  useEffect(() => {
    setVisibleCount(12);
  }, [searchParams]);

  useEffect(() => {
    const locState = location.state as {
      scrollToProducts?: unknown;
      scrollToFilter?: unknown;
    } | null;
    const shouldScroll =
      Boolean(locState?.scrollToFilter) ||
      Boolean(locState?.scrollToProducts) ||
      searchParams.get('scroll') === 'san-pham';

    if (shouldScroll) {
      scrollToFilterBar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const filteredEntries = useMemo(() => {
    const [priceMin, priceMax] = parsePriceRange(priceFilter);

    const entries: {
      product: SanPham;
      initialVariantId: number;
      minPrice: number;
      maxPrice: number;
      discountPercent: number;
    }[] = [];

    for (const p of db.san_pham) {
      if (p.hien_thi !== 1) continue;
      if (catFilter !== 'ALL' && !productBelongsToCategory(db, p, Number(catFilter))) continue;
      if (brandFilters.length > 0 && (!p.thuong_hieu || !brandFilters.includes(p.thuong_hieu))) {
        continue;
      }
      if (otherFilters.includes('sugar_free') && p.khong_duong !== 1) continue;
      const promo = getProductBestDiscount(db, p.ma_san_pham);
      if (otherFilters.includes('promo') && !promo) continue;

      const variants = getProductVariants(db, p.ma_san_pham, true);
      if (variants.length === 0) continue;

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

      let initialVariantId = matchingVariants[0].variant.ma_quy_cach;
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
  }, [db, catFilter, brandFilters, priceFilter, otherFilters, sortBy]);

  const shownEntries = filteredEntries.slice(0, visibleCount);
  const remaining = filteredEntries.length - shownEntries.length;

  useEffect(() => {
    if (remaining <= 0) return;
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((c) => Math.min(c + 12, filteredEntries.length));
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [remaining, filteredEntries.length]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Responsive Image-Only 3:1 Banner Carousel */}
      <BannerCarousel banners={banners} />

      {/* Anchor target for smooth scroll to products */}
      <div
        id="san-pham"
        ref={productsSectionRef}
        style={{ scrollMarginTop: 84, display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        {/* Unified Responsive Filter & Sort Bar (Desktop & Mobile) */}
        <ProductFilterBar
          catFilter={catFilter}
          brandFilters={brandFilters}
          priceFilter={priceFilter}
          otherFilters={otherFilters}
          sortBy={sortBy}
          resultCount={filteredEntries.length}
          onChangeCat={(val) => updateFilterParam('danh_muc', val)}
          onToggleBrand={toggleBrandFilter}
          onChangePrice={(val) => updateFilterParam('gia', val)}
          onToggleOther={toggleOtherFilter}
          onChangeSort={(val) => updateFilterParam('sap_xep', val)}
          onClearAll={handleClearFilters}
        />

        {/* Product Grid */}
        {shownEntries.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            Không có sản phẩm phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <section className="product-grid">
            {shownEntries.map(({ product, initialVariantId }) => (
              <ProductCard
                key={product.ma_san_pham}
                product={product}
                initialVariantId={initialVariantId}
              />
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
    </div>
  );
};
