import React, { useRef } from 'react';
import { formatVND } from '../utils/format';

export const PRICE_SLIDER_MIN = 50_000; // Dưới 100k (không giới hạn cận dưới)
export const PRICE_SLIDER_MAX = 1_050_000; // Trên 1 triệu (không giới hạn cận trên)
export const PRICE_SLIDER_STEP = 50_000;

export const PRICE_PRESETS: { value: string; label: string }[] = [
  { value: `${PRICE_SLIDER_MIN}-100000`, label: 'Dưới 100k' },
  { value: '100000-300000', label: 'Từ 100k đến 300k' },
  { value: `300000-${PRICE_SLIDER_MAX}`, label: 'Trên 300k' },
];

export function parsePriceRange(param: string | null): [number, number] {
  if (!param || param === 'ALL') {
    return [PRICE_SLIDER_MIN, PRICE_SLIDER_MAX];
  }
  const parts = param.split('-').map((n) => Number(n));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    const min = Math.max(
      PRICE_SLIDER_MIN,
      Math.min(
        PRICE_SLIDER_MAX - PRICE_SLIDER_STEP,
        Math.round(parts[0] / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP
      )
    );
    const max = Math.min(
      PRICE_SLIDER_MAX,
      Math.max(
        min + PRICE_SLIDER_STEP,
        Math.round(parts[1] / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP
      )
    );
    return [min, max];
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
  if (side === 'min' && value <= PRICE_SLIDER_MIN) return 'Dưới 100k';
  if (side === 'max' && value >= PRICE_SLIDER_MAX) return 'Trên 1 triệu';
  return formatVND(value);
}

export function formatPriceRangeLabel(min: number, max: number): string {
  if (!isPriceRangeActive(min, max)) return 'Tất cả mức giá';
  if (min <= PRICE_SLIDER_MIN) {
    return max === 100_000 ? 'Dưới 100k' : `Dưới ${formatVND(max)}`;
  }
  if (max >= PRICE_SLIDER_MAX) {
    return min === 1_000_000 ? 'Trên 1 triệu' : `Từ ${formatVND(min)} trở lên`;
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

  const totalSpan = PRICE_SLIDER_MAX - PRICE_SLIDER_MIN;
  const leftPercent = ((min - PRICE_SLIDER_MIN) / totalSpan) * 100;
  const rightPercent = ((max - PRICE_SLIDER_MIN) / totalSpan) * 100;

  const clientXToSnappedValue = (clientX: number): number => {
    const el = wrapRef.current;
    if (!el) return min;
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
    // Nếu đang nhấn trực tiếp vào input thumb thì để native input xử lý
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
      <div className="dt-price-slider-values">
        <span className="dt-price-pill">{formatBoundLabel(min, 'min')}</span>
        <span className="dt-price-sep">–</span>
        <span className="dt-price-pill">{formatBoundLabel(max, 'max')}</span>
      </div>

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
          value={min}
          aria-label="Giá tối thiểu"
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), max - PRICE_SLIDER_STEP);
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
          value={max}
          aria-label="Giá tối đa"
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), min + PRICE_SLIDER_STEP);
            latestRangeRef.current = [min, val];
            onChange(min, val);
          }}
          onPointerUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
          onKeyUp={() => onCommit?.(latestRangeRef.current[0], latestRangeRef.current[1])}
        />
      </div>

      <div className="dt-price-ticks">
        {[
          { value: 100_000, label: '100k' },
          { value: 500_000, label: '500k' },
          { value: 1_000_000, label: '1 tr' },
        ].map((tick) => {
          const pct = ((tick.value - PRICE_SLIDER_MIN) / totalSpan) * 100;
          const inRange = tick.value >= min && tick.value <= max;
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
