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
  selectedValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const FilterDialog: React.FC<FilterDialogProps> = ({
  open,
  title,
  options,
  selectedValue,
  onSelect,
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
            const active = opt.value === selectedValue;
            return (
              <button
                key={opt.value}
                type="button"
                className={`filter-dialog-option ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelect(opt.value);
                  onClose();
                }}
              >
                <span className="filter-dialog-option-text">
                  <span className="filter-dialog-option-label">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="filter-dialog-option-sub">{opt.sublabel}</span>
                  )}
                </span>
                <span className={`filter-dialog-radio ${active ? 'active' : ''}`}>
                  {active && <Check size={14} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
};
