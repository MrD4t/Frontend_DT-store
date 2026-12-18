import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-[2px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg ${
            variant === 'primary'
              ? 'bg-brand-50 text-brand-600'
              : 'bg-red-50 text-red-600'
          }`}
        >
          <AlertTriangle size={20} aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold text-stone-900">{title}</h3>
        <div className="mt-1.5 text-sm leading-relaxed text-stone-600">{description}</div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            className="inline-flex h-11 sm:h-9 w-full sm:w-auto items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`inline-flex h-11 sm:h-9 w-full sm:w-auto items-center justify-center rounded-lg px-4 text-xs font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
              variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-brand-600 hover:bg-brand-700'
            }`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

/**
 * Đọc file ảnh từ thiết bị thành Data URL (tự thu nhỏ nhẹ nếu ảnh quá lớn để tránh tràn localStorage).
 */
export function readImageFileAsDataUrl(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const rawUrl = String(reader.result ?? '');
      const img = new Image();
      img.onload = () => {
        if (img.width <= maxWidth && file.size <= 350 * 1024) {
          resolve(rawUrl);
          return;
        }
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webp = canvas.toDataURL('image/webp', 0.84);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function normalizeSkuFolder(sku: string): string {
  return sku
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '');
}

/**
 * Tải ảnh sản phẩm lên máy chủ Laravel để lưu vào thư mục public/images/products/<sku>/.
 */
export async function uploadVariantImageFiles(sku: string, files: File[]): Promise<string[]> {
  const folder = normalizeSkuFolder(sku);
  if (!folder) {
    throw new Error('Vui lòng nhập mã SKU hợp lệ trước khi tải ảnh lên.');
  }

  const formData = new FormData();
  formData.append('sku', folder);
  for (const file of files) {
    formData.append('images[]', file);
  }

  const csrfToken =
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';

  try {
    const response = await fetch('/api/admin/upload-product-images', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
      },
      body: formData,
    });

    if (response.status === 404 || response.status === 405) {
      return Promise.all(files.map((f) => readImageFileAsDataUrl(f)));
    }

    const payload = (await response.json().catch(() => null)) as {
      urls?: string[];
      message?: string;
      errors?: Record<string, string[]>;
    } | null;

    if (!response.ok || !Array.isArray(payload?.urls)) {
      const firstFieldError = payload?.errors
        ? Object.values(payload.errors).flat()[0]
        : undefined;
      throw new Error(firstFieldError || payload?.message || 'Không thể tải ảnh lên thư mục SKU.');
    }

    return payload.urls;
  } catch (err) {
    if (err instanceof TypeError) {
      return Promise.all(files.map((f) => readImageFileAsDataUrl(f)));
    }
    throw err;
  }
}
