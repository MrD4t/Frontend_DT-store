import React from 'react';
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, Info } from 'lucide-react';
import type { TrangThaiDonHang } from '../../types';
import { ORDER_STATUS_META } from '../../utils/format';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'violet';

const TONE_CLASSES: Record<BadgeTone, { bg: string; text: string; dot: string }> = {
  neutral: { bg: 'bg-stone-100', text: 'text-stone-700', dot: 'bg-stone-400' },
  success: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  warning: { bg: 'bg-amber-50', text: 'text-amber-800', dot: 'bg-amber-500' },
  danger: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  info: { bg: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-500' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
};

const ORDER_STATUS_TONES: Record<TrangThaiDonHang, BadgeTone> = {
  cho_xac_nhan: 'warning',
  da_xac_nhan: 'info',
  dang_giao: 'violet',
  hoan_tat: 'success',
  giao_that_bai: 'warning',
  da_huy: 'danger',
};

export const AdminStatusBadge: React.FC<{
  label: string;
  tone?: BadgeTone;
  showDot?: boolean;
}> = ({ label, tone = 'neutral', showDot = true }) => {
  const cls = TONE_CLASSES[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls.bg} ${cls.text}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${cls.dot}`} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};

export const AdminOrderStatusBadge: React.FC<{ status: TrangThaiDonHang }> = ({ status }) => (
  <AdminStatusBadge label={ORDER_STATUS_META[status].label} tone={ORDER_STATUS_TONES[status]} />
);

export const AdminStatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  subtext?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: 'default' | 'brand' | 'warning' | 'danger';
}> = ({ label, value, subtext, icon, tone = 'default' }) => {
  const iconTone =
    tone === 'brand'
      ? 'bg-brand-50 text-brand-600'
      : tone === 'warning'
      ? 'bg-amber-50 text-amber-600'
      : tone === 'danger'
      ? 'bg-red-50 text-red-600'
      : 'bg-stone-100 text-stone-600';

  const valueTone =
    tone === 'brand'
      ? 'text-brand-700'
      : tone === 'warning'
      ? 'text-amber-700'
      : tone === 'danger'
      ? 'text-red-700'
      : 'text-stone-900';

  return (
    <div className="rounded-xl border border-stone-200/90 bg-white p-4 sm:p-5 transition-colors hover:border-brand-300/70">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-stone-500">{label}</span>
        {icon && (
          <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconTone}`}>
            {icon}
          </span>
        )}
      </div>
      <strong className={`mt-2 block text-2xl font-extrabold tracking-tight tabular-nums ${valueTone}`}>
        {value}
      </strong>
      {subtext && <div className="mt-1 text-xs text-stone-500">{subtext}</div>}
    </div>
  );
};

export const AdminAlert: React.FC<{
  variant?: 'error' | 'success' | 'info';
  children: React.ReactNode;
  onDismiss?: () => void;
}> = ({ variant = 'error', children, onDismiss }) => {
  const styles =
    variant === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : variant === 'info'
      ? 'border-sky-200 bg-sky-50 text-sky-900'
      : 'border-red-200 bg-red-50 text-red-800';

  const Icon =
    variant === 'success' ? CheckCircle2 : variant === 'info' ? Info : AlertCircle;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium ${styles}`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 text-xs font-bold underline-offset-2 hover:underline"
        >
          Đóng
        </button>
      )}
    </div>
  );
};

export type SortDirection = 'asc' | 'desc';

export interface SortColumnOption<K extends string = string> {
  key: K;
  label: string;
  type?: 'text' | 'number' | 'date';
}

export function compareValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
  dir: SortDirection
): number {
  let cmp = 0;
  if (typeof a === 'number' && typeof b === 'number') {
    cmp = a - b;
  } else {
    const sa = String(a ?? '').trim();
    const sb = String(b ?? '').trim();
    cmp = sa.localeCompare(sb, 'vi', { numeric: true, sensitivity: 'base' });
  }
  return dir === 'asc' ? cmp : -cmp;
}

export function toggleSortState<K extends string>(
  currentKey: K,
  currentDir: SortDirection,
  nextKey: K
): { key: K; dir: SortDirection } {
  if (currentKey === nextKey) {
    return { key: nextKey, dir: currentDir === 'asc' ? 'desc' : 'asc' };
  }
  return { key: nextKey, dir: 'asc' };
}

export function SortableTh<K extends string>({
  label,
  sortKey,
  activeKey,
  direction,
  onSort,
  align = 'left',
  className = '',
  style,
}: {
  label: React.ReactNode;
  sortKey: K;
  activeKey: K;
  direction: SortDirection;
  onSort: (key: K) => void;
  align?: 'left' | 'center' | 'right';
  className?: string;
  style?: React.CSSProperties;
}) {
  const isActive = activeKey === sortKey;
  const ariaSort = isActive ? (direction === 'asc' ? 'ascending' : 'descending') : 'none';
  const justify =
    align === 'right' ? 'justify-end ml-auto' : align === 'center' ? 'justify-center mx-auto' : 'justify-start';

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={className}
      style={{ textAlign: align, ...style }}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 font-bold uppercase tracking-wider transition-colors hover:text-brand-700 ${justify} ${
          isActive ? 'text-brand-700' : 'text-stone-500'
        }`}
        title={`Sắp xếp theo ${typeof label === 'string' ? label : ''}`}
      >
        <span>{label}</span>
        {isActive ? (
          direction === 'asc' ? (
            <ArrowUp size={13} className="shrink-0 text-brand-600" aria-hidden="true" />
          ) : (
            <ArrowDown size={13} className="shrink-0 text-brand-600" aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown size={12} className="shrink-0 text-stone-400" aria-hidden="true" />
        )}
      </button>
    </th>
  );
}

export function AdminSortControl<K extends string>({
  options,
  sortKey,
  sortDir,
  onChangeKey,
  onChangeDir,
}: {
  options: SortColumnOption<K>[];
  sortKey: K;
  sortDir: SortDirection;
  onChangeKey: (key: K) => void;
  onChangeDir: (dir: SortDirection) => void;
}) {
  const activeOpt = options.find((o) => o.key === sortKey);
  const isText = (activeOpt?.type ?? 'text') === 'text';

  return (
    <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2">
      <select
        className="h-10 sm:h-9 w-full sm:w-auto rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        value={sortKey}
        onChange={(e) => onChangeKey(e.target.value as K)}
        aria-label="Chọn cột sắp xếp"
      >
        {options.map((opt) => (
          <option key={opt.key} value={opt.key}>
            Sắp xếp: {opt.label}
          </option>
        ))}
      </select>
      <select
        className="h-10 sm:h-9 w-full sm:w-auto rounded-lg border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        value={sortDir}
        onChange={(e) => onChangeDir(e.target.value as SortDirection)}
        aria-label="Chọn chiều sắp xếp"
      >
        <option value="asc">{isText ? 'Từ A → Z' : 'Tăng dần (Thấp → Cao)'}</option>
        <option value="desc">{isText ? 'Từ Z → A' : 'Giảm dần (Cao → Thấp)'}</option>
      </select>
    </div>
  );
}
