import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
  Award,
  Banknote,
  Check,
  ChevronDown,
  LayoutGrid,
  Leaf,
  Percent,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getProductVariants, productBelongsToCategory } from '../utils/format';
import {
  PRICE_PRESETS,
  PriceRangeSlider,
  formatPriceRangeLabel,
  isPriceRangeActive,
  parsePriceRange,
  serializePriceRange,
} from './PriceRangeSlider';

export type OtherFilterKey = 'sugar_free' | 'promo';
export type SortOptionValue = 'default' | 'price_asc' | 'price_desc' | 'discount';
type DesktopDropdownKey = null | 'category' | 'brand' | 'price' | 'sort';

interface ProductFilterBarProps {
  catFilter: string;
  brandFilters: string[];
  priceFilter: string;
  otherFilters: OtherFilterKey[];
  sortBy: SortOptionValue;
  resultCount: number;
  onChangeCat: (val: string) => void;
  onToggleBrand: (brand: string) => void;
  onChangePrice: (val: string) => void;
  onToggleOther: (key: OtherFilterKey) => void;
  onChangeSort: (val: SortOptionValue) => void;
  onClearAll: () => void;
}

const OTHER_OPTIONS: {
  value: OtherFilterKey;
  label: string;
  desc: string;
  icon: 'leaf' | 'percent';
}[] = [
  {
    value: 'sugar_free',
    label: 'Không đường',
    desc: 'Đường ăn kiêng / nguyên chất',
    icon: 'leaf',
  },
  {
    value: 'promo',
    label: 'Khuyến mãi',
    desc: 'Sản phẩm đang giảm giá',
    icon: 'percent',
  },
];

const DESKTOP_SORT_OPTIONS: { value: SortOptionValue; label: string }[] = [
  { value: 'default', label: 'Mặc định (Đề xuất)' },
  { value: 'price_asc', label: 'Giá thấp đến cao' },
  { value: 'price_desc', label: 'Giá cao đến thấp' },
];

const MOBILE_SORT_OPTIONS: { value: SortOptionValue; label: string }[] = [
  { value: 'default', label: 'Mặc định' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'price_asc', label: 'Giá tăng dần' },
];

const SHEET_CLOSE_THRESHOLD_PX = 90;

