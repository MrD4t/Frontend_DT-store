import React, { useEffect, useRef, useState } from 'react';
import { formatVND } from '../utils/format';

export const PRICE_SLIDER_MIN = 0;
export const PRICE_SLIDER_MAX = 1_500_000; // Mốc trần thanh trượt (không giới hạn cận trên)
export const PRICE_SLIDER_STEP = 50_000;

export const PRICE_PRESETS: { value: string; label: string; shortLabel: string }[] = [
  { value: `${PRICE_SLIDER_MIN}-100000`, label: 'Dưới 100.000 ₫', shortLabel: '< 100k' },
  { value: '100000-300000', label: '100.000 ₫ – 300.000 ₫', shortLabel: '100k – 300k' },
  { value: '300000-500000', label: '300.000 ₫ – 500.000 ₫', shortLabel: '300k – 500k' },
  { value: `500000-${PRICE_SLIDER_MAX}`, label: 'Trên 500.000 ₫', shortLabel: '> 500k' },
];

function formatNumberDots(value: number): string {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(value);
}

function parseDigits(raw: string): number | null {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parsePriceRange(param: string | null): [number, number] {
  if (!param || param === 'ALL') {
    return [PRICE_SLIDER_MIN, PRICE_SLIDER_MAX];
  }
  const parts = param.split('-');
  if (parts.length === 2) {
    const rawMin = parts[0].trim() === '' ? PRICE_SLIDER_MIN : Number(parts[0]);
    const rawMax = parts[1].trim() === '' ? PRICE_SLIDER_MAX : Number(parts[1]);
    if (!Number.isNaN(rawMin) && !Number.isNaN(rawMax)) {
      const safeMin = Math.max(PRICE_SLIDER_MIN, Math.round(rawMin));
      const safeMax = Math.max(PRICE_SLIDER_MIN, Math.round(rawMax));
      if (safeMax === 0) {
        return [safeMin, PRICE_SLIDER_MAX];
      }
      return safeMin <= safeMax ? [safeMin, safeMax] : [safeMax, safeMin];
    }
  }
  return [PRICE_SLIDER_MIN, PRICE_SLIDER_MAX];
}

export function isPriceRangeActive(min: number, max: number): boolean {
  return min > PRICE_SLIDER_MIN || max < PRICE_SLIDER_MAX;
}

export function serializePriceRange(min: number, max: number): string {
  if (!isPriceRangeActive(min, max)) return '';
  return `${min}-${max}`;
}

export function formatBoundLabel(value: number, side: 'min' | 'max'): string {
  if (side === 'min' && value <= PRICE_SLIDER_MIN) return '0 ₫';
  if (side === 'max' && value >= PRICE_SLIDER_MAX) return '1.500.000 ₫+';
  return formatVND(value);
}

export function formatPriceRangeLabel(min: number, max: number): string {
  if (!isPriceRangeActive(min, max)) return 'Tất cả mức giá';
  if (min <= PRICE_SLIDER_MIN) {
    return `Dưới ${formatVND(max)}`;
  }
  if (max >= PRICE_SLIDER_MAX) {
    return `Trên ${formatVND(min)}`;
  }
  return `${formatVND(min)} – ${formatVND(max)}`;
}

export function matchesPriceRange(price: number, min: number, max: number): boolean {
  if (!isPriceRangeActive(min, max)) return true;
  const passMin = min <= PRICE_SLIDER_MIN ? true : price >= min;
  const passMax = max >= PRICE_SLIDER_MAX ? true : price <= max;
  return passMin && passMax;
}

interface PriceRangeSliderProps {
  min: number;
  max: number;
  onChange: (nextMin: number, nextMax: number) => void;
  onCommit?: (nextMin: number, nextMax: number) => void;
  compact?: boolean;
}

export const PriceRangeSlider: React.FC<PriceRangeSliderProps> = ({
  min,
  max,
  onChange,
  onCommit,
  compact = false,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const draggingThumbRef = useRef<null | 'min' | 'max'>(null);
  const latestRangeRef = useRef<[number, number]>([min, max]);
  latestRangeRef.current = [min, max];

  const [minText, setMinText] = useState(() => (min > PRICE_SLIDER_MIN ? formatNumberDots(min) : ''));
  const [maxText, setMaxText] = useState(() => (max < PRICE_SLIDER_MAX ? formatNumberDots(max) : ''));
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setMinText(min > PRICE_SLIDER_MIN ? formatNumberDots(min) : '');
    setMaxText(max < PRICE_SLIDER_MAX ? formatNumberDots(max) : '');
    setIsDirty(false);
  }, [min, max]);

  const sliderMinVal = Math.min(PRICE_SLIDER_MAX - PRICE_SLIDER_STEP, Math.max(PRICE_SLIDER_MIN, min));
  const sliderMaxVal = Math.min(PRICE_SLIDER_MAX, Math.max(sliderMinVal + PRICE_SLIDER_STEP, max));

  const totalSpan = PRICE_SLIDER_MAX - PRICE_SLIDER_MIN;
  const leftPercent = ((sliderMinVal - PRICE_SLIDER_MIN) / totalSpan) * 100;
  const rightPercent = ((sliderMaxVal - PRICE_SLIDER_MIN) / totalSpan) * 100;

  const commitTypedValues = () => {
    const parsedMin = parseDigits(minText);
    const parsedMax = parseDigits(maxText);

    let nextMin = parsedMin !== null ? Math.max(PRICE_SLIDER_MIN, parsedMin) : PRICE_SLIDER_MIN;
    let nextMax = parsedMax !== null ? Math.max(PRICE_SLIDER_MIN, parsedMax) : PRICE_SLIDER_MAX;

    if (parsedMax !== null && parsedMax > 0 && nextMin > nextMax) {
      [nextMin, nextMax] = [nextMax, nextMin];
    }
    if (parsedMax !== null && parsedMax === 0) {
      nextMax = PRICE_SLIDER_MAX;
    }

    setMinText(nextMin > PRICE_SLIDER_MIN ? formatNumberDots(nextMin) : '');
    setMaxText(nextMax < PRICE_SLIDER_MAX ? formatNumberDots(nextMax) : '');
    setIsDirty(false);

    if (nextMin !== min || nextMax !== max) {
      latestRangeRef.current = [nextMin, nextMax];
      if (onCommit) onCommit(nextMin, nextMax);
      else onChange(nextMin, nextMax);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitTypedValues();
      e.currentTarget.blur();
    }
  };

  const handleMinTextChange = (raw: string) => {
    const parsed = parseDigits(raw);
    setMinText(parsed !== null ? formatNumberDots(parsed) : '');
    setIsDirty(true);
  };

  const handleMaxTextChange = (raw: string) => {
    const parsed = parseDigits(raw);
    setMaxText(parsed !== null ? formatNumberDots(parsed) : '');
    setIsDirty(true);
  };

  const clientXToSnappedValue = (clientX: number): number => {
    const el = wrapRef.current;
    if (!el) return sliderMinVal;
    const rect = el.getBoundingClientRect();
    const usableWidth = Math.max(1, rect.width - 20);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - 10) / usableWidth));
    const raw = PRICE_SLIDER_MIN + ratio * totalSpan;
    return Math.max(
      PRICE_SLIDER_MIN,
      Math.min(PRICE_SLIDER_MAX, Math.round(raw / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP)
    );
  };

  const applyThumbValue = (
    thumb: 'min' | 'max',
    snapped: number,
    shouldCommit: boolean
  ) => {
    const [curMin, curMax] = latestRangeRef.current;
    if (thumb === 'min') {
      const nextMin = Math.min(snapped, curMax - PRICE_SLIDER_STEP);
      latestRangeRef.current = [nextMin, curMax];
      if (shouldCommit) {
        if (onCommit) onCommit(nextMin, curMax);
        else onChange(nextMin, curMax);
      } else if (nextMin !== curMin) {
        onChange(nextMin, curMax);
      }
    } else {
      const nextMax = Math.max(snapped, curMin + PRICE_SLIDER_STEP);
      latestRangeRef.current = [curMin, nextMax];
      if (shouldCommit) {
        if (onCommit) onCommit(curMin, nextMax);
        else onChange(curMin, nextMax);
      } else if (nextMax !== curMax) {
        onChange(curMin, nextMax);
      }
    }
  };

  const moveNearestThumbTo = (targetVal: number, shouldCommit = true) => {
    const snapped = Math.max(
      PRICE_SLIDER_MIN,
      Math.min(
        PRICE_SLIDER_MAX,
        Math.round(targetVal / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP
      )
    );
    const [curMin, curMax] = latestRangeRef.current;
    const distToMin = Math.abs(snapped - curMin);
    const distToMax = Math.abs(snapped - curMax);
    const chosen: 'min' | 'max' =
      distToMin < distToMax || (distToMin === distToMax && snapped < curMin)
        ? 'min'
        : 'max';
    applyThumbValue(chosen, snapped, shouldCommit);
    return chosen;
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).tagName === 'INPUT') return;

    e.preventDefault();
    const snapped = clientXToSnappedValue(e.clientX);
    const chosen = moveNearestThumbTo(snapped, false);
    draggingThumbRef.current = chosen;

    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const thumb = draggingThumbRef.current;
    if (!thumb) return;
    const snapped = clientXToSnappedValue(e.clientX);
    applyThumbValue(thumb, snapped, false);
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const thumb = draggingThumbRef.current;
    if (!thumb) return;
    draggingThumbRef.current = null;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    const [curMin, curMax] = latestRangeRef.current;
    onCommit?.(curMin, curMax);
  };

  return (
    <div className={`dt-price-slider ${compact ? 'is-compact' : ''}`}>
      {/* Ô nhập khoảng giá trực tiếp (Từ - Đến) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
        <label className="group flex flex-col rounded-lg border border-stone-200 bg-white px-2 py-1 transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-500/15">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 leading-none">
            Từ
          </span>
          <div className="mt-0.5 flex items-center gap-0.5">
            <input
              type="text"
              inputMode="numeric"
              value={minText}
              onChange={(e) => handleMinTextChange(e.target.value)}
              onBlur={commitTypedValues}
              onKeyDown={handleInputKeyDown}
              placeholder="0"
              aria-label="Nhập giá tối thiểu (VNĐ)"
              className="w-full min-w-0 bg-transparent text-xs font-extrabold text-brand-700 placeholder:font-semibold placeholder:text-stone-400 focus:outline-none"
            />
            <span className="shrink-0 text-[10px] font-bold text-stone-400">₫</span>
          </div>
        </label>

        <span className="text-xs font-bold text-stone-300">—</span>

        <label className="group flex flex-col rounded-lg border border-stone-200 bg-white px-2 py-1 transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-500/15">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 leading-none">
            Đến
          </span>
          <div className="mt-0.5 flex items-center gap-0.5">
            <input
              type="text"
              inputMode="numeric"
              value={maxText}
              onChange={(e) => handleMaxTextChange(e.target.value)}
              onBlur={commitTypedValues}
              onKeyDown={handleInputKeyDown}
              placeholder="1.500.000+"
              aria-label="Nhập giá tối đa (VNĐ)"
              className="w-full min-w-0 bg-transparent text-xs font-extrabold text-brand-700 placeholder:font-semibold placeholder:text-stone-400 focus:outline-none"
            />
            <span className="shrink-0 text-[10px] font-bold text-stone-400">₫</span>
          </div>
        </label>
      </div>

      {isDirty && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={commitTypedValues}
          className="inline-flex h-7 w-full items-center justify-center rounded-lg bg-brand-600 text-[11px] font-bold text-white transition-colors hover:bg-brand-700"
        >
          Áp dụng mức giá
        </button>
      )}

      <div
        ref={wrapRef}
        className="dt-range-wrap"
        onPointerDown={handleTrackPointerDown}
        onPointerMove={handleTrackPointerMove}
        onPointerUp={handleTrackPointerEnd}
        onPointerCancel={handleTrackPointerEnd}
      >
        <div className="dt-range-track" aria-hidden="true">
          <div
            className="dt-range-fill"
            style={{
              left: `${leftPercent}%`,
              width: `${Math.max(0, rightPercent - leftPercent)}%`,
            }}
          />
        </div>

        <input
          type="range"
          className="dt-range-input dt-range-input-min"
          min={PRICE_SLIDER_MIN}
          max={PRICE_SLIDER_MAX}
          step={PRICE_SLIDER_STEP}
          value={sliderMinVal}
          aria-label="Giá tối thiểu"
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), sliderMaxVal - PRICE_SLIDER_STEP);
            latestRangeRef.current = [val, max];
            onChange(val, max);
          }}
          onPointerUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
          onKeyUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
        />

        <input
          type="range"
          className="dt-range-input dt-range-input-max"
          min={PRICE_SLIDER_MIN}
          max={PRICE_SLIDER_MAX}
          step={PRICE_SLIDER_STEP}
          value={sliderMaxVal}
          aria-label="Giá tối đa"
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), sliderMinVal + PRICE_SLIDER_STEP);
            latestRangeRef.current = [min, val];
            onChange(min, val);
          }}
          onPointerUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
          onKeyUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
        />
      </div>

      <div className="dt-price-ticks">
        {[
          { value: 0, label: '0đ' },
          { value: 500_000, label: '500k' },
          { value: 1_000_000, label: '1tr' },
          { value: 1_500_000, label: '1.5tr' },
        ].map((tick) => {
          const pct = ((tick.value - PRICE_SLIDER_MIN) / totalSpan) * 100;
          const inRange = tick.value >= sliderMinVal && tick.value <= sliderMaxVal;
          return (
            <button
              key={tick.value}
              type="button"
              className={`dt-price-tick ${inRange ? 'is-active' : ''}`}
              style={{ left: `calc(${pct}% + ${10 - pct * 0.2}px)` }}
              onClick={() => moveNearestThumbTo(tick.value, true)}
            >
              <span className="dt-price-tick-mark" />
              <span className="dt-price-tick-label">{tick.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
