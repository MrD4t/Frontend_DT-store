import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Download, Eye, Plus, RefreshCw, Star, Upload, XCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { TrangThaiDonHang } from '../../types';
import {
  formatDateTime,
  formatVND,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  getVariantPrimaryImage,
  ORDER_STATUS_META,
} from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const { db, updateOrderStatus, showToast } = useStore();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<'ALL' | TrangThaiDonHang>('ALL');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: React.ReactNode;
    confirmLabel: string;
    variant?: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.don_hang.filter((o) => {
      if (statusFilter !== 'ALL' && o.trang_thai !== statusFilter) return false;
      if (
        q &&
        !`${o.ma_tra_cuu} ${o.ten_nguoi_nhan} ${o.so_dien_thoai_nhan}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db.don_hang, statusFilter, search]);

  const countByStatus = (st: TrangThaiDonHang) => db.don_hang.filter((o) => o.trang_thai === st).length;

  const filteredIds = filtered.map((o) => o.ma_don_hang);
  const allFilteredSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selectedIds.includes(id));

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    if (allFilteredSelected) {
      setSelectedIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
    }
  };

  const requestCancelOne = (orderId: number, orderCode: string) => {
    setConfirmState({
      title: 'Hủy đơn hàng?',
      description: (
        <>
          Bạn có chắc chắn muốn hủy đơn hàng <strong>{orderCode}</strong> không? Hệ thống sẽ tự động hoàn lại số lượng tồn kho.
        </>
      ),
      confirmLabel: 'Hủy đơn hàng',
      variant: 'danger',
      onConfirm: () => {
        updateOrderStatus(orderId, 'da_huy');
        setSelectedIds((prev) => prev.filter((id) => id !== orderId));
        setConfirmState(null);
      },
    });
  };

  const requestBulkStatus = (targetStatus: TrangThaiDonHang) => {
    const targets = db.don_hang.filter((o) => {
      if (!selectedIds.includes(o.ma_don_hang)) return false;
      if (targetStatus === 'da_xac_nhan') return o.trang_thai === 'cho_xac_nhan';
      if (targetStatus === 'dang_giao') return o.trang_thai === 'da_xac_nhan';
      if (targetStatus === 'da_huy') {
        return o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy' && o.trang_thai !== 'giao_that_bai';
      }
      return false;
    });

    if (targets.length === 0) {
      showToast('Không có đơn hàng phù hợp trong danh sách đã chọn.');
      return;
    }

    const labelMap: Record<TrangThaiDonHang, string> = {
      cho_xac_nhan: 'Chờ xác nhận',
      da_xac_nhan: 'Xác nhận đơn',
      dang_giao: 'Chuyển Đang giao',
      hoan_tat: 'Hoàn tất',
      giao_that_bai: 'Giao thất bại',
      da_huy: 'Hủy đơn',
    };

    setConfirmState({
      title: `${labelMap[targetStatus]} (${targets.length} đơn)?`,
      description: (
        <>
          Bạn có chắc chắn muốn chuyển <strong>{targets.length} đơn hàng</strong> đã chọn sang trạng thái{' '}
          <strong>{ORDER_STATUS_META[targetStatus].label}</strong> không?
        </>
      ),
      confirmLabel: `${labelMap[targetStatus]} (${targets.length})`,
      variant: targetStatus === 'da_huy' ? 'danger' : 'primary',
      onConfirm: () => {
        targets.forEach((o) => updateOrderStatus(o.ma_don_hang, targetStatus));
        setSelectedIds([]);
        setConfirmState(null);
      },
    });
  };

  const handleExportOrders = () => {
    const listToExport =
      selectedIds.length > 0
        ? filtered.filter((o) => selectedIds.includes(o.ma_don_hang))
        : filtered;
    const blob = new Blob([JSON.stringify(listToExport, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'don_hang.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${listToExport.length} đơn hàng ra don_hang.json`);
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Quản lý đơn hàng ({filtered.length}/{db.don_hang.length})</h1>
          <p className="admin-page-subtitle">Nhấn vào một dòng đơn hàng để xem chi tiết và cập nhật trạng thái</p>
        </div>
        <div className="admin-page-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportOrders}>
            <Download size={14} /> {selectedIds.length > 0 ? `XUẤT ${selectedIds.length} ĐƠN` : 'XUẤT DANH SÁCH'}
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span>Tổng đơn hàng</span>
          <strong>{db.don_hang.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Chờ xác nhận</span>
          <strong>{countByStatus('cho_xac_nhan')}</strong>
        </div>
        <div className="kpi-card">
          <span>Đang giao hàng</span>
          <strong>{countByStatus('dang_giao')}</strong>
        </div>
        <div className="kpi-card">
          <span>Hoàn tất</span>
          <strong>{countByStatus('hoan_tat')}</strong>
        </div>
      </div>

      {/* Filter Pills + Search Bar */}
      <div className="card" style={{ padding: 14, display: 'grid', gap: 10 }}>
        <input
          className="form-input"
          placeholder="Tìm theo mã đơn / SĐT / tên khách hàng..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="admin-status-strip">
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'ALL' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatusFilter('ALL')}
          >
            Tất cả ({db.don_hang.length})
          </button>
          {(Object.keys(ORDER_STATUS_META) as TrangThaiDonHang[]).map((st) => (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setStatusFilter(st)}
            >
              {ORDER_STATUS_META[st].label} ({countByStatus(st)})
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="admin-bulk-bar">
          <strong>Đã chọn {selectedIds.length} đơn hàng</strong>
          <div className="admin-bulk-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => requestBulkStatus('da_xac_nhan')}>
              Xác nhận đã chọn
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => requestBulkStatus('dang_giao')}>
              Chuyển Đang giao
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => requestBulkStatus('da_huy')}>
              Hủy đã chọn
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedIds([])}>
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table admin-table">
          <thead>
            <tr>
              <th style={{ width: 42, textAlign: 'center' }}>
                <input
                  type="checkbox"
                  className="admin-check"
                  checked={allFilteredSelected}
                  onChange={toggleAll}
                  aria-label="Chọn tất cả đơn hàng"
                />
              </th>
              <th style={{ width: 150 }}>Mã đơn</th>
              <th>Khách hàng</th>
              <th className="admin-col-hide-lg" style={{ width: 148 }}>Ngày đặt</th>
              <th style={{ width: 132, textAlign: 'center' }}>Trạng thái</th>
              <th style={{ width: 124, textAlign: 'right' }}>Tổng tiền</th>
              <th style={{ width: 118, textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const meta = ORDER_STATUS_META[o.trang_thai];
              return (
                <tr
                  key={o.ma_don_hang}
                  className="admin-clickable-row"
                  onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                >
                  <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="admin-check"
                      checked={selectedIds.includes(o.ma_don_hang)}
                      onChange={() => toggleOne(o.ma_don_hang)}
                      aria-label={`Chọn đơn ${o.ma_tra_cuu}`}
                    />
                  </td>
                  <td>
                    <strong style={{ whiteSpace: 'nowrap' }}>{o.ma_tra_cuu}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID #{o.ma_don_hang}</div>
                  </td>
                  <td>
                    <strong className="admin-clamp-2">{o.ten_nguoi_nhan}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{o.so_dien_thoai_nhan}</div>
                  </td>
                  <td className="admin-col-hide-lg" style={{ whiteSpace: 'nowrap', fontSize: '0.84rem' }}>{formatDateTime(o.ngay_dat)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <strong>{formatVND(getOrderTotal(db, o))}</strong>
                  </td>
                  <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <div className="admin-action-group">
                      {o.trang_thai === 'cho_xac_nhan' && (
                        <button
                          type="button"
                          className="admin-icon-btn is-primary"
                          title="Xác nhận đơn"
                          aria-label={`Xác nhận đơn ${o.ma_tra_cuu}`}
                          onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                        >
                          <Check size={15} />
                        </button>
                      )}
                      {o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy' && o.trang_thai !== 'giao_that_bai' && (
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          title="Hủy đơn hàng"
                          aria-label={`Hủy đơn ${o.ma_tra_cuu}`}
                          onClick={() => requestCancelOne(o.ma_don_hang, o.ma_tra_cuu)}
                        >
                          <XCircle size={15} />
                        </button>
                      )}
                      <Link
                        to={`/admin/don-hang/${o.ma_don_hang}`}
                        className="admin-icon-btn"
                        title="Xem chi tiết đơn"
                        aria-label={`Xem chi tiết đơn ${o.ma_tra_cuu}`}
                      >
                        <Eye size={15} />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Admin Orders */}
      <div className="admin-mobile-cards">
        <div className="admin-mobile-select-bar">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" className="admin-check" checked={allFilteredSelected} onChange={toggleAll} />
            <span>Chọn tất cả ({filtered.length})</span>
          </label>
          {selectedIds.length > 0 && (
            <span style={{ color: 'var(--brand-primary)' }}>Đã chọn: {selectedIds.length}</span>
          )}
        </div>

        {filtered.map((o) => {
          const meta = ORDER_STATUS_META[o.trang_thai];
          const isSelected = selectedIds.includes(o.ma_don_hang);
          return (
            <div
              key={o.ma_don_hang}
              className="card admin-clickable-row"
              onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
              style={{
                padding: 14,
                display: 'grid',
                gap: 8,
                borderColor: isSelected ? 'var(--brand-primary)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <label
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    className="admin-check"
                    checked={isSelected}
                    onChange={() => toggleOne(o.ma_don_hang)}
                  />
                  <strong>{o.ma_tra_cuu}</strong>
                </label>
                <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                  {meta.label}
                </span>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <strong style={{ color: 'var(--text-main)' }}>{o.ten_nguoi_nhan}</strong> · {o.so_dien_thoai_nhan}
                <div>{formatDateTime(o.ngay_dat)}</div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tổng tiền</span>
                <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(getOrderTotal(db, o))}</strong>
              </div>
              <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                {o.trang_thai === 'cho_xac_nhan' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                  >
                    Xác nhận
                  </button>
                )}
                {o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy' && o.trang_thai !== 'giao_that_bai' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => requestCancelOne(o.ma_don_hang, o.ma_tra_cuu)}
                  >
                    Hủy
                  </button>
                )}
                <Link to={`/admin/don-hang/${o.ma_don_hang}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                  Chi tiết
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        variant={confirmState?.variant}
        onConfirm={() => confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};

export const AdminOrderDetailPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { db, updateOrderStatus } = useStore();
  const order = db.don_hang.find(
    (d) => String(d.ma_don_hang) === orderId || d.ma_tra_cuu === orderId
  );
  const [selectedStatus, setSelectedStatus] = useState<TrangThaiDonHang>(
    order?.trang_thai ?? 'cho_xac_nhan'
  );
  const [failReason, setFailReason] = useState(order?.ly_do_giao_that_bai ?? '');
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.trang_thai);
      setFailReason(order.ly_do_giao_that_bai ?? '');
    }
  }, [order?.ma_don_hang, order?.trang_thai, order?.ly_do_giao_that_bai]);

  if (!order) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h3>Không tìm thấy đơn hàng #{orderId}</h3>
        <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  const items = getOrderItems(db, order.ma_don_hang);
  const meta = ORDER_STATUS_META[order.trang_thai];

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div className="admin-page-head-left">
          <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
            ← QUAY LẠI
          </Link>
          <h1>Đơn hàng #{order.ma_tra_cuu}</h1>
          <span className="badge" style={{ background: meta.bg, color: meta.color }}>
            {meta.label}
          </span>
        </div>

        <div className="admin-page-actions">
          {order.trang_thai === 'cho_xac_nhan' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setSelectedStatus('da_xac_nhan');
                updateOrderStatus(order.ma_don_hang, 'da_xac_nhan');
              }}
            >
              XÁC NHẬN ĐƠN
            </button>
          )}
          {order.trang_thai !== 'hoan_tat' && order.trang_thai !== 'da_huy' && order.trang_thai !== 'giao_that_bai' && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setConfirmCancel(true)}
            >
              HỦY ĐƠN
            </button>
          )}
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Tiến trình đơn hàng</h3>
            {order.trang_thai === 'da_huy' ? (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#991b1b',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
              >
                Đơn hàng này đã bị hủy. Số lượng sản phẩm đã được hoàn lại vào tồn kho
                {order.hoan_kho_luc ? ` lúc ${formatDateTime(order.hoan_kho_luc)}` : ''}.
              </div>
            ) : order.trang_thai === 'giao_that_bai' ? (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: '#fff7ed',
                  border: '1px solid #fed7aa',
                  color: '#c2410c',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  display: 'grid',
                  gap: 4,
                }}
              >
                <span>
                  Đơn hàng giao thất bại lúc {formatDateTime(order.giao_that_bai_luc)}. Hàng đã được hoàn kho
                  {order.hoan_kho_luc ? ` lúc ${formatDateTime(order.hoan_kho_luc)}` : ''}.
                </span>
                {order.ly_do_giao_that_bai && (
                  <span style={{ fontWeight: 500 }}>Lý do: {order.ly_do_giao_that_bai}</span>
                )}
              </div>
            ) : (
              (() => {
                const steps: { key: TrangThaiDonHang; label: string; sub: string }[] = [
                  { key: 'cho_xac_nhan', label: 'Chờ xác nhận', sub: 'Tiếp nhận đơn' },
                  { key: 'da_xac_nhan', label: 'Đã xác nhận', sub: 'Chuẩn bị hàng' },
                  { key: 'dang_giao', label: 'Đang giao', sub: 'Đơn vị vận chuyển' },
                  { key: 'hoan_tat', label: 'Hoàn tất', sub: 'Đã giao & thu COD' },
                ];
                const currentIdx = steps.findIndex((s) => s.key === order.trang_thai);
                return (
                  <div className="admin-order-steps">
                    {steps.map((st, idx) => {
                      const cls =
                        idx < currentIdx
                          ? 'admin-order-step is-done'
                          : idx === currentIdx
                            ? 'admin-order-step is-current'
                            : 'admin-order-step';
                      return (
                        <div key={st.key} className={cls}>
                          <span>Bước {idx + 1}</span>
                          <strong>{st.label}</strong>
                          <span style={{ opacity: 0.82 }}>{st.sub}</span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()
            )}
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>
              Danh sách sản phẩm trong đơn ({items.length})
            </h3>
            <div className="table-wrap admin-desktop-table">
              <table className="data-table admin-table">
                <thead>
                  <tr>
                    <th>Sản phẩm &amp; Quy cách</th>
                    <th>SKU</th>
                    <th style={{ textAlign: 'right' }}>Đơn giá</th>
                    <th style={{ textAlign: 'center' }}>SL</th>
                    <th style={{ textAlign: 'right' }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => {
                    const qc = db.quy_cach.find((q) => q.ma_quy_cach === it.ma_quy_cach);
                    return (
                      <tr key={`${it.ma_don_hang}-${it.ma_quy_cach}`}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <img
                              src={getVariantPrimaryImage(db, it.ma_quy_cach)}
                              alt={it.ten_san_pham_luc_dat}
                              style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                            />
                            <div>
                              <strong>{it.ten_san_pham_luc_dat}</strong>
                              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                                Quy cách: {it.ten_quy_cach_luc_dat}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <code>{qc?.sku ?? `QC#${it.ma_quy_cach}`}</code>
                        </td>
                        <td style={{ textAlign: 'right' }}>{formatVND(it.don_gia_luc_dat)}</td>
                        <td style={{ textAlign: 'center' }}>{it.so_luong}</td>
                        <td style={{ textAlign: 'right' }}>
                          <strong>{formatVND(it.don_gia_luc_dat * it.so_luong)}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="admin-mobile-cards">
              {items.map((it) => (
                <div
                  key={`${it.ma_don_hang}-${it.ma_quy_cach}`}
                  style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'center',
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <img
                    src={getVariantPrimaryImage(db, it.ma_quy_cach)}
                    alt={it.ten_san_pham_luc_dat}
                    style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: '0.86rem', lineHeight: 1.3 }}>
                      {it.ten_san_pham_luc_dat}
                    </strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {it.ten_quy_cach_luc_dat}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatVND(it.don_gia_luc_dat)} × {it.so_luong}
                    </div>
                  </div>
                  <strong style={{ fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                    {formatVND(it.don_gia_luc_dat * it.so_luong)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="admin-order-summary-totals">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tạm tính</span>
                <strong>{formatVND(getOrderSubtotal(db, order.ma_don_hang))}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Phí vận chuyển</span>
                <strong>{formatVND(order.phi_giao_hang)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.08rem', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                <strong>Tổng cộng</strong>
                <strong style={{ color: '#006837' }}>{formatVND(getOrderTotal(db, order))}</strong>
              </div>
            </div>
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Thông tin người nhận &amp; Giao hàng</h3>
            <div className="admin-kv-list">
              <div className="admin-kv-row">
                <span className="admin-kv-label">Người nhận</span>
                <span className="admin-kv-value">{order.ten_nguoi_nhan}</span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Số điện thoại</span>
                <span className="admin-kv-value"><code>{order.so_dien_thoai_nhan}</code></span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Ngày đặt hàng</span>
                <span className="admin-kv-value">{formatDateTime(order.ngay_dat)}</span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Địa chỉ giao hàng</span>
                <span className="admin-kv-value">{order.dia_chi_giao}</span>
              </div>
            </div>
            <div style={{ padding: 10, borderRadius: 8, border: '1px dashed var(--border)', background: '#fafafa', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              <strong style={{ color: 'var(--text-main)' }}>Ghi chú khách:</strong> {order.ghi_chu || 'Không có ghi chú'}
            </div>
          </div>
        </div>

        <div className="admin-sticky-col">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Cập nhật trạng thái đơn</h3>
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as TrangThaiDonHang)}
            >
              {(Object.keys(ORDER_STATUS_META) as TrangThaiDonHang[]).map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st].label}
                </option>
              ))}
            </select>
            {selectedStatus === 'giao_that_bai' && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Lý do giao thất bại</label>
                <input
                  className="form-input"
                  placeholder="VD: Khách không nghe máy / Sai địa chỉ..."
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                />
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                if (selectedStatus === 'da_huy' && order.trang_thai !== 'da_huy') {
                  setConfirmCancel(true);
                } else {
                  updateOrderStatus(order.ma_don_hang, selectedStatus, failReason);
                }
              }}
            >
              LƯU TRẠNG THÁI
            </button>
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Thanh toán &amp; Đối soát</h3>
            <div className="admin-kv-list">
              <div className="admin-kv-row">
                <span className="admin-kv-label">Mã tra cứu</span>
                <span className="admin-kv-value"><code>{order.ma_tra_cuu}</code></span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Tổng giá trị đơn</span>
                <span className="admin-kv-value" style={{ color: '#006837' }}>
                  {formatVND(getOrderTotal(db, order))}
                </span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Thu COD lúc</span>
                <span className="admin-kv-value">{formatDateTime(order.thu_cod_luc)}</span>
              </div>
              {order.giao_that_bai_luc && (
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Giao thất bại lúc</span>
                  <span className="admin-kv-value">{formatDateTime(order.giao_that_bai_luc)}</span>
                </div>
              )}
              {order.ly_do_giao_that_bai && (
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Lý do thất bại</span>
                  <span className="admin-kv-value">{order.ly_do_giao_that_bai}</span>
                </div>
              )}
              {order.hoan_kho_luc && (
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Hoàn kho lúc</span>
                  <span className="admin-kv-value">{formatDateTime(order.hoan_kho_luc)}</span>
                </div>
              )}
            </div>
            {order.ma_khach_hang && (
              <div>
                <Link to={`/admin/khach-hang/${order.ma_khach_hang}`} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                  Xem hồ sơ khách #{order.ma_khach_hang}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog
        open={confirmCancel}
        title="Hủy đơn hàng?"
        description={
          <>
            Bạn có chắc chắn muốn hủy đơn hàng <strong>#{order.ma_tra_cuu}</strong> không? Hệ thống sẽ tự động hoàn lại số lượng tồn kho.
          </>
        }
        confirmLabel="Hủy đơn hàng"
        variant="danger"
        onConfirm={() => {
          setSelectedStatus('da_huy');
          updateOrderStatus(order.ma_don_hang, 'da_huy');
          setConfirmCancel(false);
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { db } = useStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.khach_hang;
    return db.khach_hang.filter((k) =>
      `${k.ma_khach_hang} ${k.ho_ten ?? ''} ${k.so_dien_thoai} ${k.email ?? ''} ${k.dia_chi ?? ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [db.khach_hang, search]);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Quản lý khách hàng ({filteredCustomers.length}/{db.khach_hang.length})</h1>
          <p className="admin-page-subtitle">Nhấn vào một khách hàng để xem hồ sơ chi tiết và lịch sử đơn hàng</p>
        </div>
      </div>

      <div className="card" style={{ padding: 14 }}>
        <input
          className="form-input"
          placeholder="Tìm theo tên, SĐT, email hoặc địa chỉ khách hàng..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table admin-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Mã KH</th>
              <th style={{ width: 175 }}>Họ tên</th>
              <th style={{ width: 124 }}>Số điện thoại</th>
              <th className="admin-col-hide-lg" style={{ width: 150 }}>Xác minh OTP lúc</th>
              <th className="admin-col-hide-lg" style={{ width: 185 }}>Email</th>
              <th>Địa chỉ</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((k) => (
              <tr
                key={k.ma_khach_hang}
                className="admin-clickable-row"
                onClick={() => navigate(`/admin/khach-hang/${k.ma_khach_hang}`)}
              >
                <td><strong>#{k.ma_khach_hang}</strong></td>
                <td><strong className="admin-clamp-2">{k.ho_ten || '—'}</strong></td>
                <td style={{ whiteSpace: 'nowrap' }}><code>{k.so_dien_thoai}</code></td>
                <td className="admin-col-hide-lg" style={{ whiteSpace: 'nowrap', fontSize: '0.84rem' }}>{formatDateTime(k.xac_minh_so_dien_thoai_luc)}</td>
                <td className="admin-col-hide-lg" style={{ fontSize: '0.84rem', wordBreak: 'break-word' }}>{k.email || '—'}</td>
                <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <div className="admin-clamp-2">{k.dia_chi || '—'}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Customers */}
      <div className="admin-mobile-cards">
        {filteredCustomers.map((k) => (
          <div
            key={k.ma_khach_hang}
            className="card admin-clickable-row"
            onClick={() => navigate(`/admin/khach-hang/${k.ma_khach_hang}`)}
            style={{ padding: 14, display: 'grid', gap: 6, fontSize: '0.84rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: '0.92rem' }}>{k.ho_ten || 'Khách hàng'}</strong>
              <span className="badge badge-green">#{k.ma_khach_hang}</span>
            </div>
            <div>SĐT: <code>{k.so_dien_thoai}</code></div>
            {k.email && <div style={{ color: 'var(--text-muted)' }}>Email: {k.email}</div>}
            {k.dia_chi && <div style={{ color: 'var(--text-muted)' }} className="admin-clamp-2">Địa chỉ: {k.dia_chi}</div>}
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              Xác minh OTP: {formatDateTime(k.xac_minh_so_dien_thoai_luc)}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0 }}>Lịch sử xác thực OTP ({db.xac_thuc_otp.length})</h3>
        <div className="table-wrap admin-desktop-table">
          <table className="data-table admin-table">
            <thead>
              <tr>
                <th>SĐT</th>
                <th>Mã yêu cầu</th>
                <th>Tạo lúc (Unix)</th>
                <th>Hết hạn lúc</th>
                <th style={{ textAlign: 'center' }}>Số lần thử</th>
                <th>Đã dùng lúc</th>
              </tr>
            </thead>
            <tbody>
              {db.xac_thuc_otp.map((otp) => (
                <tr key={otp.so_dien_thoai}>
                  <td style={{ whiteSpace: 'nowrap' }}><code>{otp.so_dien_thoai}</code></td>
                  <td><code>{otp.ma_yeu_cau}</code></td>
                  <td>{otp.tao_luc}</td>
                  <td>{otp.het_han_luc}</td>
                  <td style={{ textAlign: 'center' }}>{otp.so_lan_thu}</td>
                  <td>{otp.da_dung_luc ?? 'Chưa dùng'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-mobile-cards">
          {db.xac_thuc_otp.map((otp) => (
            <div
              key={otp.so_dien_thoai}
              style={{
                padding: 12,
                borderRadius: 10,
                border: '1px solid var(--border)',
                display: 'grid',
                gap: 4,
                fontSize: '0.8rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <code>{otp.so_dien_thoai}</code>
                <span className="badge" style={{ background: '#f1f5f9', color: '#334155' }}>
                  Thử: {otp.so_lan_thu}
                </span>
              </div>
              <div style={{ color: 'var(--text-muted)', wordBreak: 'break-all' }}>
                Mã YC: <code>{otp.ma_yeu_cau}</code>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                Đã dùng: {otp.da_dung_luc ?? 'Chưa dùng'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminCustomerDetailPage: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { db } = useStore();

  const customer = db.khach_hang.find((k) => String(k.ma_khach_hang) === customerId);

  if (!customer) {
    return (
      <div className="card" style={{ padding: 24, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0 }}>Không tìm thấy khách hàng #{customerId}</h3>
        <div>
          <Link to="/admin/khach-hang" className="btn btn-outline btn-sm">
            ← Quay lại danh sách khách hàng
          </Link>
        </div>
      </div>
    );
  }

  const orders = db.don_hang.filter(
    (o) => o.ma_khach_hang === customer.ma_khach_hang || o.so_dien_thoai_nhan === customer.so_dien_thoai
  );
  const totalSpent = orders
    .filter((o) => o.trang_thai !== 'da_huy' && o.trang_thai !== 'giao_that_bai')
    .reduce((sum, o) => sum + getOrderTotal(db, o), 0);
  const otpRecord = db.xac_thuc_otp.find((x) => x.so_dien_thoai === customer.so_dien_thoai);
  const customerReviews = db.danh_gia_san_pham.filter(
    (r) => r.ma_khach_hang === customer.ma_khach_hang
  );

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div className="admin-page-head-left">
          <Link to="/admin/khach-hang" className="btn btn-outline btn-sm">
            ← QUAY LẠI
          </Link>
          <h1>{customer.ho_ten || 'Khách hàng'}</h1>
          <span className="badge badge-green">KH #{customer.ma_khach_hang}</span>
        </div>
      </div>

      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        <div className="kpi-card">
          <span>Số điện thoại</span>
          <strong style={{ fontSize: '1.15rem' }}>{customer.so_dien_thoai}</strong>
        </div>
        <div className="kpi-card">
          <span>Tổng đơn hàng</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Tổng chi tiêu</span>
          <strong style={{ fontSize: '1.15rem' }}>{formatVND(totalSpent)}</strong>
        </div>
        <div className="kpi-card">
          <span>Xác minh OTP</span>
          <strong style={{ fontSize: '0.95rem' }}>{formatDateTime(customer.xac_minh_so_dien_thoai_luc)}</strong>
        </div>
      </div>

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Đơn hàng của khách ({orders.length})</h3>
            {orders.length === 0 ? (
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Khách hàng này chưa có đơn hàng nào.
              </div>
            ) : (
              <>
                <div className="table-wrap admin-desktop-table">
                  <table className="data-table admin-table">
                    <thead>
                      <tr>
                        <th>Mã đơn</th>
                        <th>Ngày đặt</th>
                        <th style={{ textAlign: 'center' }}>Trạng thái</th>
                        <th style={{ textAlign: 'right' }}>Tổng tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => {
                        const meta = ORDER_STATUS_META[o.trang_thai];
                        return (
                          <tr
                            key={o.ma_don_hang}
                            className="admin-clickable-row"
                            onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                          >
                            <td><strong>{o.ma_tra_cuu}</strong></td>
                            <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem' }}>{formatDateTime(o.ngay_dat)}</td>
                            <td style={{ textAlign: 'center' }}>
                              <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                                {meta.label}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <strong>{formatVND(getOrderTotal(db, o))}</strong>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="admin-mobile-cards">
                  {orders.map((o) => {
                    const meta = ORDER_STATUS_META[o.trang_thai];
                    return (
                      <div
                        key={o.ma_don_hang}
                        className="card admin-clickable-row"
                        onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                        style={{ padding: 12, display: 'grid', gap: 6, fontSize: '0.84rem' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <strong>{o.ma_tra_cuu}</strong>
                          <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                            {meta.label}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                          <span>{formatDateTime(o.ngay_dat)}</span>
                          <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(getOrderTotal(db, o))}</strong>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>
              Đánh giá sản phẩm của khách ({customerReviews.length})
            </h3>
            {customerReviews.length === 0 ? (
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Khách hàng này chưa gửi đánh giá sản phẩm nào.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 10 }}>
                {customerReviews.map((rv) => {
                  const sp = db.san_pham.find((p) => p.ma_san_pham === rv.ma_san_pham);
                  return (
                    <div
                      key={rv.ma_danh_gia}
                      className="card admin-clickable-row"
                      onClick={() => sp && navigate(`/admin/quan-ly-san-pham/${sp.ma_san_pham}`)}
                      style={{ padding: 12, display: 'grid', gap: 6 }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.88rem' }}>
                          {sp ? sp.ten_san_pham : `Sản phẩm #${rv.ma_san_pham}`}
                        </strong>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: '#d97706', fontSize: '0.82rem', fontWeight: 700 }}>
                          {Array.from({ length: rv.so_sao }).map((_, i) => (
                            <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
                          ))}
                          <span style={{ marginLeft: 4 }}>{rv.so_sao}/5</span>
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-body)', lineHeight: 1.45 }}>
                        {rv.binh_luan}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(rv.ngay_tao)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="admin-sticky-col">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Thông tin hồ sơ</h3>
            <div className="admin-kv-list">
              <div className="admin-kv-row">
                <span className="admin-kv-label">Họ tên</span>
                <span className="admin-kv-value">{customer.ho_ten || '—'}</span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Số điện thoại</span>
                <span className="admin-kv-value"><code>{customer.so_dien_thoai}</code></span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Email</span>
                <span className="admin-kv-value">{customer.email || '—'}</span>
              </div>
              <div className="admin-kv-row">
                <span className="admin-kv-label">Địa chỉ</span>
                <span className="admin-kv-value">{customer.dia_chi || '—'}</span>
              </div>
            </div>
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Bản ghi OTP gần nhất</h3>
            {otpRecord ? (
              <div className="admin-kv-list">
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Mã yêu cầu</span>
                  <span className="admin-kv-value"><code>{otpRecord.ma_yeu_cau}</code></span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Số lần thử</span>
                  <span className="admin-kv-value">{otpRecord.so_lan_thu}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Tạo lúc (Unix)</span>
                  <span className="admin-kv-value">{otpRecord.tao_luc}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Đã dùng lúc</span>
                  <span className="admin-kv-value">{otpRecord.da_dung_luc ?? 'Chưa dùng'}</span>
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Không có bản ghi OTP hiện hành.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminAccountsPage: React.FC = () => {
  const { db } = useStore();
  const navigate = useNavigate();

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="admin-page-head">
        <div>
          <h1>Quản lý quản trị viên ({db.quan_tri_vien.length})</h1>
          <p className="admin-page-subtitle">Nhấn vào một dòng để xem thông tin tài khoản hoặc thêm quản trị viên mới</p>
        </div>
        <div className="admin-page-actions">
          <Link to="/admin/quan-tri-vien/them" className="btn btn-primary btn-sm">
            <Plus size={15} /> THÊM QUẢN TRỊ VIÊN
          </Link>
        </div>
      </div>

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table admin-table">
          <thead>
            <tr>
              <th style={{ width: 90 }}>Mã QTV</th>
              <th>Tên đăng nhập</th>
              <th style={{ width: 160, textAlign: 'center' }}>Trạng thái</th>
              <th style={{ width: 180 }}>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {db.quan_tri_vien.map((q) => (
              <tr
                key={q.ma_quan_tri_vien}
                className="admin-clickable-row"
                onClick={() => navigate(`/admin/quan-tri-vien/${q.ma_quan_tri_vien}`)}
              >
                <td><strong>#{q.ma_quan_tri_vien}</strong></td>
                <td><strong>{q.ten_dang_nhap}</strong></td>
                <td style={{ textAlign: 'center' }}>
                  <span
                    className="badge"
                    style={{
                      background: q.dang_hoat_dong === 1 ? '#dcfce7' : '#fee2e2',
                      color: q.dang_hoat_dong === 1 ? '#166534' : '#991b1b',
                    }}
                  >
                    {q.dang_hoat_dong === 1 ? 'Đang hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td style={{ whiteSpace: 'nowrap', fontSize: '0.84rem' }}>{formatDateTime(q.ngay_tao)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Admin Accounts */}
      <div className="admin-mobile-cards">
        {db.quan_tri_vien.map((q) => (
          <div
            key={q.ma_quan_tri_vien}
            className="card admin-clickable-row"
            onClick={() => navigate(`/admin/quan-tri-vien/${q.ma_quan_tri_vien}`)}
            style={{ padding: 14, display: 'grid', gap: 6 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong>{q.ten_dang_nhap}</strong>
              <span
                className="badge"
                style={{
                  background: q.dang_hoat_dong === 1 ? '#dcfce7' : '#fee2e2',
                  color: q.dang_hoat_dong === 1 ? '#166534' : '#991b1b',
                }}
              >
                {q.dang_hoat_dong === 1 ? 'Đang hoạt động' : 'Đã khóa'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              #{q.ma_quan_tri_vien} · Tạo lúc: {formatDateTime(q.ngay_tao)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminAccountFormPage: React.FC = () => {
  const { adminId } = useParams<{ adminId: string }>();
  const navigate = useNavigate();
  const { db, currentAdmin, addAdminAccount, showToast } = useStore();
  const existing = adminId
    ? db.quan_tri_vien.find((q) => String(q.ma_quan_tri_vien) === adminId)
    : undefined;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const activeCount = db.quan_tri_vien.filter((q) => q.dang_hoat_dong === 1).length;
  const adminModules = [
    'Tổng quan & Thống kê',
    'Quản lý sản phẩm',
    'Nhập hàng hóa',
    'Quản lý danh mục',
    'Quản lý banner',
    'Quản lý khuyến mãi',
    'Quản lý đơn hàng',
    'Quản lý khách hàng',
    'Quản lý quản trị viên',
    'Quản trị Database JSON',
  ];

  if (adminId) {
    if (!existing) {
      return (
        <div className="card" style={{ padding: 24, display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0 }}>Không tìm thấy quản trị viên #{adminId}</h3>
          <div>
            <Link to="/admin/quan-tri-vien" className="btn btn-outline btn-sm">
              ← Quay lại danh sách quản trị viên
            </Link>
          </div>
        </div>
      );
    }

    const otherAdmins = db.quan_tri_vien.filter(
      (q) => q.ma_quan_tri_vien !== existing.ma_quan_tri_vien
    );

    return (
      <div className="admin-page">
        <div className="admin-page-head">
          <div className="admin-page-head-left">
            <Link to="/admin/quan-tri-vien" className="btn btn-outline btn-sm">
              ← QUAY LẠI
            </Link>
            <div>
              <h1>Chi tiết quản trị viên #{existing.ma_quan_tri_vien}</h1>
              <p className="admin-page-subtitle">Tài khoản: {existing.ten_dang_nhap}</p>
            </div>
          </div>
          <div className="admin-page-actions">
            <Link to="/admin/quan-tri-vien/them" className="btn btn-primary btn-sm">
              <Plus size={14} /> Thêm quản trị viên
            </Link>
          </div>
        </div>

        <div className="admin-detail-grid">
          <div className="admin-detail-main">
            <div className="card admin-card-pad">
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Thông tin tài khoản quản trị</h3>
              <div className="admin-kv-list">
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Mã quản trị viên</span>
                  <span className="admin-kv-value">#{existing.ma_quan_tri_vien}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Tên đăng nhập</span>
                  <span className="admin-kv-value"><code>{existing.ten_dang_nhap}</code></span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Trạng thái</span>
                  <span className="admin-kv-value">
                    <span
                      className="badge"
                      style={{
                        background: existing.dang_hoat_dong === 1 ? '#dcfce7' : '#fee2e2',
                        color: existing.dang_hoat_dong === 1 ? '#166534' : '#991b1b',
                      }}
                    >
                      {existing.dang_hoat_dong === 1 ? 'Đang hoạt động' : 'Đã khóa'}
                    </span>
                  </span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Ngày tạo tài khoản</span>
                  <span className="admin-kv-value">{formatDateTime(existing.ngay_tao)}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Phiên hiện tại</span>
                  <span className="admin-kv-value">
                    {currentAdmin?.ma_quan_tri_vien === existing.ma_quan_tri_vien
                      ? 'Đang đăng nhập trên thiết bị này'
                      : 'Tài khoản quản trị khác'}
                  </span>
                </div>
              </div>
            </div>

            <div className="card admin-card-pad">
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Phân hệ quản trị được cấp quyền</h3>
              <div className="admin-perm-grid">
                {adminModules.map((mod) => (
                  <div key={mod} className="admin-perm-item">
                    <span className="admin-perm-dot" />
                    <span>{mod}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="admin-sticky-col">
            <div className="card admin-card-pad">
              <h3 style={{ margin: 0, fontSize: '1rem' }}>Tổng quan quản trị hệ thống</h3>
              <div className="admin-kv-list">
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Tổng tài khoản QTV</span>
                  <span className="admin-kv-value">{db.quan_tri_vien.length}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Đang hoạt động</span>
                  <span className="admin-kv-value">{activeCount}</span>
                </div>
                <div className="admin-kv-row">
                  <span className="admin-kv-label">Đang đăng nhập</span>
                  <span className="admin-kv-value">{currentAdmin?.ten_dang_nhap || '—'}</span>
                </div>
              </div>
            </div>

            <div className="card admin-card-pad">
              <h3 style={{ margin: 0, fontSize: '1rem' }}>
                Tài khoản quản trị khác ({otherAdmins.length})
              </h3>
              {otherAdmins.length === 0 ? (
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Chưa có tài khoản quản trị nào khác.
                </div>
              ) : (
                <div className="admin-mini-list">
                  {otherAdmins.map((q) => (
                    <Link
                      key={q.ma_quan_tri_vien}
                      to={`/admin/quan-tri-vien/${q.ma_quan_tri_vien}`}
                      className="admin-mini-item"
                    >
                      <div>
                        <strong>{q.ten_dang_nhap}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          Tạo ngày {formatDateTime(q.ngay_tao)}
                        </div>
                      </div>
                      <span className="badge badge-green">#{q.ma_quan_tri_vien}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAdminAccount(username, password);
    if (!res.ok && res.error) {
      showToast(res.error);
      return;
    }
    navigate('/admin/quan-tri-vien');
  };

  return (
    <form onSubmit={handleSubmit} className="admin-page">
      <div className="admin-page-head">
        <div className="admin-page-head-left">
          <Link to="/admin/quan-tri-vien" className="btn btn-outline btn-sm">
            ← QUAY LẠI
          </Link>
          <h1>Thêm quản trị viên mới</h1>
        </div>
        <div className="admin-page-actions">
          <button type="submit" className="btn btn-primary btn-sm">
            TẠO TÀI KHOẢN
          </button>
        </div>
      </div>

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Thông tin tài khoản mới</h3>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tên đăng nhập *</label>
              <input
                className="form-input"
                required
                placeholder="Ví dụ: quan_tri_kho"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Mật khẩu *</label>
              <input
                type="password"
                className="form-input"
                required
                placeholder="Nhập mật khẩu đăng nhập"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Phân hệ mặc định sau khi tạo</h3>
            <div className="admin-perm-grid">
              {adminModules.map((mod) => (
                <div key={mod} className="admin-perm-item">
                  <span className="admin-perm-dot" />
                  <span>{mod}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-sticky-col">
          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Lưu ý tạo tài khoản</h3>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              Tên đăng nhập không được trùng với tài khoản đã tồn tại, viết liền không dấu. Tài khoản mới sẽ ở trạng thái hoạt động ngay sau khi tạo.
            </div>
          </div>

          <div className="card admin-card-pad">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>
              Tài khoản hiện có ({db.quan_tri_vien.length})
            </h3>
            <div className="admin-mini-list">
              {db.quan_tri_vien.map((q) => (
                <Link
                  key={q.ma_quan_tri_vien}
                  to={`/admin/quan-tri-vien/${q.ma_quan_tri_vien}`}
                  className="admin-mini-item"
                >
                  <div>
                    <strong>{q.ten_dang_nhap}</strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(q.ngay_tao)}
                    </div>
                  </div>
                  <span className="badge badge-green">#{q.ma_quan_tri_vien}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export const AdminJsonDatabasePage: React.FC = () => {
  const { db, dataSource, exportDatabaseJson, importDatabaseJson, reloadFromJson } = useStore();
  const [rawJson, setRawJson] = useState(() => exportDatabaseJson());
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState<null | 'apply' | 'reset'>(null);

  const handleDownload = () => {
    const blob = new Blob([exportDatabaseJson()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'database.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      setRawJson(text);
      const res = importDatabaseJson(text);
      if (!res.ok && res.error) setError(res.error);
      else setError('');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const executeConfirmedAction = async () => {
    if (confirmAction === 'apply') {
      setError('');
      const res = importDatabaseJson(rawJson);
      if (!res.ok && res.error) setError(res.error);
    } else if (confirmAction === 'reset') {
      await reloadFromJson();
      setRawJson(exportDatabaseJson());
      setError('');
    }
    setConfirmAction(null);
  };

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Database JSON ({Object.keys(db).length} bảng nghiệp vụ)</h1>
          <p className="admin-page-subtitle">
            Nguồn hiện tại: <strong>{dataSource}</strong> — Mọi thay đổi JSON sẽ lập tức sinh lại toàn bộ giao diện.
          </p>
        </div>
        <div className="admin-page-actions">
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Nạp file .json
            <input type="file" accept=".json,application/json" hidden onChange={handleFileUpload} />
          </label>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleDownload}>
            <Download size={15} /> Tải database.json
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmAction('reset')}
          >
            <RefreshCw size={15} /> Reset từ /database.json
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {Object.entries(db).map(([table, rows]) => (
          <span key={table} className="badge" style={{ background: '#f1f5f9', color: '#0f172a' }}>
            {table}: <strong>{rows.length}</strong>
          </span>
        ))}
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8 }}>{error}</div>
      )}

      <div className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
        <textarea
          className="form-input"
          rows={20}
          style={{ fontFamily: 'Consolas, monospace', fontSize: '0.82rem', lineHeight: 1.5 }}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={() => setConfirmAction('apply')}>
            Áp dụng JSON &amp; Sinh lại giao diện
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setRawJson(exportDatabaseJson())}
          >
            Đồng bộ JSON hiện tại
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'reset' ? 'Reset toàn bộ dữ liệu?' : 'Áp dụng dữ liệu JSON mới?'}
        description={
          confirmAction === 'reset'
            ? 'Toàn bộ thay đổi lưu trên trình duyệt sẽ bị ghi đè và khôi phục về file /database.json gốc.'
            : 'Dữ liệu JSON đang chỉnh sửa sẽ ghi đè toàn bộ dữ liệu cửa hàng hiện tại.'
        }
        confirmLabel={confirmAction === 'reset' ? 'Reset dữ liệu' : 'Áp dụng JSON'}
        variant={confirmAction === 'reset' ? 'danger' : 'primary'}
        onConfirm={() => void executeConfirmedAction()}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
