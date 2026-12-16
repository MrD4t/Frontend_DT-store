import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Award, Factory, PackageSearch, RotateCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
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
  formatVND,
  getEffectiveVariantPrice,
  getFilterScrollOffset,
  getProductBestDiscount,
  getProductVariants,
  getVisibleBanners,
  productBelongsToCategory,
} from '../utils/format';
import { QuyCach, SanPham } from '../types';

export const HomePage: React.FC = () => {
  const { db, settings } = useStore();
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

  const hasActiveFilters =
    catFilter !== 'ALL' ||
    brandFilters.length > 0 ||
    priceFilter !== 'ALL' ||
    otherFilters.length > 0 ||
    sortBy !== 'default';

  const currentCategory = useMemo(
    () =>
      catFilter === 'ALL'
        ? null
        : db.danh_muc.find((c) => String(c.ma_danh_muc) === catFilter) ?? null,
    [db.danh_muc, catFilter]
  );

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
      variant: QuyCach;
      finalPrice: number;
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
      for (const v of variants) {
        const finalPrice = getEffectiveVariantPrice(db, v.ma_quy_cach, v.gia_ban).finalPrice;
        if (!matchesPriceRange(finalPrice, priceMin, priceMax)) continue;
        entries.push({
          product: p,
          variant: v,
          finalPrice,
          discountPercent: promo?.phan_tram_giam ?? 0,
        });
      }
    }

    if (sortBy === 'price_asc') {
      entries.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sortBy === 'price_desc') {
      entries.sort((a, b) => b.finalPrice - a.finalPrice);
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
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Responsive Image-Only 3:1 Banner Carousel */}
      <BannerCarousel banners={banners} />

      {/* Corporate Trust & Capability Strip */}
      {/* <section
        aria-label="Cam kết thương hiệu DTGROUP"
        className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3.5"
      >
        <div className="flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <ShieldCheck size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-stone-900 leading-snug">
              100% Chính hãng
            </div>
            <p className="mt-0.5 text-xs text-stone-500 leading-relaxed">
              Đặc sản Khánh Hòa tuyển chọn từ DTGROUP
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
            <Award size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-stone-900 leading-snug">
              ISO 22000 &amp; HACCP
            </div>
            <p className="mt-0.5 text-xs text-stone-500 leading-relaxed">
              Quy trình tiệt trùng khép kín đạt chuẩn FDA
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Truck size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-stone-900 leading-snug">
              Miễn phí vận chuyển
            </div>
            <p className="mt-0.5 text-xs text-stone-500 leading-relaxed">
              Giao nhanh toàn quốc đơn từ {formatVND(settings.freeShippingThreshold)}
            </p>
          </div>
        </div>

        <Link
          to="/gioi-thieu/nha-may-yen-sao"
          className="group flex items-start gap-3 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-xs transition-all hover:border-brand-300 hover:bg-brand-50/40"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700 transition-colors group-hover:bg-brand-600 group-hover:text-white">
            <Factory size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-stone-900 group-hover:text-brand-700 leading-snug">
              Nhà máy Yến sào DT →
            </div>
            <p className="mt-0.5 text-xs text-stone-500 leading-relaxed">
              Khám phá dây chuyền sản xuất tại Nha Trang
            </p>
          </div>
        </Link>
      </section> */}

      {/* Anchor target for smooth scroll to products */}
      <div
        id="san-pham"
        ref={productsSectionRef}
        className="scroll-mt-24 flex flex-col gap-3.5"
      >
        {/* Section Heading */}
        {/* <div className="flex flex-wrap items-end justify-between gap-2 px-0.5 pt-1">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-600">
              <Sparkles size={13} />
              <span>Cửa hàng trực tuyến DT Food</span>
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold tracking-tight text-stone-900">
              {currentCategory ? currentCategory.ten_danh_muc : 'Sản phẩm chính hãng'}
            </h2>
          </div>

          <span className="inline-flex items-center rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-600">
            Hiển thị <strong className="mx-1 text-stone-900">{filteredEntries.length}</strong> sản phẩm
          </span>
        </div> */}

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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/90 bg-white px-6 py-14 text-center shadow-xs">
            <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
              <PackageSearch size={24} />
            </span>
            <h3 className="text-base font-bold text-stone-900">
              Không tìm thấy sản phẩm phù hợp
            </h3>
            <p className="mt-1 max-w-md text-sm text-stone-500">
              Chưa có sản phẩm nào khớp với tiêu chí lọc hiện tại. Bạn hãy thử điều chỉnh hoặc đặt lại bộ lọc.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 transition-colors hover:border-brand-500 hover:text-brand-700"
              >
                <RotateCcw size={14} />
                <span>Đặt lại tất cả bộ lọc</span>
              </button>
            )}
          </div>
        ) : (
          <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {shownEntries.map(({ product, variant }) => (
              <ProductCard
                key={variant.ma_quy_cach}
                product={product}
                initialVariantId={variant.ma_quy_cach}
              />
            ))}
          </section>
        )}
      </div>

      {remaining > 0 && (
        <div
          ref={loadMoreRef}
          className="py-3 text-center text-xs font-medium text-stone-500"
        >
          Đang tải thêm sản phẩm...
        </div>
      )}
    </div>
  );
};
