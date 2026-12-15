import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  History,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  formatDateTime,
  formatVND,
  getVariantPrimaryImage,
  handleImageError,
  productBelongsToCategory,
} from '../../utils/format';

interface DraftImportLine {
  ma_quy_cach: number;
  so_luong_nhap: number;
  don_gia_nhap: number;
}

function buildReceiptCode(seq: number): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `PN${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${String(seq).padStart(3, '0')}`;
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

export const AdminStockImportPage: React.FC = () => {
  const { db, currentAdmin, stockReceipts, importVariantStock, showToast } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [onlyLowStock, setOnlyLowStock] = useState(false);

  const [maPhieu, setMaPhieu] = useState(() => buildReceiptCode(stockReceipts.length + 1));
  const [nhaCungCap, setNhaCungCap] = useState('Nhà máy Yến sào Duy Trang — DT FOOD');
  const [ghiChu, setGhiChu] = useState('');
  const [lines, setLines] = useState<DraftImportLine[]>([]);
  const [error, setError] = useState('');
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [expandedReceipt, setExpandedReceipt] = useState<string | null>(
    stockReceipts[0]?.ma_phieu ?? null
  );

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
      if (onlyLowStock && qc.so_luong_ton >= 30) return false;
      if (
        q &&
        !`${qc.sku} ${sp.ten_san_pham} ${qc.ten_quy_cach} ${sp.thuong_hieu ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db, variantCatalog, search, catFilter, onlyLowStock]);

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
  const totalImportCost = resolvedLines.reduce(
    (s, r) => s + (r.line.so_luong_nhap || 0) * (r.line.don_gia_nhap || 0),
    0
  );

  const addLine = (maQuyCach: number, defaultPrice: number) => {
    setError('');
    setLines((prev) => {
      const exists = prev.find((l) => l.ma_quy_cach === maQuyCach);
      if (exists) {
        return prev.map((l) =>
          l.ma_quy_cach === maQuyCach ? { ...l, so_luong_nhap: l.so_luong_nhap + 10 } : l
        );
      }
      const suggestedCost = Math.max(1000, Math.round((defaultPrice * 0.7) / 1000) * 1000);
      return [
        ...prev,
        {
          ma_quy_cach: maQuyCach,
          so_luong_nhap: 20,
          don_gia_nhap: suggestedCost,
        },
      ];
    });
  };

  const addAllLowStock = () => {
    const lowItems = variantCatalog.filter(({ qc }) => qc.so_luong_ton < 30);
    if (lowItems.length === 0) {
      showToast('Hiện không có quy cách nào tồn kho dưới 30.');
      return;
    }
    setError('');
    setLines((prev) => {
      const map = new Map(prev.map((l) => [l.ma_quy_cach, l]));
      for (const { qc } of lowItems) {
        if (!map.has(qc.ma_quy_cach)) {
          const suggestedCost = Math.max(1000, Math.round((qc.gia_ban * 0.7) / 1000) * 1000);
          map.set(qc.ma_quy_cach, {
            ma_quy_cach: qc.ma_quy_cach,
            so_luong_nhap: Math.max(20, 50 - qc.so_luong_ton),
            don_gia_nhap: suggestedCost,
          });
        }
      }
      return Array.from(map.values());
    });
    showToast(`Đã thêm ${lowItems.length} quy cách tồn kho thấp vào phiếu nhập`);
  };

  const updateLine = (maQuyCach: number, patch: Partial<DraftImportLine>) => {
    setLines((prev) =>
      prev.map((l) => (l.ma_quy_cach === maQuyCach ? { ...l, ...patch } : l))
    );
  };

  const removeLine = (maQuyCach: number) => {
    setLines((prev) => prev.filter((l) => l.ma_quy_cach !== maQuyCach));
  };

  const resetDraft = () => {
    setLines([]);
    setGhiChu('');
    setError('');
    setMaPhieu(buildReceiptCode(stockReceipts.length + 1));
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nhaCungCap.trim()) {
      setError('Vui lòng nhập tên nhà cung cấp / nguồn nhập hàng.');
      return;
    }
    if (resolvedLines.length === 0) {
      setError('Vui lòng chọn ít nhất 1 sản phẩm / quy cách để nhập kho.');
      return;
    }
    if (resolvedLines.some((r) => !isPositiveInteger(r.line.so_luong_nhap))) {
      setError('Số lượng nhập của tất cả dòng hàng phải là số nguyên dương (≥ 1).');
      return;
    }
    if (resolvedLines.some((r) => !isPositiveInteger(r.line.don_gia_nhap))) {
      setError('Đơn giá nhập của tất cả dòng hàng phải là số nguyên dương (≥ 1).');
      return;
    }
    setConfirmSubmit(true);
  };

  const handleConfirmImport = () => {
    const res = importVariantStock({
      ma_phieu: maPhieu,
      nha_cung_cap: nhaCungCap,
      ghi_chu: ghiChu,
      items: resolvedLines.map((r) => r.line),
    });
    setConfirmSubmit(false);
    if (!res.ok) {
      setError(res.error ?? 'Không thể lập phiếu nhập kho');
      return;
    }
    setLines([]);
    setGhiChu('');
    setMaPhieu(buildReceiptCode(stockReceipts.length + 2));
    if (res.receipt) {
      setExpandedReceipt(res.receipt.ma_phieu);
    }
  };

  const handleExportHistory = () => {
    const blob = new Blob([JSON.stringify(stockReceipts, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'phieu_nhap_hang.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${stockReceipts.length} phiếu nhập ra phieu_nhap_hang.json`);
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Nhập hàng hóa vào kho</h1>
          <p className="admin-page-subtitle">
            Lập phiếu nhập theo từng quy cách (SKU) — tồn kho trên bảng <code>quy_cach</code> sẽ được cộng dồn ngay lập tức
          </p>
        </div>
        <div className="admin-page-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={addAllLowStock}>
            <AlertTriangle size={14} /> Nhập nhanh hàng sắp hết ({lowStockCount})
          </button>
          <Link to="/admin/quan-ly-san-pham" className="btn btn-outline btn-sm">
            Danh sách sản phẩm
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span>Tổng quy cách (SKU)</span>
          <strong>{db.quy_cach.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Tổng tồn kho hiện tại</span>
          <strong style={{ color: '#006837' }}>{totalCurrentStock.toLocaleString('vi-VN')}</strong>
        </div>
        <div className="kpi-card">
          <span>Quy cách sắp hết (&lt; 30)</span>
          <strong style={{ color: lowStockCount > 0 ? '#b91c1c' : '#166534' }}>{lowStockCount}</strong>
        </div>
        <div className="kpi-card">
          <span>Phiếu nhập đã lập</span>
          <strong>{stockReceipts.length}</strong>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 10, fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      {/* Main 2-column stock import workspace */}
      <form onSubmit={handleRequestSubmit} className="admin-detail-grid">
        <div className="admin-detail-main">
          {/* 1. Catalog picker */}
          <div className="card admin-card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem' }}>
                  1. Chọn hàng hóa cần nhập ({filteredCatalog.length}/{variantCatalog.length} quy cách)
                </h3>
                <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Nhấn <strong>+ Thêm</strong> để đưa quy cách vào phiếu nhập bên dưới (nhấn lại để cộng thêm +10)
                </p>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${onlyLowStock ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setOnlyLowStock((v) => !v)}
              >
                <AlertTriangle size={13} /> Sắp hết (&lt; 30)
              </button>
            </div>

            <div className="admin-stock-search-row">
              <div className="admin-url-input-wrap" style={{ flex: 1 }}>
                <span className="admin-url-input-icon">
                  <Search size={15} />
                </span>
                <input
                  className="form-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo mã SKU, tên sản phẩm, quy cách, thương hiệu..."
                />
              </div>
              <select
                className="form-select"
                style={{ width: 'auto', minWidth: 165 }}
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

            <div className="admin-stock-picker-list">
              {filteredCatalog.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  Không tìm thấy quy cách sản phẩm phù hợp.
                </div>
              ) : (
                filteredCatalog.map(({ qc, sp }) => {
                  const inDraft = selectedIds.has(qc.ma_quy_cach);
                  const isLow = qc.so_luong_ton < 30;
                  return (
                    <div
                      key={qc.ma_quy_cach}
                      className={`admin-stock-picker-item ${inDraft ? 'is-selected' : ''}`}
                    >
                      <img
                        src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                        alt={`${sp.ten_san_pham} - ${qc.ten_quy_cach}`}
                        onError={handleImageError}
                        className="admin-stock-thumb"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong className="admin-clamp-2" style={{ fontSize: '0.86rem' }}>
                          {sp.ten_san_pham}
                        </strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          <code>{qc.sku}</code> · {qc.ten_quy_cach} · Giá bán: {formatVND(qc.gia_ban)}
                        </div>
                      </div>
                      <div className="admin-stock-picker-right">
                        <span
                          className="badge"
                          style={{
                            background: isLow ? '#fee2e2' : '#f1f5f9',
                            color: isLow ? '#b91c1c' : '#334155',
                          }}
                        >
                          Tồn: {qc.so_luong_ton}
                        </span>
                        <button
                          type="button"
                          className={`btn btn-sm ${inDraft ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => addLine(qc.ma_quy_cach, qc.gia_ban)}
                        >
                          {inDraft ? (
                            <>
                              <Check size={13} /> +10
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

          {/* 2. Active receipt items */}
          <div className="card admin-card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>
                2. Chi tiết phiếu nhập ({resolvedLines.length} dòng · +{totalImportQty.toLocaleString('vi-VN')} SP)
              </h3>
              {resolvedLines.length > 0 && (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setLines([])}>
                  <RotateCcw size={13} /> Xóa hết dòng
                </button>
              )}
            </div>

            {resolvedLines.length === 0 ? (
              <div className="admin-img-empty">
                Chưa có hàng hóa nào trong phiếu nhập. Hãy chọn quy cách ở danh sách phía trên hoặc nhấn{' '}
                <strong>Nhập nhanh hàng sắp hết</strong>.
              </div>
            ) : (
              <>
                <div className="table-wrap admin-desktop-table">
                  <table className="data-table admin-table">
                    <thead>
                      <tr>
                        <th>Sản phẩm &amp; Quy cách</th>
                        <th style={{ textAlign: 'center', width: 96 }}>Tồn → Sau</th>
                        <th style={{ width: 112 }}>SL nhập *</th>
                        <th style={{ width: 136 }}>Đơn giá nhập *</th>
                        <th style={{ textAlign: 'right', width: 120 }}>Thành tiền</th>
                        <th style={{ width: 48 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {resolvedLines.map(({ line, qc, sp }) => (
                        <tr key={qc.ma_quy_cach}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                              <img
                                src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                                alt={sp.ten_san_pham}
                                onError={handleImageError}
                                style={{ width: 38, height: 38, borderRadius: 7, objectFit: 'cover', flexShrink: 0 }}
                              />
                              <div style={{ minWidth: 0 }}>
                                <strong className="admin-clamp-2" style={{ fontSize: '0.84rem' }}>
                                  {sp.ten_san_pham}
                                </strong>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                                  <code>{qc.sku}</code> · {qc.ten_quy_cach}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center', whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                            <span>{qc.so_luong_ton}</span>
                            <span style={{ margin: '0 4px', color: 'var(--text-muted)' }}>→</span>
                            <strong style={{ color: '#006837' }}>
                              {qc.so_luong_ton + (line.so_luong_nhap || 0)}
                            </strong>
                          </td>
                          <td>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[1-9][0-9]*"
                              required
                              placeholder="≥ 1"
                              className="form-input"
                              style={{ padding: '6px 8px', height: 34 }}
                              value={line.so_luong_nhap > 0 ? String(line.so_luong_nhap) : ''}
                              onChange={(e) =>
                                updateLine(qc.ma_quy_cach, {
                                  so_luong_nhap: parsePositiveIntInput(e.target.value),
                                })
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[1-9][0-9]*"
                              required
                              placeholder="≥ 1"
                              className="form-input"
                              style={{ padding: '6px 8px', height: 34 }}
                              value={line.don_gia_nhap > 0 ? String(line.don_gia_nhap) : ''}
                              onChange={(e) =>
                                updateLine(qc.ma_quy_cach, {
                                  don_gia_nhap: parsePositiveIntInput(e.target.value),
                                })
                              }
                            />
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <strong>{formatVND((line.so_luong_nhap || 0) * (line.don_gia_nhap || 0))}</strong>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button
                              type="button"
                              className="admin-icon-btn is-danger"
                              title="Xóa khỏi phiếu"
                              onClick={() => removeLine(qc.ma_quy_cach)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards for Draft Lines */}
                <div className="admin-mobile-cards">
                  {resolvedLines.map(({ line, qc, sp }) => (
                    <div key={qc.ma_quy_cach} className="admin-variant-card">
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <img
                          src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                          alt={sp.ten_san_pham}
                          onError={handleImageError}
                          style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <strong className="admin-clamp-2" style={{ fontSize: '0.86rem' }}>
                            {sp.ten_san_pham}
                          </strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <code>{qc.sku}</code> · {qc.ten_quy_cach}
                          </div>
                          <div style={{ fontSize: '0.76rem', marginTop: 3 }}>
                            Tồn: {qc.so_luong_ton} →{' '}
                            <strong style={{ color: '#006837' }}>
                              {qc.so_luong_ton + (line.so_luong_nhap || 0)}
                            </strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          onClick={() => removeLine(qc.ma_quy_cach)}
                          aria-label="Xóa dòng"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="form-grid-2">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">SL nhập *</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[1-9][0-9]*"
                            required
                            placeholder="≥ 1"
                            className="form-input"
                            value={line.so_luong_nhap > 0 ? String(line.so_luong_nhap) : ''}
                            onChange={(e) =>
                              updateLine(qc.ma_quy_cach, {
                                so_luong_nhap: parsePositiveIntInput(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label">Đơn giá nhập *</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[1-9][0-9]*"
                            required
                            placeholder="≥ 1"
                            className="form-input"
                            value={line.don_gia_nhap > 0 ? String(line.don_gia_nhap) : ''}
                            onChange={(e) =>
                              updateLine(qc.ma_quy_cach, {
                                don_gia_nhap: parsePositiveIntInput(e.target.value),
                              })
                            }
                          />
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Thành tiền</span>
                        <strong style={{ color: 'var(--brand-primary)' }}>
                          {formatVND((line.so_luong_nhap || 0) * (line.don_gia_nhap || 0))}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right sticky receipt info & submit */}
        <div className="admin-sticky-col">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <PackagePlus size={17} color="var(--brand-primary)" /> Thông tin phiếu nhập
            </h3>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Mã phiếu nhập</label>
              <input
                className="form-input"
                value={maPhieu}
                onChange={(e) => setMaPhieu(e.target.value)}
                placeholder="VD: PN20261215-001"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Nhà cung cấp / Nguồn nhập *</label>
              <input
                className="form-input"
                required
                value={nhaCungCap}
                onChange={(e) => setNhaCungCap(e.target.value)}
                placeholder="VD: Nhà máy Yến sào Duy Trang — DT FOOD"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Người lập phiếu</label>
              <input
                className="form-input"
                value={currentAdmin?.ten_dang_nhap ?? 'admin'}
                disabled
                style={{ background: '#f5f6f4', color: 'var(--text-muted)' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Ghi chú (số lô, HSD, chứng từ...)</label>
              <textarea
                className="form-input"
                rows={3}
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                placeholder="VD: Lô sản xuất T12/2026 — kiểm đủ số lượng, nguyên seal..."
              />
            </div>

            <div className="admin-kv-list" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Số quy cách nhập</span>
                <span className="admin-kv-value">{resolvedLines.length} dòng</span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Tổng số lượng nhập</span>
                <span className="admin-kv-value" style={{ color: '#006837' }}>
                  +{totalImportQty.toLocaleString('vi-VN')} SP
                </span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Tổng giá trị phiếu</span>
                <span className="admin-kv-value" style={{ color: '#b91c1c', fontSize: '1rem' }}>
                  {formatVND(totalImportCost)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={resolvedLines.length === 0}
            >
              <PackagePlus size={16} /> XÁC NHẬN NHẬP KHO
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: '100%' }}
              onClick={resetDraft}
            >
              Làm mới phiếu
            </button>
          </div>
        </div>
      </form>

      {/* Receipt History */}
      <div className="card admin-card-pad">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0, fontSize: '1rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <History size={17} color="var(--brand-primary)" /> Lịch sử phiếu nhập hàng ({stockReceipts.length})
          </h3>
          {stockReceipts.length > 0 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportHistory}>
              <Download size={14} /> Xuất lịch sử JSON
            </button>
          )}
        </div>

        {stockReceipts.length === 0 ? (
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Chưa có phiếu nhập hàng nào được lập trong phiên làm việc. Sau khi xác nhận nhập kho, lịch sử phiếu sẽ được lưu tại đây.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {stockReceipts.map((rc) => {
              const isOpen = expandedReceipt === rc.ma_phieu;
              return (
                <div key={rc.ma_phieu} className="admin-receipt-card">
                  <button
                    type="button"
                    className="admin-receipt-head"
                    onClick={() => setExpandedReceipt(isOpen ? null : rc.ma_phieu)}
                    aria-expanded={isOpen}
                  >
                    <div style={{ textAlign: 'left', minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{rc.ma_phieu}</strong>
                        <span className="badge badge-green">+{rc.tong_so_luong} SP</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {rc.chi_tiet.length} quy cách
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {formatDateTime(rc.ngay_nhap)} · NCC: {rc.nha_cung_cap} · Bởi: {rc.nguoi_nhap}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <strong style={{ color: 'var(--brand-primary)', fontSize: '0.92rem' }}>
                        {formatVND(rc.tong_gia_tri)}
                      </strong>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="admin-receipt-body">
                      {rc.ghi_chu && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                          <strong>Ghi chú:</strong> {rc.ghi_chu}
                        </div>
                      )}
                      <div className="table-wrap">
                        <table className="data-table admin-table">
                          <thead>
                            <tr>
                              <th>SKU</th>
                              <th>Sản phẩm &amp; Quy cách</th>
                              <th style={{ textAlign: 'center' }}>SL nhập</th>
                              <th style={{ textAlign: 'center' }}>Tồn trước → sau</th>
                              <th style={{ textAlign: 'right' }}>Đơn giá nhập</th>
                              <th style={{ textAlign: 'right' }}>Thành tiền</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rc.chi_tiet.map((it) => (
                              <tr key={`${rc.ma_phieu}-${it.ma_quy_cach}`}>
                                <td><code>{it.sku}</code></td>
                                <td>
                                  <strong>{it.ten_san_pham}</strong>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    {it.ten_quy_cach}
                                  </div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                  <strong style={{ color: '#006837' }}>+{it.so_luong_nhap}</strong>
                                </td>
                                <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  {it.ton_truoc} → <strong>{it.ton_sau}</strong>
                                </td>
                                <td style={{ textAlign: 'right' }}>{formatVND(it.don_gia_nhap)}</td>
                                <td style={{ textAlign: 'right' }}>
                                  <strong>{formatVND(it.so_luong_nhap * it.don_gia_nhap)}</strong>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmSubmit}
        title="Xác nhận nhập hàng vào kho?"
        description={
          <>
            Phiếu <strong>{maPhieu}</strong> từ <strong>{nhaCungCap}</strong> sẽ cộng thêm{' '}
            <strong>+{totalImportQty.toLocaleString('vi-VN')} sản phẩm</strong> ({resolvedLines.length}{' '}
            quy cách, tổng giá trị <strong>{formatVND(totalImportCost)}</strong>) vào tồn kho hiện tại.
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
