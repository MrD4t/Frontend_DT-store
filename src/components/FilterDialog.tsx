import React, { useEffect } from 'react';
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
  useEffect(() => {
    if (!open) return;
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

  if (!open) return null;

  return createPortal(
    <div
      className="filter-dialog-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="filter-dialog-sheet" onClick={(e) => e.stopPropagation()}>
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

        <div className="filter-dialog-body">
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
