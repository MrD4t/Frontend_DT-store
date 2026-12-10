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
type DesktopDropdownKey = null | 'category' | 'brand' | 'price' | 'other';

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

const OTHER_OPTIONS: { value: OtherFilterKey; label: string; desc: string }[] = [
  { value: 'sugar_free', label: 'Không đường', desc: 'Đường ăn kiêng / nguyên chất' },
  { value: 'promo', label: 'Khuyến mãi', desc: 'Sản phẩm đang giảm giá' },
];

const SORT_OPTIONS: { value: 'price_asc' | 'price_desc'; label: string }[] = [
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
];

const SHEET_CLOSE_THRESHOLD_PX = 90;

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
  const [openDropdown, setOpenDropdown] = useState<DesktopDropdownKey>(null);
  const desktopBarRef = useRef<HTMLDivElement | null>(null);

  // Mobile sheet pull-down-to-close state
  const [sheetDragY, setSheetDragY] = useState(0);
  const [isSheetDragging, setIsSheetDragging] = useState(false);
  const sheetBodyRef = useRef<HTMLDivElement | null>(null);
  const sheetDragStartRef = useRef<{ id: number; y: number; time: number } | null>(null);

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

  const handleSheetPointerDown = (e: React.PointerEvent<HTMLDivElement>, fromHandleArea: boolean) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Allow dragging from handle/header anytime, or from body only when scrolled to top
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
    const velocity = dy / elapsed; // px per ms

    setIsSheetDragging(false);
    if (dy >= SHEET_CLOSE_THRESHOLD_PX || (dy > 40 && velocity > 0.45)) {
      setSheetDragY(0);
      setMenuOpen(false);
    } else {
      setSheetDragY(0);
    }
  };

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

  const currentCatName =
    catFilter === 'ALL'
      ? null
      : db.danh_muc.find((c) => String(c.ma_danh_muc) === catFilter)?.ten_danh_muc ?? 'Danh mục';

  if (currentCatName) {
    activeChips.push({
      key: `cat-${catFilter}`,
      label: currentCatName,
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

  const currentPriceLabel =
    priceFilter === 'ALL'
      ? null
      : PRICE_OPTIONS.find((o) => o.value === priceFilter)?.label ?? 'Khoảng giá';

  if (currentPriceLabel) {
    activeChips.push({
      key: `price-${priceFilter}`,
      label: currentPriceLabel,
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

  const toggleDesktopDropdown = (key: Exclude<DesktopDropdownKey, null>) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  return (
    <>
      <section className="card dt-unified-filter-bar" aria-label="Thanh lọc và sắp xếp sản phẩm">
        {/* Desktop: Custom Luxury Dropdowns + 3-state Sort Button */}
        <div className="dt-uf-desktop" ref={desktopBarRef}>
          <div className="dt-uf-desktop-controls">
            <span className="dt-uf-desktop-label">
              <SlidersHorizontal size={15} /> Bộ lọc:
            </span>

            {/* Custom Dropdown: Danh mục */}
            <div className={`dt-cselect ${openDropdown === 'category' ? 'open' : ''}`}>
              <button
                type="button"
                className={`dt-cselect-trigger ${catFilter !== 'ALL' ? 'active' : ''}`}
                onClick={() => toggleDesktopDropdown('category')}
                aria-expanded={openDropdown === 'category'}
                aria-haspopup="listbox"
              >
                <span>{currentCatName ?? 'Danh mục'}</span>
                <ChevronDown size={14} className="dt-cselect-chevron" />
              </button>

              {openDropdown === 'category' && (
                <div className="dt-cselect-menu" role="listbox" aria-label="Chọn danh mục">
                  <button
                    type="button"
                    role="option"
                    aria-selected={catFilter === 'ALL'}
                    className={`dt-cselect-opt ${catFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => {
                      onChangeCat('ALL');
                      setOpenDropdown(null);
                    }}
                  >
                    <span>Tất cả danh mục</span>
                    {catFilter === 'ALL' && <Check size={14} strokeWidth={2.6} />}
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
                        className={`dt-cselect-opt ${selected ? 'active' : ''}`}
                        onClick={() => {
                          onChangeCat(selected ? 'ALL' : val);
                          setOpenDropdown(null);
                        }}
                      >
                        <span>{c.ten_danh_muc}</span>
                        {selected && <Check size={14} strokeWidth={2.6} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Custom Dropdown: Thương hiệu */}
            <div className={`dt-cselect ${openDropdown === 'brand' ? 'open' : ''}`}>
              <button
                type="button"
                className={`dt-cselect-trigger ${brandFilter !== 'ALL' ? 'active' : ''}`}
                onClick={() => toggleDesktopDropdown('brand')}
                aria-expanded={openDropdown === 'brand'}
                aria-haspopup="listbox"
              >
                <span>{brandFilter !== 'ALL' ? brandFilter : 'Thương hiệu'}</span>
                <ChevronDown size={14} className="dt-cselect-chevron" />
              </button>

              {openDropdown === 'brand' && (
                <div className="dt-cselect-menu" role="listbox" aria-label="Chọn thương hiệu">
                  <button
                    type="button"
                    role="option"
                    aria-selected={brandFilter === 'ALL'}
                    className={`dt-cselect-opt ${brandFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => {
                      onChangeBrand('ALL');
                      setOpenDropdown(null);
                    }}
                  >
                    <span>Tất cả thương hiệu</span>
                    {brandFilter === 'ALL' && <Check size={14} strokeWidth={2.6} />}
                  </button>
                  {brands.map((b) => {
                    const selected = brandFilter === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`dt-cselect-opt ${selected ? 'active' : ''}`}
                        onClick={() => {
                          onChangeBrand(selected ? 'ALL' : b);
                          setOpenDropdown(null);
                        }}
                      >
                        <span>{b}</span>
                        {selected && <Check size={14} strokeWidth={2.6} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Custom Dropdown: Khoảng giá */}
            <div className={`dt-cselect ${openDropdown === 'price' ? 'open' : ''}`}>
              <button
                type="button"
                className={`dt-cselect-trigger ${priceFilter !== 'ALL' ? 'active' : ''}`}
                onClick={() => toggleDesktopDropdown('price')}
                aria-expanded={openDropdown === 'price'}
                aria-haspopup="listbox"
              >
                <span>{currentPriceLabel ?? 'Khoảng giá'}</span>
                <ChevronDown size={14} className="dt-cselect-chevron" />
              </button>

              {openDropdown === 'price' && (
                <div className="dt-cselect-menu" role="listbox" aria-label="Chọn khoảng giá">
                  <button
                    type="button"
                    role="option"
                    aria-selected={priceFilter === 'ALL'}
                    className={`dt-cselect-opt ${priceFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => {
                      onChangePrice('ALL');
                      setOpenDropdown(null);
                    }}
                  >
                    <span>Tất cả mức giá</span>
                    {priceFilter === 'ALL' && <Check size={14} strokeWidth={2.6} />}
                  </button>
                  {PRICE_OPTIONS.map((o) => {
                    const selected = priceFilter === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`dt-cselect-opt ${selected ? 'active' : ''}`}
                        onClick={() => {
                          onChangePrice(selected ? 'ALL' : o.value);
                          setOpenDropdown(null);
                        }}
                      >
                        <span>{o.label}</span>
                        {selected && <Check size={14} strokeWidth={2.6} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Custom Dropdown: Khác (multi-select) */}
            <div className={`dt-cselect ${openDropdown === 'other' ? 'open' : ''}`}>
              <button
                type="button"
                className={`dt-cselect-trigger ${otherSelectedCount > 0 ? 'active' : ''}`}
                onClick={() => toggleDesktopDropdown('other')}
                aria-expanded={openDropdown === 'other'}
                aria-haspopup="menu"
              >
                <span>{otherSelectedCount > 0 ? `Khác (${otherSelectedCount})` : 'Khác'}</span>
                <ChevronDown size={14} className="dt-cselect-chevron" />
              </button>

              {openDropdown === 'other' && (
                <div className="dt-cselect-menu dt-cselect-menu-wide" role="menu" aria-label="Tùy chọn khác">
                  {OTHER_OPTIONS.map((o) => {
                    const checked = otherFilters.includes(o.value);
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={checked}
                        className={`dt-cselect-opt dt-cselect-check-opt ${checked ? 'active' : ''}`}
                        onClick={() => onToggleOther(o.value)}
                      >
                        <span className="dt-cselect-opt-text">
                          <strong>{o.label}</strong>
                          <small>{o.desc}</small>
                        </span>
                        <span className={`dt-cselect-box ${checked ? 'active' : ''}`}>
                          {checked && <Check size={12} strokeWidth={3} />}
                        </span>
                      </button>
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
                  setOpenDropdown(null);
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

      {/* Mobile Unified Filter Menu Dialog (Pull down to close) */}
      {menuOpen &&
        createPortal(
          <div
            className="filter-dialog-backdrop dt-uf-backdrop"
            style={{
              background: `rgba(15, 23, 20, ${Math.max(0.15, 0.45 - sheetDragY / 600)})`,
            }}
            onClick={() => setMenuOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
          >
            <div
              className={`filter-dialog-sheet dt-uf-modal ${isSheetDragging ? 'is-dragging' : ''}`}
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
              {/* Drag zone: Handle + Header */}
              <div
                className="dt-sheet-drag-zone"
                onPointerDown={(e) => handleSheetPointerDown(e, true)}
              >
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
              </div>

              <div
                ref={sheetBodyRef}
                className="dt-uf-modal-body"
                onPointerDown={(e) => handleSheetPointerDown(e, false)}
              >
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
