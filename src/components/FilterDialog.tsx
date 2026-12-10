import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, X } from 'lucide-react';

export interface FilterOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface FilterDialogProps {
  open: boolean;
  title: string;
  options: FilterOption[];
  selectedValue?: string;
  selectedValues?: string[];
  multiple?: boolean;
  onSelect?: (value: string) => void;
  onToggle?: (value: string) => void;
  onClear?: () => void;
  onClose: () => void;
}

const SHEET_CLOSE_THRESHOLD_PX = 90;

export const FilterDialog: React.FC<FilterDialogProps> = ({
  open,
  title,
  options,
  selectedValue = '',
  selectedValues = [],
  multiple = false,
  onSelect,
  onToggle,
  onClear,
  onClose,
}) => {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ id: number; y: number; time: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    setDragY(0);
    setIsDragging(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, fromHandle: boolean) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!fromHandle && bodyRef.current && bodyRef.current.scrollTop > 0) return;
    dragStartRef.current = { id: e.pointerId, y: e.clientY, time: Date.now() };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    const dy = e.clientY - start.y;
    if (dy > 6) {
      if (!isDragging) setIsDragging(true);
      setDragY(dy);
    } else if (dy <= 0 && isDragging) {
      setDragY(0);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start || start.id !== e.pointerId) return;
    dragStartRef.current = null;

    const dy = e.clientY - start.y;
    const elapsed = Math.max(1, Date.now() - start.time);
    const velocity = dy / elapsed;

    setIsDragging(false);
    setDragY(0);
    if (dy >= SHEET_CLOSE_THRESHOLD_PX || (dy > 40 && velocity > 0.45)) {
      onClose();
    }
  };

  if (!open) return null;

  return createPortal(
    <div
      className="filter-dialog-backdrop"
      style={{
        background: `rgba(15, 23, 20, ${Math.max(0.15, 0.45 - dragY / 600)})`,
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`filter-dialog-sheet ${isDragging ? 'is-dragging' : ''}`}
        style={dragY > 0 ? { transform: `translate3d(0, ${dragY}px, 0)` } : undefined}
        onClick={(e) => e.stopPropagation()}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          className="dt-sheet-drag-zone"
          onPointerDown={(e) => handlePointerDown(e, true)}
        >
          <div className="filter-dialog-handle" aria-hidden="true" />
          <div className="filter-dialog-header">
            <strong>{title}</strong>
            <button
              type="button"
              className="filter-dialog-close"
              onClick={onClose}
              aria-label="Đóng"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div
          ref={bodyRef}
          className="filter-dialog-body"
          onPointerDown={(e) => handlePointerDown(e, false)}
        >
          {options.map((opt) => {
            const active = multiple
              ? selectedValues.includes(opt.value)
              : opt.value === selectedValue;
            return (
              <button
                key={opt.value}
                type="button"
                className={`filter-dialog-option ${active ? 'active' : ''}`}
                onClick={() => {
                  if (multiple) {
                    onToggle?.(opt.value);
                  } else {
                    onSelect?.(opt.value);
                    onClose();
                  }
                }}
              >
                <span className="filter-dialog-option-text">
                  <span className="filter-dialog-option-label">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="filter-dialog-option-sub">{opt.sublabel}</span>
                  )}
                </span>
                <span
                  className={`${multiple ? 'filter-dialog-checkbox' : 'filter-dialog-radio'} ${active ? 'active' : ''}`}
                >
                  {active && <Check size={14} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>

        {multiple && (
          <div className="filter-dialog-footer">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
              onClick={() => onClear?.()}
            >
              Đặt lại
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ flex: 1.4 }}
              onClick={onClose}
            >
              Áp dụng{selectedValues.length > 0 ? ` (${selectedValues.length})` : ''}
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
