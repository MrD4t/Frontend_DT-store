import React from 'react';
import { formatVND } from '../utils/format';

export const PRICE_SLIDER_MIN = 50_000; // Dưới 100k (không giới hạn cận dưới)
export const PRICE_SLIDER_MAX = 1_050_000; // Trên 1 triệu (không giới hạn cận trên)
export const PRICE_SLIDER_STEP = 50_000;

export function parsePriceRange(param: string | null): [number, number] {
  if (!param || param === 'ALL') {
    return [PRICE_SLIDER_MIN, PRICE_SLIDER_MAX];
  }
  const parts = param.split('-').map((n) => Number(n));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    const min = Math.max(
      PRICE_SLIDER_MIN,
      Math.min(PRICE_SLIDER_MAX - PRICE_SLIDER_STEP, Math.round(parts[0] / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP)
    );
    const max = Math.min(
      PRICE_SLIDER_MAX,
      Math.max(min + PRICE_SLIDER_STEP, Math.round(parts[1] / PRICE_SLIDER_STEP) * PRICE_SLIDER_STEP)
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
    return max === 100_000 ? 'Dưới 100.000đ' : `Dưới ${formatVND(max)}`;
  }
  if (max >= PRICE_SLIDER_MAX) {
    return min === 1_000_000 ? 'Trên 1.000.000đ' : `Từ ${formatVND(min)} trở lên`;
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
  onCommit?: () => void;
  compact?: boolean;
}

export const PriceRangeSlider: React.FC<PriceRangeSliderProps> = ({
  min,
  max,
  onChange,
  onCommit,
  compact = false,
}) => {
  const totalSpan = PRICE_SLIDER_MAX - PRICE_SLIDER_MIN;
  const leftPercent = ((min - PRICE_SLIDER_MIN) / totalSpan) * 100;
  const rightPercent = ((max - PRICE_SLIDER_MIN) / totalSpan) * 100;

  return (
    <div className={`dt-price-slider ${compact ? 'is-compact' : ''}`}>
      <div className="dt-price-slider-values">
        <span className="dt-price-pill">{formatBoundLabel(min, 'min')}</span>
        <span className="dt-price-sep">–</span>
        <span className="dt-price-pill">{formatBoundLabel(max, 'max')}</span>
      </div>

      <div className="dt-range-wrap">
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
            onChange(val, max);
          }}
          onPointerUp={onCommit}
          onKeyUp={onCommit}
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
            onChange(min, val);
          }}
          onPointerUp={onCommit}
          onKeyUp={onCommit}
        />
      </div>

      <div className="dt-price-ticks" aria-hidden="true">
        {[
          { value: 100_000, label: '100k' },
          { value: 500_000, label: '500k' },
          { value: 1_000_000, label: '1tr' },
        ].map((tick) => {
          const pct = ((tick.value - PRICE_SLIDER_MIN) / totalSpan) * 100;
          const inRange = tick.value >= min && tick.value <= max;
          return (
            <span
              key={tick.value}
              className={`dt-price-tick ${inRange ? 'is-active' : ''}`}
              style={{ left: `calc(${pct}% + ${10 - pct * 0.2}px)` }}
            >
              <span className="dt-price-tick-mark" />
              <span className="dt-price-tick-label">{tick.label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