export const ProductFilterBar: React.FC<ProductFilterBarProps> = ({
  catFilter,
  brandFilters,
  priceFilter,
  otherFilters,
  sortBy,
  resultCount,
  onChangeCat,
  onToggleBrand,
  onChangePrice,
  onToggleOther,
  onChangeSort,
  onClearAll,
}) => {
  const { db } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DesktopDropdownKey>(null);
  const desktopBarRef = useRef<HTMLDivElement | null>(null);

  // Mobile sheet pull-down-to-close state
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);
  const sheetBodyRef = useRef<HTMLDivElement | null>(null);
  const sheetDragStartRef = useRef<{ id: number; y: number; time: number } | null>(null);

  // Count visible variants per category & brand for executive filter badges
  const { totalVariantCount, categoryCounts, brandStats } = useMemo(() => {
    const visibleProducts = db.san_pham.filter((p) => p.hien_thi === 1);
    const entries = visibleProducts.flatMap((p) =>
      getProductVariants(db, p.ma_san_pham, true).map((v) => ({ product: p, variant: v }))
    );

    const catMap: Record<number, number> = {};
    for (const c of db.danh_muc) {
      catMap[c.ma_danh_muc] = entries.filter(({ product }) =>
        productBelongsToCategory(db, product, c.ma_danh_muc)
      ).length;
    }

    const brandCountMap = new Map<string, number>();
    for (const { product } of entries) {
      if (!product.thuong_hieu) continue;
      brandCountMap.set(product.thuong_hieu, (brandCountMap.get(product.thuong_hieu) ?? 0) + 1);
    }

    const brandsList = Array.from(brandCountMap.entries()).map(([name, count]) => ({
      name,
      count,
    }));

    return {
      totalVariantCount: entries.length,
      categoryCounts: catMap,
      brandStats: brandsList,
    };
  }, [db]);

  // Close desktop dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!openDropdown) return;
    const handleOutside = (e: MouseEvent) => {
      if (desktopBarRef.current && !desktopBarRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openDropdown]);

  // Lock body scroll and close on Escape when mobile filter menu is open
  useEffect(() => {
    if (!menuOpen) return;
    setSheetDragY(0);
    setIsSheetDragging(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleSheetPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    fromHandleArea: boolean
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!fromHandleArea && sheetBodyRef.current && sheetBodyRef.current.scrollTop > 0) {
      return;
    }
    sheetDragStartRef.current = { id: e.pointerId, y: e.clientY, time: Date.now() };
  };

  const handleSheetPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dy = e.clientY - start.y;
    if (dy > 6) {
      if (!isSheetDragging) setIsSheetDragging(true);
      setSheetDragY(dy);
    } else if (dy <= 0 && isSheetDragging) {
      setSheetDragY(0);
    }
  };

  const handleSheetPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = sheetDragStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    sheetDragStartRef.current = null;

    const dy = e.clientY - start.y;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = dy / elapsed;

    setIsSheetDragging(false);
    if (dy >= SHEET_CLOSE_THRESHOLD_PX || (dy > 40 && velocity > 0.45)) {
      setSheetDragY(0);
      setMenuOpen(false);
    } else {
      setSheetDragY(0);
    }
  };

  // 3-state sort cycle (Mobile): default -> price_desc -> price_asc -> default
  const handleCycleSort = () => {
    if (sortBy === 'price_desc') {
      onChangeSort('price_asc');
    } else if (sortBy === 'price_asc') {
      onChangeSort('default');
    } else {
      onChangeSort('price_desc');
    }
  };

  // Build active filter chips with typed prefix
  const activeChips: { key: string; prefix: string; label: string; onRemove: () => void }[] = [];

  const currentCatName =
    catFilter === 'ALL'
      ? null
      : db.danh_muc.find((c) => String(c.ma_danh_muc) === catFilter)?.ten_danh_muc ?? 'Danh mục';

  if (currentCatName) {
    activeChips.push({
      key: `cat-${catFilter}`,
      prefix: 'Danh mục',
      label: currentCatName,
      onRemove: () => onChangeCat('ALL'),
    });
  }

  for (const b of brandFilters) {
    activeChips.push({
      key: `brand-${b}`,
      prefix: 'Hãng',
      label: b,
      onRemove: () => onToggleBrand(b),
    });
  }

  const [priceMin, priceMax] = useMemo(() => parsePriceRange(priceFilter), [priceFilter]);
  const priceActive = isPriceRangeActive(priceMin, priceMax);
  const normalizedPriceValue = priceActive ? serializePriceRange(priceMin, priceMax) : 'ALL';
  const matchedPricePreset = PRICE_PRESETS.find((opt) => opt.value === normalizedPriceValue);
  const currentPriceLabel = priceActive
    ? matchedPricePreset?.label ?? formatPriceRangeLabel(priceMin, priceMax)
    : null;

  if (currentPriceLabel) {
    activeChips.push({
      key: `price-${priceMin}-${priceMax}`,
      prefix: 'Giá',
      label: currentPriceLabel,
      onRemove: () => onChangePrice('ALL'),
    });
  }

  for (const key of otherFilters) {
    const label = OTHER_OPTIONS.find((o) => o.value === key)?.label ?? key;
    activeChips.push({
      key: `other-${key}`,
      prefix: 'Tiêu chí',
      label,
      onRemove: () => onToggleOther(key),
    });
  }

  const activeFilterCount = activeChips.length;
  const isSorted = sortBy !== 'default';
  const hasAnyActive = activeFilterCount > 0 || isSorted;

  const sortLabel =
    sortBy === 'price_asc'
      ? 'Giá tăng dần'
      : sortBy === 'price_desc'
      ? 'Giá giảm dần'
      : sortBy === 'discount'
      ? 'Giảm giá nhiều'
      : 'Mặc định';

  const mobileSortLabel = sortBy === 'default' ? 'Sắp xếp' : sortLabel;

  const SortIcon =
    sortBy === 'price_asc'
      ? ArrowUpNarrowWide
      : sortBy === 'price_desc'
      ? ArrowDownWideNarrow
      : ArrowUpDown;

  const toggleDesktopDropdown = (key: Exclude<DesktopDropdownKey, null>) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <>
      <section
        className="rounded-2xl border border-stone-200/90 bg-white shadow-xs"
        aria-label="Thanh lọc và sắp xếp sản phẩm"
      >
        {/* ================= DESKTOP EXECUTIVE FILTER BAR (lg+) ================= */}
        <div className="hidden lg:block" ref={desktopBarRef}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            {/* Left Group: Dropdown Selectors + Quick Tag Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-500">
                <SlidersHorizontal size={14} className="text-brand-600" />
                <span>Bộ lọc</span>
              </span>

              {/* 1. Danh mục Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDesktopDropdown('category')}
                  aria-expanded={openDropdown === 'category'}
                  aria-haspopup="listbox"
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all ${
                    catFilter !== 'ALL'
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : openDropdown === 'category'
                      ? 'border-brand-600 bg-white text-brand-700 ring-2 ring-brand-500/15'
                      : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <LayoutGrid size={13.5} className={catFilter !== 'ALL' ? 'text-brand-600' : 'text-stone-400'} />
                  <span>{currentCatName ?? 'Danh mục'}</span>
                  <ChevronDown
                    size={13.5}
                    className={`transition-transform duration-150 ${
                      openDropdown === 'category' ? 'rotate-180 text-brand-600' : 'text-stone-400'
                    }`}
                  />
                </button>

                {openDropdown === 'category' && (
                  <div
                    role="listbox"
                    aria-label="Chọn danh mục"
                    className="absolute left-0 top-[calc(100%+8px)] z-40 w-60 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl"
                  >
                    <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Nhóm sản phẩm
                    </div>
                    <button
                      type="button"
                      role="option"
                      aria-selected={catFilter === 'ALL'}
                      onClick={() => {
                        onChangeCat('ALL');
                        setOpenDropdown(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        catFilter === 'ALL'
                          ? 'bg-brand-50 font-bold text-brand-700'
                          : 'text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      <span>Tất cả danh mục</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-bold text-stone-500">
                          {totalVariantCount}
                        </span>
                        {catFilter === 'ALL' && <Check size={14} strokeWidth={2.6} className="text-brand-600" />}
                      </span>
                    </button>

                    {db.danh_muc.map((c) => {
                      const val = String(c.ma_danh_muc);
                      const selected = catFilter === val;
                      return (
                        <button
                          key={c.ma_danh_muc}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChangeCat(selected ? 'ALL' : val);
                            setOpenDropdown(null);
                          }}
                          className={`mt-0.5 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            selected
                              ? 'bg-brand-50 font-bold text-brand-700'
                              : 'text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <span>{c.ten_danh_muc}</span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-bold text-stone-500">
                              {categoryCounts[c.ma_danh_muc] ?? 0}
                            </span>
                            {selected && <Check size={14} strokeWidth={2.6} className="text-brand-600" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Thương hiệu Multi-Select Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDesktopDropdown('brand')}
                  aria-expanded={openDropdown === 'brand'}
                  aria-haspopup="menu"
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all ${
                    brandFilters.length > 0
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : openDropdown === 'brand'
                      ? 'border-brand-600 bg-white text-brand-700 ring-2 ring-brand-500/15'
                      : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <Award size={13.5} className={brandFilters.length > 0 ? 'text-brand-600' : 'text-stone-400'} />
                  <span>
                    {brandFilters.length === 0
                      ? 'Thương hiệu'
                      : brandFilters.length === 1
                      ? brandFilters[0]
                      : `Thương hiệu (${brandFilters.length})`}
                  </span>
                  <ChevronDown
                    size={13.5}
                    className={`transition-transform duration-150 ${
                      openDropdown === 'brand' ? 'rotate-180 text-brand-600' : 'text-stone-400'
                    }`}
                  />
                </button>

                {openDropdown === 'brand' && (
                  <div
                    role="menu"
                    aria-label="Chọn thương hiệu"
                    className="absolute left-0 top-[calc(100%+8px)] z-40 w-64 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl"
                  >
                    <div className="flex items-center justify-between px-2.5 py-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                        Chọn nhiều thương hiệu
                      </span>
                      {brandFilters.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            for (const b of brandFilters) onToggleBrand(b);
                          }}
                          className="text-[11px] font-bold text-red-600 hover:underline"
                        >
                          Bỏ chọn
                        </button>
                      )}
                    </div>

                    {brandStats.map(({ name, count }) => {
                      const checked = brandFilters.includes(name);
                      return (
                        <button
                          key={name}
                          type="button"
                          role="menuitemcheckbox"
                          aria-checked={checked}
                          onClick={() => onToggleBrand(name)}
                          className={`mt-0.5 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            checked
                              ? 'bg-brand-50 font-bold text-brand-700'
                              : 'text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                                checked
                                  ? 'border-brand-600 bg-brand-600 text-white'
                                  : 'border-stone-300 bg-white'
                              }`}
                            >
                              {checked && <Check size={11} strokeWidth={3} />}
                            </span>
                            <span>{name}</span>
                          </span>
                          <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-bold text-stone-500">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 3. Khoảng giá Rich Popover (Quick Presets + Interactive Dual-Thumb Slider) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDesktopDropdown('price')}
                  aria-expanded={openDropdown === 'price'}
                  aria-haspopup="dialog"
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all ${
                    priceActive
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : openDropdown === 'price'
                      ? 'border-brand-600 bg-white text-brand-700 ring-2 ring-brand-500/15'
                      : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <Banknote size={14} className={priceActive ? 'text-brand-600' : 'text-stone-400'} />
                  <span>{currentPriceLabel ?? 'Khoảng giá'}</span>
                  <ChevronDown
                    size={13.5}
                    className={`transition-transform duration-150 ${
                      openDropdown === 'price' ? 'rotate-180 text-brand-600' : 'text-stone-400'
                    }`}
                  />
                </button>

                {openDropdown === 'price' && (
                  <div
                    role="dialog"
                    aria-label="Chọn khoảng giá"
                    className="absolute left-0 top-[calc(100%+8px)] z-40 w-80 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl space-y-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                        Chọn nhanh mức giá
                      </span>
                      {priceActive && (
                        <button
                          type="button"
                          onClick={() => onChangePrice('ALL')}
                          className="text-xs font-bold text-red-600 hover:underline"
                        >
                          Đặt lại
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {PRICE_PRESETS.map((opt) => {
                        const selected = priceActive && normalizedPriceValue === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              onChangePrice(selected ? 'ALL' : opt.value);
                            }}
                            className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                              selected
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-brand-400 hover:bg-white'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>

                    <div className="border-t border-stone-100 pt-3">
                      <div className="mb-2 text-[11px] font-bold text-stone-500">
                        Hoặc nhập trực tiếp / kéo thanh trượt:
                      </div>
                      <PriceRangeSlider
                        min={priceMin}
                        max={priceMax}
                        onChange={(nextMin, nextMax) =>
                          onChangePrice(serializePriceRange(nextMin, nextMax) || 'ALL')
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Subtle Divider */}
              <span className="mx-0.5 h-5 w-px bg-stone-200" aria-hidden="true" />

              {/* 4. Quick Toggles: Không đường & Khuyến mãi */}
              {OTHER_OPTIONS.map((o) => {
                const active = otherFilters.includes(o.value);
                const IconComp = o.icon === 'leaf' ? Leaf : Percent;
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={active}
                    title={o.desc}
                    onClick={() => {
                      setOpenDropdown(null);
                      onToggleOther(o.value);
                    }}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-all ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white shadow-2xs'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-brand-400 hover:text-brand-700'
                    }`}
                  >
                    <IconComp
                      size={13}
                      className={active ? 'text-white' : o.icon === 'percent' ? 'text-red-500' : 'text-brand-600'}
                    />
                    <span>{o.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Right Group: Sort Control */}
            <div className="flex items-center gap-2">
              <span className="hidden xl:inline text-xs font-semibold text-stone-400">
                Sắp xếp:
              </span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDesktopDropdown('sort')}
                  aria-expanded={openDropdown === 'sort'}
                  aria-haspopup="listbox"
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all ${
                    isSorted
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : openDropdown === 'sort'
                      ? 'border-brand-600 bg-white text-brand-700 ring-2 ring-brand-500/15'
                      : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-300 hover:bg-white'
                  }`}
                >
                  <SortIcon size={14} className={isSorted ? 'text-brand-600' : 'text-stone-500'} />
                  <span>{sortLabel}</span>
                  <ChevronDown
                    size={13.5}
                    className={`transition-transform duration-150 ${
                      openDropdown === 'sort' ? 'rotate-180 text-brand-600' : 'text-stone-400'
                    }`}
                  />
                </button>

                {openDropdown === 'sort' && (
                  <div
                    role="listbox"
                    aria-label="Sắp xếp sản phẩm"
                    className="absolute right-0 top-[calc(100%+8px)] z-40 w-52 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl"
                  >
                    {DESKTOP_SORT_OPTIONS.map((opt) => {
                      const selected = sortBy === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onClick={() => {
                            onChangeSort(opt.value);
                            setOpenDropdown(null);
                          }}
                          className={`mt-0.5 first:mt-0 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                            selected
                              ? 'bg-brand-50 font-bold text-brand-700'
                              : 'text-stone-700 hover:bg-stone-50'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && <Check size={14} strokeWidth={2.6} className="text-brand-600" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Active Filters Summary Bar (Desktop) */}
          {hasAnyActive && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 bg-stone-50/70 px-4 py-2.5 rounded-b-2xl">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-stone-500">
                  Đang áp dụng:
                </span>
                {activeChips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white pl-2.5 pr-1 py-1 text-xs font-semibold text-stone-800"
                  >
                    <span className="text-stone-400 font-medium">{chip.prefix}:</span>
                    <strong className="font-bold text-brand-700">{chip.label}</strong>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Hủy lọc ${chip.label}`}
                      className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-md text-stone-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                {isSorted && activeChips.length === 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-700">
                    Sắp xếp: <strong>{sortLabel}</strong>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  onClearAll();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
              >
                <RotateCcw size={12.5} />
                <span>Xóa tất cả lọc</span>
              </button>
            </div>
          )}
        </div>

        {/* ================= MOBILE & TABLET COMPACT FILTER BAR (< lg) ================= */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-expanded={menuOpen}
                aria-haspopup="dialog"
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  activeFilterCount > 0
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-stone-200 bg-stone-50 text-stone-800 hover:border-brand-400'
                }`}
              >
                <SlidersHorizontal size={14} />
                <span>Bộ lọc</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-brand-700">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <span className="truncate text-xs font-semibold text-stone-500">
                {resultCount} sản phẩm
              </span>
            </div>

            {/* Right: 3-state Mobile Sort Cycle Button (default -> price_desc -> price_asc -> default) */}
            <button
              type="button"
              onClick={handleCycleSort}
              title="Nhấn để chuyển: Giá giảm dần → Giá tăng dần → Mặc định"
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                isSorted
                  ? 'border-brand-600 bg-brand-50 text-brand-700'
                  : 'border-stone-200 bg-stone-50 text-stone-800 hover:border-brand-400'
              }`}
            >
              <SortIcon size={14} className={isSorted ? 'text-brand-600' : 'text-stone-500'} />
              <span>{mobileSortLabel}</span>
            </button>
          </div>

          {/* Mobile Quick Toggles & Active Filter Chips (single horizontal swipeable strip) */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-stone-100 bg-stone-50/60 px-3 py-2 rounded-b-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {OTHER_OPTIONS.map((o) => {
              const active = otherFilters.includes(o.value);
              const IconComp = o.icon === 'leaf' ? Leaf : Percent;
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleOther(o.value)}
                  className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                    active
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-stone-200 bg-white text-stone-700'
                  }`}
                >
                  <IconComp
                    size={11.5}
                    className={
                      active ? 'text-white' : o.icon === 'percent' ? 'text-red-500' : 'text-brand-600'
                    }
                  />
                  <span>{o.label}</span>
                </button>
              );
            })}

            {activeChips
              .filter((chip) => !chip.key.startsWith('other-'))
              .map((chip) => (
                <span
                  key={chip.key}
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 pl-2 pr-1 text-[11px] font-bold text-brand-700"
                >
                  <span className="max-w-[140px] truncate">{chip.label}</span>
                  <button
                    type="button"
                    onClick={chip.onRemove}
                    aria-label={`Hủy lọc ${chip.label}`}
                    className="inline-flex h-4 w-4 items-center justify-center rounded text-brand-600/70 hover:bg-brand-100 hover:text-red-600"
                  >
                    <X size={11} />
                  </button>
                </span>
              ))}

            {hasAnyActive && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-[11px] font-bold text-red-600"
              >
                <RotateCcw size={11} />
                <span>Xóa lọc</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================= MOBILE BOTTOM SHEET FILTER MODAL ================= */}
      {menuOpen &&
        createPortal(
          <div
            className="filter-dialog-backdrop dt-uf-backdrop"
            style={{
              background: `rgba(15, 23, 20, ${Math.max(0.15, 0.48 - sheetDragY / 600)})`,
            }}
            onClick={() => setMenuOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
          >
            <div
              className={`filter-dialog-sheet dt-uf-modal flex flex-col w-full max-w-[480px] md:max-w-[540px] max-h-[88dvh] md:max-h-[84dvh] rounded-t-3xl md:rounded-2xl bg-white shadow-2xl overflow-hidden ${
                isSheetDragging ? 'is-dragging' : ''
              }`}
              style={
                sheetDragY > 0
                  ? { transform: `translate3d(0, ${sheetDragY}px, 0)` }
                  : undefined
              }
              onClick={(e) => e.stopPropagation()}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerEnd}
              onPointerCancel={handleSheetPointerEnd}
            >
              {/* Drag zone: Handle + Header (Fixed top) */}
              <div
                className="dt-sheet-drag-zone shrink-0 border-b border-stone-100 bg-white"
                onPointerDown={(e) => handleSheetPointerDown(e, true)}
              >
                <div className="filter-dialog-handle" aria-hidden="true" />
                <div className="flex items-center justify-between px-4 sm:px-5 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <SlidersHorizontal size={17} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-extrabold text-stone-900">
                        Bộ lọc sản phẩm
                      </strong>
                      <span className="block truncate text-[11px] font-medium text-stone-500">
                        {activeFilterCount > 0
                          ? `Đang áp dụng ${activeFilterCount} tiêu chí · ${resultCount} sản phẩm`
                          : `Tìm thấy ${resultCount} sản phẩm`}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-600 transition-colors hover:bg-stone-100"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Đóng bộ lọc"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Scrollable Filter Sections */}
              <div
                ref={sheetBodyRef}
                className="dt-uf-modal-body flex flex-1 min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4"
                onPointerDown={(e) => handleSheetPointerDown(e, false)}
              >
                {/* Danh mục */}
                <div className="flex flex-col gap-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    Danh mục sản phẩm
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onChangeCat('ALL')}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                        catFilter === 'ALL'
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-stone-200 bg-white text-stone-700'
                      }`}
                    >
                      <span className="truncate">Tất cả</span>
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                          catFilter === 'ALL'
                            ? 'bg-brand-600 text-white'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {totalVariantCount}
                      </span>
                    </button>
                    {db.danh_muc.map((c) => {
                      const val = String(c.ma_danh_muc);
                      const selected = catFilter === val;
                      return (
                        <button
                          key={c.ma_danh_muc}
                          type="button"
                          onClick={() => onChangeCat(selected ? 'ALL' : val)}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                            selected
                              ? 'border-brand-600 bg-brand-50 text-brand-700'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          <span className="truncate">{c.ten_danh_muc}</span>
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                              selected
                                ? 'bg-brand-600 text-white'
                                : 'bg-stone-100 text-stone-500'
                            }`}
                          >
                            {categoryCounts[c.ma_danh_muc] ?? 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Thương hiệu */}
                {brandStats.length > 0 && (
                  <div className="flex flex-col gap-2 border-t border-stone-100 pt-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                      Thương hiệu
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {brandStats.map(({ name, count }) => {
                        const selected = brandFilters.includes(name);
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => onToggleBrand(name)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                              selected
                                ? 'border-brand-600 bg-brand-600 text-white'
                                : 'border-stone-200 bg-white text-stone-700'
                            }`}
                          >
                            {selected && <Check size={13} strokeWidth={3} />}
                            <span>{name}</span>
                            <span
                              className={`text-[11px] ${
                                selected ? 'text-white/80' : 'text-stone-400'
                              }`}
                            >
                              ({count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Khoảng giá */}
                <div
                  className="flex flex-col gap-2.5 border-t border-stone-100 pt-4"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                      Khoảng giá
                    </span>
                    {priceActive && (
                      <button
                        type="button"
                        className="text-xs font-bold text-red-600"
                        onClick={() => onChangePrice('ALL')}
                      >
                        Đặt lại mức giá
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {PRICE_PRESETS.map((preset) => {
                      const selected = priceActive && normalizedPriceValue === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => onChangePrice(selected ? 'ALL' : preset.value)}
                          className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                            selected
                              ? 'border-brand-600 bg-brand-50 text-brand-700'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-stone-200/80 bg-stone-50/70 px-3.5 py-3">
                    <PriceRangeSlider
                      min={priceMin}
                      max={priceMax}
                      onChange={(nextMin, nextMax) =>
                        onChangePrice(serializePriceRange(nextMin, nextMax) || 'ALL')
                      }
                    />
                  </div>
                </div>

                {/* Tiêu chí ưu tiên */}
                <div className="flex flex-col gap-2 border-t border-stone-100 pt-4">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    Tiêu chí ưu tiên
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {OTHER_OPTIONS.map((o) => {
                      const selected = otherFilters.includes(o.value);
                      const IconComp = o.icon === 'leaf' ? Leaf : Percent;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => onToggleOther(o.value)}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                            selected
                              ? 'border-brand-600 bg-brand-50 text-brand-800'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                selected
                                  ? 'bg-brand-600 text-white'
                                  : 'bg-stone-100 text-stone-600'
                              }`}
                            >
                              <IconComp size={15} />
                            </span>
                            <div>
                              <strong className="block text-xs font-bold">{o.label}</strong>
                              <span className="text-[11px] text-stone-500">{o.desc}</span>
                            </div>
                          </div>
                          {selected && (
                            <Check size={16} strokeWidth={2.8} className="shrink-0 text-brand-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Thứ tự hiển thị */}
                <div className="flex flex-col gap-2 border-t border-stone-100 pt-4">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    Thứ tự hiển thị
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {MOBILE_SORT_OPTIONS.map((o) => {
                      const selected = sortBy === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => onChangeSort(o.value)}
                          className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-[11px] sm:text-xs font-bold transition-colors ${
                            selected
                              ? 'border-brand-600 bg-brand-50 text-brand-700'
                              : 'border-stone-200 bg-white text-stone-700'
                          }`}
                        >
                          {selected && <Check size={12} strokeWidth={3} className="shrink-0" />}
                          <span className="truncate">{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sticky Modal Footer (Fixed bottom) */}
              <div className="shrink-0 flex items-center gap-2.5 border-t border-stone-200 bg-white px-4 sm:px-5 py-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
                <button
                  type="button"
                  disabled={!hasAnyActive}
                  onClick={onClearAll}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <RotateCcw size={14} />
                  <span>Đặt lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-11 flex-[1.7] items-center justify-center rounded-xl bg-brand-600 px-4 text-xs font-extrabold text-white transition-colors hover:bg-brand-700"
                >
                  Xem {resultCount} sản phẩm
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
