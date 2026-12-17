import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  Check,
  Download,
  FileSpreadsheet,
  Minus,
  Package,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  formatVND,
  getVariantPrimaryImage,
  handleImageError,
  productBelongsToCategory,
} from '../../utils/format';

interface DraftImportLine {
  ma_quy_cach: number;
  so_luong_nhap: number;
}

function parsePositiveIntInput(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, '').replace(/^0+/, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 0;
}

function isPositiveInteger(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

function normalizeHeaderKey(key: string): string {
  return key
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

const CODE_HEADER_KEYS = new Set([
  'ma_quy_cach',
  'ma_qc',
  'quy_cach',
  'sku',
  'ma_sku',
  'id',
]);

const QTY_HEADER_KEYS = new Set([
  'so_luong_nhap',
  'so_luong',
  'sl_nhap',
  'sl',
  'qty',
  'quantity',
]);

export const AdminStockImportPage: React.FC = () => {
  const { db, importVariantStock, showToast } = useStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [lines, setLines] = useState<DraftImportLine[]>([]);
  const [error, setError] = useState('');
  const [excelNotice, setExcelNotice] = useState<{
    addedCount: number;
    skippedWarnings: string[];
  } | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const variantCatalog = useMemo(() => {
    const productMap = new Map(db.san_pham.map((p) => [p.ma_san_pham, p]));
    return db.quy_cach
      .map((qc) => {
        const sp = productMap.get(qc.ma_san_pham);
        if (!sp) return null;
        return { qc, sp };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.sp.ma_san_pham - b.sp.ma_san_pham || a.qc.thu_tu - b.qc.thu_tu);
  }, [db.quy_cach, db.san_pham]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variantCatalog.filter(({ qc, sp }) => {
      if (catFilter !== 'ALL' && !productBelongsToCategory(db, sp, Number(catFilter))) return false;
      if (
        q &&
        !`${qc.ma_quy_cach} ${qc.sku} ${sp.ten_san_pham} ${qc.ten_quy_cach} ${sp.thuong_hieu ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db, variantCatalog, search, catFilter]);

  const totalCurrentStock = useMemo(
    () => db.quy_cach.reduce((sum, q) => sum + q.so_luong_ton, 0),
    [db.quy_cach]
  );
  const lowStockCount = useMemo(
    () => db.quy_cach.filter((q) => q.so_luong_ton < 30).length,
    [db.quy_cach]
  );

  const selectedIds = useMemo(() => new Set(lines.map((l) => l.ma_quy_cach)), [lines]);

  const resolvedLines = useMemo(
    () =>
      lines
        .map((line) => {
          const qc = db.quy_cach.find((q) => q.ma_quy_cach === line.ma_quy_cach);
          if (!qc) return null;
          const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
          if (!sp) return null;
          return { line, qc, sp };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [db.quy_cach, db.san_pham, lines]
  );

  const totalImportQty = resolvedLines.reduce((s, r) => s + (r.line.so_luong_nhap || 0), 0);

  const addLine = (maQuyCach: number) => {
    setError('');
    setLines((prev) => {
      if (prev.some((l) => l.ma_quy_cach === maQuyCach)) return prev;
      return [...prev, { ma_quy_cach: maQuyCach, so_luong_nhap: 1 }];
    });
  };

  const updateLine = (maQuyCach: number, so_luong_nhap: number) => {
    setLines((prev) =>
      prev.map((l) => (l.ma_quy_cach === maQuyCach ? { ...l, so_luong_nhap } : l))
    );
  };

  const stepLine = (maQuyCach: number, delta: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.ma_quy_cach === maQuyCach
          ? { ...l, so_luong_nhap: Math.max(1, (l.so_luong_nhap || 0) + delta) }
          : l
      )
    );
  };

  const removeLine = (maQuyCach: number) => {
    setLines((prev) => prev.filter((l) => l.ma_quy_cach !== maQuyCach));
  };

  const handleDownloadSampleExcel = () => {
    const sampleRows = db.quy_cach.slice(0, 8).map((qc, idx) => ({
      ma_quy_cach: qc.ma_quy_cach,
      so_luong_nhap: (idx + 1) * 5,
    }));
    const ws = XLSX.utils.json_to_sheet(sampleRows, {
      header: ['ma_quy_cach', 'so_luong_nhap'],
    });
    ws['!cols'] = [{ wch: 16 }, { wch: 16 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'NhapHang');
    XLSX.writeFile(wb, 'mau-nhap-hang.xlsx');
    showToast('Đã tải file Excel mẫu (mau-nhap-hang.xlsx)');
  };

  const handleImportExcelFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    setExcelNotice(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setError('File Excel không có dữ liệu.');
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      const matrix = XLSX.utils.sheet_to_json<(string | number | null | undefined)[]>(sheet, {
        header: 1,
        defval: '',
        blankrows: false,
      });

      if (matrix.length === 0) {
        setError('File Excel không có dòng dữ liệu nào.');
        return;
      }

      // Detect header columns or fallback to col 0 = ma_quy_cach, col 1 = so_luong_nhap
      const firstRow = matrix[0].map((cell) => normalizeHeaderKey(String(cell ?? '')));
      let codeCol = firstRow.findIndex((k) => CODE_HEADER_KEYS.has(k));
      let qtyCol = firstRow.findIndex((k) => QTY_HEADER_KEYS.has(k));
      let startRow = 1;

      if (codeCol === -1 || qtyCol === -1) {
        // Check if first row is already data (number/sku + number)
        const firstRowHasHeader = firstRow.some((k) => /[a-z]/.test(k)) && !db.quy_cach.some(
          (qc) => qc.sku.toLowerCase() === String(matrix[0][0] ?? '').trim().toLowerCase()
        );
        codeCol = 0;
        qtyCol = 1;
        startRow = firstRowHasHeader ? 1 : 0;
      }

      const variantById = new Map(db.quy_cach.map((q) => [q.ma_quy_cach, q]));
      const variantBySku = new Map(db.quy_cach.map((q) => [q.sku.trim().toLowerCase(), q]));

      const importedMap = new Map<number, number>();
      const skippedWarnings: string[] = [];

      for (let i = startRow; i < matrix.length; i++) {
        const row = matrix[i];
        const rawCode = String(row?.[codeCol] ?? '').trim();
        const rawQty = String(row?.[qtyCol] ?? '').trim();
        if (!rawCode && !rawQty) continue;

        const rowNum = i + 1;
        const parsedId = Number(rawCode);
        const matchedVariant =
          (Number.isInteger(parsedId) && parsedId > 0 ? variantById.get(parsedId) : undefined) ??
          variantBySku.get(rawCode.toLowerCase());

        if (!matchedVariant) {
          skippedWarnings.push(`Dòng ${rowNum}: không tìm thấy mã quy cách "${rawCode}".`);
          continue;
        }

        const qty = parsePositiveIntInput(rawQty);
        if (!isPositiveInteger(qty)) {
          skippedWarnings.push(`Dòng ${rowNum}: số lượng nhập "${rawQty}" không hợp lệ (phải ≥ 1).`);
          continue;
        }

        importedMap.set(
          matchedVariant.ma_quy_cach,
          (importedMap.get(matchedVariant.ma_quy_cach) ?? 0) + qty
        );
      }

      if (importedMap.size === 0) {
        setError(
          skippedWarnings.length > 0
            ? `Không có dòng hợp lệ nào trong file Excel. ${skippedWarnings.slice(0, 3).join(' ')}`
            : 'File Excel không chứa dữ liệu hợp lệ (cần 2 cột: ma_quy_cach và so_luong_nhap).'
        );
        return;
      }

      setLines((prev) => {
        const merged = new Map(prev.map((l) => [l.ma_quy_cach, l.so_luong_nhap]));
        importedMap.forEach((qty, id) => {
          merged.set(id, (merged.get(id) ?? 0) + qty);
        });
        return Array.from(merged.entries()).map(([ma_quy_cach, so_luong_nhap]) => ({
          ma_quy_cach,
          so_luong_nhap,
        }));
      });

      setExcelNotice({
        addedCount: importedMap.size,
        skippedWarnings,
      });
      showToast(`Đã nạp ${importedMap.size} quy cách từ file Excel`);
    } catch {
      setError('Không thể đọc file Excel. Vui lòng kiểm tra định dạng .xlsx, .xls hoặc .csv.');
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (resolvedLines.length === 0) {
      setError('Vui lòng chọn ít nhất 1 sản phẩm / quy cách để nhập kho.');
      return;
    }
    if (resolvedLines.some((r) => !isPositiveInteger(r.line.so_luong_nhap))) {
      setError('Số lượng nhập của tất cả dòng hàng phải là số nguyên dương (≥ 1).');
      return;
    }
    setConfirmSubmit(true);
  };

  const handleConfirmImport = () => {
    const res = importVariantStock({
      nha_cung_cap: 'Nhập kho trực tiếp',
      items: resolvedLines.map((r) => ({
        ma_quy_cach: r.line.ma_quy_cach,
        so_luong_nhap: r.line.so_luong_nhap,
        don_gia_nhap: Math.max(1, r.qc.gia_ban),
      })),
    });
    setConfirmSubmit(false);
    if (!res.ok) {
      setError(res.error ?? 'Không thể cập nhật tồn kho');
      return;
    }
    setLines([]);
    setExcelNotice(null);
  };

  return (
    <div className="admin-page">
      {/* Page Header */}
      <div className="admin-page-head">
        <div>
          <h1>Nhập hàng hóa vào kho</h1>
          <p className="admin-page-subtitle">
            Chọn quy cách thủ công hoặc nhập nhanh từ file Excel (cột <code>ma_quy_cach</code>, <code>so_luong_nhap</code>)
          </p>
        </div>
        <div className="admin-page-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            hidden
            onChange={handleImportExcelFile}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleDownloadSampleExcel}
          >
            <Download size={14} /> File mẫu Excel
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} /> Nhập file Excel
          </button>
          <Link to="/admin/quan-ly-san-pham" className="btn btn-outline btn-sm">
            Danh sách sản phẩm
          </Link>
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Tổng quy cách (SKU)
          </span>
          <strong className="mt-1 block text-2xl font-extrabold text-stone-900">
            {db.quy_cach.length}
          </strong>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Tổng tồn kho hiện tại
          </span>
          <strong className="mt-1 block text-2xl font-extrabold text-brand-700">
            {totalCurrentStock.toLocaleString('vi-VN')}
          </strong>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Quy cách sắp hết (&lt; 30)
          </span>
          <strong
            className={`mt-1 block text-2xl font-extrabold ${
              lowStockCount > 0 ? 'text-red-700' : 'text-brand-700'
            }`}
          >
            {lowStockCount}
          </strong>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {excelNotice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <FileSpreadsheet size={16} className="text-brand-700" />
              Đã nạp {excelNotice.addedCount} quy cách từ file Excel vào danh sách nhập kho. Kiểm tra lại và nhấn XÁC NHẬN NHẬP KHO.
            </span>
            <button
              type="button"
              className="text-xs font-bold text-emerald-700 hover:underline"
              onClick={() => setExcelNotice(null)}
            >
              Đóng
            </button>
          </div>
          {excelNotice.skippedWarnings.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs text-amber-800">
              {excelNotice.skippedWarnings.slice(0, 5).map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
              {excelNotice.skippedWarnings.length > 5 && (
                <li>...và {excelNotice.skippedWarnings.length - 5} dòng bỏ qua khác.</li>
              )}
            </ul>
          )}
        </div>
      )}

      {/* 2-Column Workspace: Left Catalog Picker | Right Sticky Import List */}
      <form
        onSubmit={handleRequestSubmit}
        className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]"
      >
        {/* Left: Catalog Picker */}
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
                <Package size={16} className="text-brand-700" />
                <span>Chọn hàng hóa cần nhập</span>
              </h2>
              <span className="text-xs font-semibold text-stone-500">
                {filteredCatalog.length}/{variantCatalog.length} quy cách
              </span>
            </div>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <div className="admin-url-input-wrap flex-1">
                <span className="admin-url-input-icon">
                  <Search size={15} />
                </span>
                <input
                  className="form-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm mã quy cách, SKU, tên sản phẩm..."
                />
              </div>
              <select
                className="form-select sm:w-44"
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
              >
                <option value="ALL">Tất cả danh mục</option>
                {db.danh_muc.map((c) => (
                  <option key={c.ma_danh_muc} value={c.ma_danh_muc}>
                    {c.ten_danh_muc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="max-h-[580px] divide-y divide-stone-100 overflow-y-auto overscroll-contain">
            {filteredCatalog.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-stone-500">
                Không tìm thấy quy cách sản phẩm phù hợp.
              </div>
            ) : (
              filteredCatalog.map(({ qc, sp }) => {
                const inDraft = selectedIds.has(qc.ma_quy_cach);
                const isLow = qc.so_luong_ton < 30;
                return (
                  <div
                    key={qc.ma_quy_cach}
                    className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                      inDraft ? 'bg-emerald-50/50' : 'hover:bg-stone-50'
                    }`}
                  >
                    <img
                      src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                      alt={`${sp.ten_san_pham} - ${qc.ten_quy_cach}`}
                      onError={handleImageError}
                      className="h-11 w-11 shrink-0 rounded-md border border-stone-200 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <strong className="line-clamp-1 block text-sm font-bold text-stone-900">
                        {sp.ten_san_pham}
                      </strong>
                      <div className="mt-0.5 truncate text-xs text-stone-500">
                        <span className="font-mono font-bold text-brand-700">#{qc.ma_quy_cach}</span>{' '}
                        ·{' '}
                        <code className="font-mono text-[11px] font-semibold text-stone-700">
                          {qc.sku}
                        </code>{' '}
                        · {qc.ten_quy_cach} · {formatVND(qc.gia_ban)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          isLow
                            ? 'bg-red-100 text-red-700'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        Tồn: {qc.so_luong_ton}
                      </span>
                      <button
                        type="button"
                        disabled={inDraft}
                        className={`btn btn-sm ${
                          inDraft ? 'btn-primary opacity-80' : 'btn-outline'
                        }`}
                        onClick={() => addLine(qc.ma_quy_cach)}
                      >
                        {inDraft ? (
                          <>
                            <Check size={13} /> Đã chọn
                          </>
                        ) : (
                          <>
                            <Plus size={13} /> Thêm
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Sticky Selected Import List */}
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white lg:sticky lg:top-20">
          <div className="flex items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-stone-900">
              <PackagePlus size={16} className="text-brand-700" />
              <span>Danh sách nhập kho ({resolvedLines.length})</span>
            </h2>
            {resolvedLines.length > 0 && (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-red-700"
                onClick={() => {
                  setLines([]);
                  setExcelNotice(null);
                }}
              >
                <RotateCcw size={13} /> Xóa hết
              </button>
            )}
          </div>

          {resolvedLines.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-lg bg-stone-100 text-stone-400">
                <PackagePlus size={22} />
              </div>
              <p className="mt-3 text-sm font-semibold text-stone-700">
                Chưa chọn quy cách nào
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Nhấn <strong>+ Thêm</strong> ở cột bên trái hoặc bấm <strong>Nhập file Excel</strong> để tải nhanh danh sách.
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[420px] divide-y divide-stone-100 overflow-y-auto overscroll-contain">
                {resolvedLines.map(({ line, qc, sp }) => (
                  <div key={qc.ma_quy_cach} className="space-y-2.5 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <img
                        src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                        alt={sp.ten_san_pham}
                        onError={handleImageError}
                        className="h-10 w-10 shrink-0 rounded-md border border-stone-200 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <strong className="line-clamp-1 block text-xs font-bold text-stone-900">
                          {sp.ten_san_pham}
                        </strong>
                        <div className="truncate text-[11px] text-stone-500">
                          <span className="font-mono font-bold text-brand-700">#{qc.ma_quy_cach}</span> ·{' '}
                          <code className="font-mono">{qc.sku}</code> · {qc.ten_quy_cach}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="admin-icon-btn is-danger"
                        title="Xóa khỏi danh sách"
                        aria-label={`Xóa ${sp.ten_san_pham}`}
                        onClick={() => removeLine(qc.ma_quy_cach)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="text-xs text-stone-500">
                        Tồn: <span className="font-semibold text-stone-700">{qc.so_luong_ton}</span>
                        <span className="mx-1.5 text-stone-400">→</span>
                        <strong className="text-brand-700">
                          {qc.so_luong_ton + (line.so_luong_nhap || 0)}
                        </strong>
                      </div>

                      <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white">
                        <button
                          type="button"
                          className="grid h-8 w-8 place-items-center text-stone-600 hover:bg-stone-100"
                          aria-label="Giảm số lượng nhập"
                          onClick={() => stepLine(qc.ma_quy_cach, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[1-9][0-9]*"
                          required
                          placeholder="≥ 1"
                          aria-label="Số lượng nhập"
                          className="h-8 w-16 border-x border-stone-200 bg-white text-center text-xs font-bold text-stone-900 outline-none"
                          value={line.so_luong_nhap > 0 ? String(line.so_luong_nhap) : ''}
                          onChange={(e) =>
                            updateLine(qc.ma_quy_cach, parsePositiveIntInput(e.target.value))
                          }
                        />
                        <button
                          type="button"
                          className="grid h-8 w-8 place-items-center text-stone-600 hover:bg-stone-100"
                          aria-label="Tăng số lượng nhập"
                          onClick={() => stepLine(qc.ma_quy_cach, 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sticky Footer Summary + Confirm */}
              <div className="space-y-3 border-t border-stone-200 bg-stone-50 p-4">
                <div className="flex items-center justify-between text-xs text-stone-600">
                  <span>Số quy cách nhập</span>
                  <strong className="text-stone-900">{resolvedLines.length} quy cách</strong>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-stone-700">Tổng số lượng cộng thêm</span>
                  <strong className="text-base font-extrabold text-brand-700">
                    +{totalImportQty.toLocaleString('vi-VN')} SP
                  </strong>
                </div>
                <button type="submit" className="btn btn-primary w-full">
                  <PackagePlus size={16} /> XÁC NHẬN NHẬP KHO
                </button>
              </div>
            </>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={confirmSubmit}
        title="Xác nhận nhập hàng vào kho?"
        description={
          <>
            Hệ thống sẽ cộng thêm{' '}
            <strong>+{totalImportQty.toLocaleString('vi-VN')} sản phẩm</strong> ({resolvedLines.length}{' '}
            quy cách) vào số lượng tồn kho hiện tại.
          </>
        }
        confirmLabel="Xác nhận nhập kho"
        variant="primary"
        onConfirm={handleConfirmImport}
        onCancel={() => setConfirmSubmit(false)}
      />
    </div>
  );
};
