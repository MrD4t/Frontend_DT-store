import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
  Check,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type OtherFilterKey = 'sugar_free' | 'promo';
export type SortOptionValue = 'default' | 'price_asc' | 'price_desc' | 'discount';

interface ProductFilterBarProps {
  catFilter: string;
  brandFilter: string;
  priceFilter: string;
  otherFilters: OtherFilterKey[];
  sortBy: SortOptionValue;
  resultCount: number;
  onChangeCat: (val: string) => void;
  onChangeBrand: (val: string) => void;
  onChangePrice: (val: string) => void;
  onToggleOther: (key: OtherFilterKey) => void;
  onChangeSort: (val: SortOptionValue) => void;
  onClearAll: () => void;
}

const PRICE_OPTIONS = [
  { value: 'under_250', label: 'Dưới 250.000đ' },
  { value: '250_350', label: '250.000đ – 350.000đ' },
  { value: 'over_350', label: 'Trên 350.000đ' },
];

const OTHER_OPTIONS: { value: OtherFilterKey; label: string }[] = [
  { value: 'sugar_free', label: 'Không đường' },
  { value: 'promo', label: 'Khuyến mãi' },
];

const SORT_OPTIONS: { value: 'price_asc' | 'price_desc'; label: string }[] = [
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
];

export const ProductFilterBar: React.FC<ProductFilterBarProps> = ({
  catFilter,
  brandFilter,
  priceFilter,
  otherFilters,
  sortBy,
  resultCount,
  onChangeCat,
  onChangeBrand,
  onChangePrice,
  onToggleOther,
  onChangeSort,
  onClearAll,
}) => {
  const { db } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [otherDropdownOpen, setOtherDropdownOpen] = useState(false);
  const otherDropdownRef = useRef<HTMLDivElement | null>(null);

  const brands = useMemo(
    () =>
      Array.from(
        new Set(
          db.san_pham
            .filter((p) => p.hien_thi === 1 && p.thuong_hieu)
            .map((p) => p.thuong_hieu as string)
        )
      ),
    [db.san_pham]
  );

  // Close desktop "Khác" dropdown when clicking outside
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

  // Lock body scroll and close on Escape when mobile filter menu is open
  useEffect(() => {
    if (!menuOpen) return;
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

  // 3-state sort cycle: default -> price_asc -> price_desc -> default
  const handleCycleSort = () => {
    if (sortBy === 'price_asc') {
      onChangeSort('price_desc');
    } else if (sortBy === 'price_desc') {
      onChangeSort('default');
    } else {
      onChangeSort('price_asc');
    }
  };

  // Build active filter chips (shown with × remove button)
  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  if (catFilter !== 'ALL') {
    const catName =
      db.danh_muc.find((c) => String(c.ma_danh_muc) === catFilter)?.ten_danh_muc ?? 'Danh mục';
    activeChips.push({
      key: `cat-${catFilter}`,
      label: catName,
      onRemove: () => onChangeCat('ALL'),
    });
  }

  if (brandFilter !== 'ALL') {
    activeChips.push({
      key: `brand-${brandFilter}`,
      label: brandFilter,
      onRemove: () => onChangeBrand('ALL'),
    });
  }

  if (priceFilter !== 'ALL') {
    const priceLabel =
      PRICE_OPTIONS.find((o) => o.value === priceFilter)?.label ?? 'Khoảng giá';
    activeChips.push({
      key: `price-${priceFilter}`,
      label: priceLabel,
      onRemove: () => onChangePrice('ALL'),
    });
  }

  for (const key of otherFilters) {
    const label = OTHER_OPTIONS.find((o) => o.value === key)?.label ?? key;
    activeChips.push({
      key: `other-${key}`,
      label,
      onRemove: () => onToggleOther(key),
    });
  }

  const otherSelectedCount = otherFilters.length;
  const activeFilterCount = activeChips.length;
  const isPriceSorted = sortBy === 'price_asc' || sortBy === 'price_desc';
  const hasAnyActive = activeFilterCount > 0 || isPriceSorted;

  const sortLabel =
    sortBy === 'price_asc'
      ? 'Giá tăng dần'
      : sortBy === 'price_desc'
      ? 'Giá giảm dần'
      : 'Sắp xếp';

  const SortIcon =
    sortBy === 'price_asc'
      ? ArrowUpNarrowWide
      : sortBy === 'price_desc'
      ? ArrowDownWideNarrow
      : ArrowUpDown;

  return (
    <>
      <section className="card dt-unified-filter-bar" aria-label="Thanh lọc và sắp xếp sản phẩm">
        {/* Desktop: Show all filter controls directly on the bar */}
        <div className="dt-uf-desktop">
          <div className="dt-uf-desktop-controls">
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontWeight: 700,
                fontSize: '0.85rem',
                color: 'var(--text-main)',
              }}
            >
              <SlidersHorizontal size={15} /> Bộ lọc:
            </span>

            <select
              className="dt-filter-select"
              value={catFilter}
              onChange={(e) => onChangeCat(e.target.value)}
              aria-label="Lọc theo danh mục"
            >
              <option value="ALL">Tất cả danh mục</option>
              {db.danh_muc.map((c) => (
                <option key={c.ma_danh_muc} value={String(c.ma_danh_muc)}>
                  {c.ten_danh_muc}
                </option>
              ))}
            </select>

            <select
              className="dt-filter-select"
              value={brandFilter}
              onChange={(e) => onChangeBrand(e.target.value)}
              aria-label="Lọc theo thương hiệu"
            >
              <option value="ALL">Tất cả thương hiệu</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              className="dt-filter-select"
              value={priceFilter}
              onChange={(e) => onChangePrice(e.target.value)}
              aria-label="Lọc theo khoảng giá"
            >
              <option value="ALL">Tất cả mức giá</option>
              {PRICE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <div className="dt-multi-dropdown" ref={otherDropdownRef}>
              <button
                type="button"
                className={`dt-filter-select dt-multi-trigger ${otherSelectedCount > 0 ? 'active' : ''}`}
                onClick={() => setOtherDropdownOpen((v) => !v)}
                aria-expanded={otherDropdownOpen}
              >
                <span>{otherSelectedCount > 0 ? `Khác (${otherSelectedCount})` : 'Khác'}</span>
                <ChevronDown size={14} />
              </button>

              {otherDropdownOpen && (
                <div className="dt-multi-menu">
                  {OTHER_OPTIONS.map((o) => {
                    const checked = otherFilters.includes(o.value);
                    return (
                      <label key={o.value} className={`dt-multi-item ${checked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleOther(o.value)}
                        />
                        <span>{o.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`dt-uf-btn dt-uf-sort-desktop ${isPriceSorted ? 'active' : ''}`}
              onClick={handleCycleSort}
              title="Nhấn để chuyển: Giá tăng dần → Giá giảm dần → Mặc định"
            >
              <SortIcon size={15} />
              <span>{sortLabel}</span>
            </button>
          </div>

          {hasAnyActive && (
            <div className="dt-uf-active-row">
              {activeChips.map((chip) => (
                <span key={chip.key} className="dt-uf-chip">
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    className="dt-uf-chip-x"
                    onClick={chip.onRemove}
                    aria-label={`Hủy lọc ${chip.label}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}

              <button
                type="button"
                className="dt-uf-clear-all"
                onClick={() => {
                  setOtherDropdownOpen(false);
                  onClearAll();
                }}
              >
                <RotateCcw size={13} />
                <span>Hủy tất cả</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile: Unified Filter button + 3-state Sort button + Active chips + Clear all */}
        <div className="dt-unified-filter-row dt-uf-mobile">
          <button
            type="button"
            className={`dt-uf-btn ${activeFilterCount > 0 ? 'active' : ''}`}
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
          >
            <SlidersHorizontal size={15} />
            <span>Lọc</span>
            {activeFilterCount > 0 && (
              <span className="dt-uf-count">{activeFilterCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`dt-uf-btn ${isPriceSorted ? 'active' : ''}`}
            onClick={handleCycleSort}
            title="Nhấn để chuyển: Giá tăng dần → Giá giảm dần → Mặc định"
          >
            <SortIcon size={15} />
            <span>{sortLabel}</span>
          </button>

          {activeChips.map((chip) => (
            <span key={chip.key} className="dt-uf-chip">
              <span>{chip.label}</span>
              <button
                type="button"
                className="dt-uf-chip-x"
                onClick={chip.onRemove}
                aria-label={`Hủy lọc ${chip.label}`}
              >
                <X size={13} />
              </button>
            </span>
          ))}

          {hasAnyActive && (
            <button type="button" className="dt-uf-clear-all" onClick={onClearAll}>
              <RotateCcw size={13} />
              <span>Hủy tất cả</span>
            </button>
          )}
        </div>
      </section>

      {/* Mobile Unified Filter Menu Dialog */}
      {menuOpen &&
        createPortal(
          <div
            className="filter-dialog-backdrop dt-uf-backdrop"
            onClick={() => setMenuOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
          >
            <div className="filter-dialog-sheet dt-uf-modal" onClick={(e) => e.stopPropagation()}>
              <div className="filter-dialog-handle" aria-hidden="true" />
              <div className="filter-dialog-header">
                <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                  <SlidersHorizontal size={16} /> Bộ lọc sản phẩm
                </strong>
                <button
                  type="button"
                  className="filter-dialog-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Đóng bộ lọc"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="dt-uf-modal-body">
                {/* Danh mục */}
                <div className="dt-uf-section">
                  <div className="dt-uf-section-title">Danh mục</div>
                  <div className="dt-uf-options">
                    {db.danh_muc.map((c) => {
                      const val = String(c.ma_danh_muc);
                      const selected = catFilter === val;
                      return (
                        <button
                          key={c.ma_danh_muc}
                          type="button"
                          className={`dt-uf-opt ${selected ? 'active' : ''}`}
                          onClick={() => onChangeCat(selected ? 'ALL' : val)}
                        >
                          {selected && <Check size={13} strokeWidth={3} />}
                          <span>{c.ten_danh_muc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Thương hiệu */}
                {brands.length > 0 && (
                  <div className="dt-uf-section">
                    <div className="dt-uf-section-title">Thương hiệu</div>
                    <div className="dt-uf-options">
                      {brands.map((b) => {
                        const selected = brandFilter === b;
                        return (
                          <button
                            key={b}
                            type="button"
                            className={`dt-uf-opt ${selected ? 'active' : ''}`}
                            onClick={() => onChangeBrand(selected ? 'ALL' : b)}
                          >
                            {selected && <Check size={13} strokeWidth={3} />}
                            <span>{b}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Khoảng giá */}
                <div className="dt-uf-section">
                  <div className="dt-uf-section-title">Khoảng giá</div>
                  <div className="dt-uf-options">
                    {PRICE_OPTIONS.map((o) => {
                      const selected = priceFilter === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          className={`dt-uf-opt ${selected ? 'active' : ''}`}
                          onClick={() => onChangePrice(selected ? 'ALL' : o.value)}
                        >
                          {selected && <Check size={13} strokeWidth={3} />}
                          <span>{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Khác */}
                <div className="dt-uf-section">
                  <div className="dt-uf-section-title">Khác</div>
                  <div className="dt-uf-options">
                    {OTHER_OPTIONS.map((o) => {
                      const selected = otherFilters.includes(o.value);
                      return (
                        <button
                          key={o.value}
                          type="button"
                          className={`dt-uf-opt ${selected ? 'active' : ''}`}
                          onClick={() => onToggleOther(o.value)}
                        >
                          {selected && <Check size={13} strokeWidth={3} />}
                          <span>{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sắp xếp */}
                <div className="dt-uf-section">
                  <div className="dt-uf-section-title">Sắp xếp</div>
                  <div className="dt-uf-options">
                    {SORT_OPTIONS.map((o) => {
                      const selected = sortBy === o.value;
                      return (
                        <button
                          key={o.value}
                          type="button"
                          className={`dt-uf-opt ${selected ? 'active' : ''}`}
                          onClick={() => onChangeSort(selected ? 'default' : o.value)}
                        >
                          {selected && <Check size={13} strokeWidth={3} />}
                          <span>{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="filter-dialog-footer">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  disabled={!hasAnyActive}
                  onClick={onClearAll}
                >
                  Hủy tất cả
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1.5 }}
                  onClick={() => setMenuOpen(false)}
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
