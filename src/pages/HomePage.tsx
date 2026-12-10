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
import {
  getEffectivePrice,
  getProductBestDiscount,
  getVisibleBanners,
  productBelongsToCategory,
} from '../utils/format';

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

  const [visibleCount, setVisibleCount] = useState(10);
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
    setVisibleCount(10);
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
    setVisibleCount(10);
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
    setVisibleCount(10);
  };

  const scrollToFilterBar = () => {
    requestAnimationFrame(() => {
      const el = productsSectionRef.current;
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 80);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  };

  useEffect(() => {
    setVisibleCount(10);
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

  const filteredProducts = useMemo(() => {
    let list = db.san_pham.filter((p) => p.hien_thi === 1);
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
  }, [db, catFilter, brandFilters, priceFilter, otherFilters, sortBy]);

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Responsive Image-Only 3:1 Banner Carousel */}
      <BannerCarousel banners={banners} />

      {/* Anchor target for smooth scroll to products */}
      <div
        id="san-pham"
        ref={productsSectionRef}
        style={{ scrollMarginTop: 80, display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        {/* Unified Responsive Filter & Sort Bar (Desktop & Mobile) */}
        <ProductFilterBar
          catFilter={catFilter}
          brandFilters={brandFilters}
          priceFilter={priceFilter}
          otherFilters={otherFilters}
          sortBy={sortBy}
          resultCount={filteredProducts.length}
          onChangeCat={(val) => updateFilterParam('danh_muc', val)}
          onToggleBrand={toggleBrandFilter}
          onChangePrice={(val) => updateFilterParam('gia', val)}
          onToggleOther={toggleOtherFilter}
          onChangeSort={(val) => updateFilterParam('sap_xep', val)}
          onClearAll={handleClearFilters}
        />

        {/* Product Grid */}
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
    </div>
  );
};
