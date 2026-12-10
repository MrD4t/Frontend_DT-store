import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, RefreshCw, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { TrangThaiDonHang } from '../../types';
import {
  formatDateTime,
  formatVND,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  getPrimaryImage,
  ORDER_STATUS_META,
} from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const { db, updateOrderStatus, showToast } = useStore();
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
      if (targetStatus === 'da_huy') return o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy';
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
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
          Quản lý đơn hàng ({filtered.length}/{db.don_hang.length})
        </h1>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleExportOrders}>
          <Download size={14} /> {selectedIds.length > 0 ? `XUẤT ${selectedIds.length} ĐƠN` : 'XUẤT DANH SÁCH'}
        </button>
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
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 40, textAlign: 'center' }}>
                <input
                  type="checkbox"
                  className="admin-check"
                  checked={allFilteredSelected}
                  onChange={toggleAll}
                  aria-label="Chọn tất cả đơn hàng"
                />
              </th>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Ngày đặt</th>
              <th style={{ textAlign: 'center' }}>Trạng thái</th>
              <th style={{ textAlign: 'right' }}>Tổng tiền</th>
              <th style={{ textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => {
              const meta = ORDER_STATUS_META[o.trang_thai];
              return (
                <tr key={o.ma_don_hang}>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      className="admin-check"
                      checked={selectedIds.includes(o.ma_don_hang)}
                      onChange={() => toggleOne(o.ma_don_hang)}
                      aria-label={`Chọn đơn ${o.ma_tra_cuu}`}
                    />
                  </td>
                  <td>
                    <strong>{o.ma_tra_cuu}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID #{o.ma_don_hang}</div>
                  </td>
                  <td>
                    <strong>{o.ten_nguoi_nhan}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{o.so_dien_thoai_nhan}</div>
                  </td>
                  <td>{formatDateTime(o.ngay_dat)}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <strong>{formatVND(getOrderTotal(db, o))}</strong>
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {o.trang_thai === 'cho_xac_nhan' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                        >
                          Xác nhận
                        </button>
                      )}
                      {o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy' && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => requestCancelOne(o.ma_don_hang, o.ma_tra_cuu)}
                        >
                          Hủy
                        </button>
                      )}
                      <Link to={`/admin/don-hang/${o.ma_don_hang}`} className="btn btn-outline btn-sm">
                        Chi tiết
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
              className="card"
              style={{
                padding: 14,
                display: 'grid',
                gap: 8,
                borderColor: isSelected ? 'var(--brand-primary)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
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
              <div style={{ display: 'flex', gap: 6 }}>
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
                {o.trang_thai !== 'hoan_tat' && o.trang_thai !== 'da_huy' && (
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
  const [confirmCancel, setConfirmCancel] = useState(false);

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
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
            ← QUAY LẠI
          </Link>
          <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
            Đơn hàng #{order.ma_tra_cuu}
          </h1>
          <span className="badge" style={{ background: meta.bg, color: meta.color }}>
            {meta.label}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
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
          {order.trang_thai !== 'hoan_tat' && order.trang_thai !== 'da_huy' && (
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

      {/* 2-Column Layout matching Figma */}
      <div className="admin-dash-grid" style={{ alignItems: 'start' }}>
        <div className="card" style={{ padding: 20, display: 'grid', gap: 14 }}>
          <h3 style={{ margin: 0 }}>Danh sách sản phẩm trong đơn</h3>
          <div className="table-wrap admin-desktop-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Mã SP</th>
                  <th style={{ textAlign: 'right' }}>Đơn giá</th>
                  <th style={{ textAlign: 'center' }}>SL</th>
                  <th style={{ textAlign: 'right' }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={`${it.ma_don_hang}-${it.ma_san_pham}`}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <img
                          src={getPrimaryImage(db, it.ma_san_pham)}
                          alt={it.ten_san_pham_luc_dat}
                          style={{ width: 38, height: 38, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <strong>{it.ten_san_pham_luc_dat}</strong>
                      </div>
                    </td>
                    <td>#{it.ma_san_pham}</td>
                    <td style={{ textAlign: 'right' }}>{formatVND(it.don_gia_luc_dat)}</td>
                    <td style={{ textAlign: 'center' }}>{it.so_luong}</td>
                    <td style={{ textAlign: 'right' }}>
                      <strong>{formatVND(it.don_gia_luc_dat * it.so_luong)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-mobile-cards">
            {items.map((it) => (
              <div
                key={`${it.ma_don_hang}-${it.ma_san_pham}`}
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <img
                  src={getPrimaryImage(db, it.ma_san_pham)}
                  alt={it.ten_san_pham_luc_dat}
                  style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: '0.86rem', lineHeight: 1.3 }}>
                    {it.ten_san_pham_luc_dat}
                  </strong>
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

        <div style={{ display: 'grid', gap: 14 }}>
          <div className="card" style={{ padding: 18, display: 'grid', gap: 10 }}>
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
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                if (selectedStatus === 'da_huy' && order.trang_thai !== 'da_huy') {
                  setConfirmCancel(true);
                } else {
                  updateOrderStatus(order.ma_don_hang, selectedStatus);
                }
              }}
            >
              LƯU TRẠNG THÁI
            </button>
          </div>

          <div className="card" style={{ padding: 18, display: 'grid', gap: 6, fontSize: '0.88rem' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>Thông tin khách hàng</h3>
            <div><strong>{order.ten_nguoi_nhan}</strong></div>
            <div style={{ color: 'var(--text-muted)' }}>SĐT: {order.so_dien_thoai_nhan}</div>
            <div style={{ color: 'var(--text-muted)' }}>Ngày đặt: {formatDateTime(order.ngay_dat)}</div>
          </div>

          <div className="card" style={{ padding: 18, display: 'grid', gap: 6, fontSize: '0.88rem' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>Địa chỉ giao hàng</h3>
            <div style={{ color: 'var(--text-body)' }}>{order.dia_chi_giao}</div>
          </div>

          <div className="card" style={{ padding: 18, display: 'grid', gap: 8, fontSize: '0.88rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Thanh toán &amp; Ghi chú khách</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Thu COD lúc</span>
              <strong>{formatDateTime(order.thu_cod_luc)}</strong>
            </div>
            <div style={{ padding: 10, borderRadius: 8, border: '1px dashed var(--border)', background: '#fafafa', color: 'var(--text-muted)' }}>
              {order.ghi_chu || 'Không có ghi chú'}
            </div>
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
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
        Quản lý khách hàng ({filteredCustomers.length}/{db.khach_hang.length})
      </h1>

      <div className="card" style={{ padding: 14 }}>
        <input
          className="form-input"
          placeholder="Tìm theo tên, SĐT, email hoặc địa chỉ khách hàng..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã KH</th>
              <th>Họ tên</th>
              <th>Số điện thoại</th>
              <th>Xác minh OTP lúc</th>
              <th>Email</th>
              <th>Địa chỉ</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((k) => (
              <tr key={k.ma_khach_hang}>
                <td>#{k.ma_khach_hang}</td>
                <td><strong>{k.ho_ten || '—'}</strong></td>
                <td><code>{k.so_dien_thoai}</code></td>
                <td>{formatDateTime(k.xac_minh_so_dien_thoai_luc)}</td>
                <td>{k.email || '—'}</td>
                <td style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{k.dia_chi || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Customers */}
      <div className="admin-mobile-cards">
        {filteredCustomers.map((k) => (
          <div key={k.ma_khach_hang} className="card" style={{ padding: 14, display: 'grid', gap: 6, fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: '0.92rem' }}>{k.ho_ten || 'Khách hàng'}</strong>
              <span className="badge badge-green">#{k.ma_khach_hang}</span>
            </div>
            <div>SĐT: <code>{k.so_dien_thoai}</code></div>
            {k.email && <div style={{ color: 'var(--text-muted)' }}>Email: {k.email}</div>}
            {k.dia_chi && <div style={{ color: 'var(--text-muted)' }}>Địa chỉ: {k.dia_chi}</div>}
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              Xác minh OTP: {formatDateTime(k.xac_minh_so_dien_thoai_luc)}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 16, display: 'grid', gap: 12 }}>
        <h3 style={{ margin: 0 }}>Lịch sử xác thực OTP ({db.xac_thuc_otp.length})</h3>
        <div className="table-wrap admin-desktop-table">
          <table className="data-table">
            <thead>
              <tr>
                <th>SĐT</th>
                <th>Mã yêu cầu</th>
                <th>Tạo lúc (Unix)</th>
                <th>Hết hạn lúc</th>
                <th>Số lần thử</th>
                <th>Đã dùng lúc</th>
              </tr>
            </thead>
            <tbody>
              {db.xac_thuc_otp.map((otp) => (
                <tr key={otp.so_dien_thoai}>
                  <td><code>{otp.so_dien_thoai}</code></td>
                  <td><code>{otp.ma_yeu_cau}</code></td>
                  <td>{otp.tao_luc}</td>
                  <td>{otp.het_han_luc}</td>
                  <td>{otp.so_lan_thu}</td>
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

export const AdminAccountsPage: React.FC = () => {
  const { db, addAdminAccount, toggleAdminActive, showToast } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: React.ReactNode;
    confirmLabel: string;
    variant?: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  const allSelected =
    db.quan_tri_vien.length > 0 &&
    db.quan_tri_vien.every((q) => selectedIds.includes(q.ma_quan_tri_vien));

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : db.quan_tri_vien.map((q) => q.ma_quan_tri_vien));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addAdminAccount(username, password);
    if (!res.ok && res.error) {
      showToast(res.error);
      return;
    }
    setUsername('');
    setPassword('');
  };

  const handleSingleToggle = (id: number, name: string, currentlyActive: boolean) => {
    if (currentlyActive) {
      setConfirmState({
        title: 'Khóa tài khoản quản trị?',
        description: (
          <>
            Tài khoản <strong>{name}</strong> sẽ bị khóa tạm thời (không xóa dữ liệu) và không thể đăng nhập quản trị.
          </>
        ),
        confirmLabel: 'Khóa tài khoản',
        variant: 'danger',
        onConfirm: () => {
          toggleAdminActive(id);
          setConfirmState(null);
        },
      });
    } else {
      toggleAdminActive(id);
    }
  };

  const handleBulkToggle = (targetActive: 0 | 1) => {
    const targets = db.quan_tri_vien.filter(
      (q) => selectedIds.includes(q.ma_quan_tri_vien) && q.dang_hoat_dong !== targetActive
    );
    if (targets.length === 0) {
      showToast('Không có tài khoản phù hợp cần thay đổi trạng thái.');
      return;
    }
    setConfirmState({
      title: targetActive === 0 ? 'Khóa nhiều tài khoản?' : 'Mở khóa nhiều tài khoản?',
      description: (
        <>
          Bạn có chắc chắn muốn <strong>{targetActive === 0 ? 'khóa' : 'mở khóa'}</strong>{' '}
          <strong>{targets.length} tài khoản quản trị</strong> đã chọn không?
        </>
      ),
      confirmLabel: targetActive === 0 ? `Khóa ${targets.length} TK` : `Mở khóa ${targets.length} TK`,
      variant: targetActive === 0 ? 'danger' : 'primary',
      onConfirm: () => {
        targets.forEach((q) => toggleAdminActive(q.ma_quan_tri_vien));
        setSelectedIds([]);
        setConfirmState(null);
      },
    });
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
        Quản lý quản trị viên ({db.quan_tri_vien.length})
      </h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="form-input"
          style={{ flex: 1, minWidth: 180 }}
          required
          placeholder="Tên đăng nhập"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="form-input"
          style={{ flex: 1, minWidth: 180 }}
          required
          placeholder="Mật khẩu"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="btn btn-primary btn-sm">
          + Thêm quản trị viên
        </button>
      </form>

      {selectedIds.length > 0 && (
        <div className="admin-bulk-bar">
          <strong>Đã chọn {selectedIds.length} tài khoản</strong>
          <div className="admin-bulk-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleBulkToggle(1)}>
              Mở khóa đã chọn
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleBulkToggle(0)}>
              Khóa đã chọn
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedIds([])}>
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 40, textAlign: 'center' }}>
                <input
                  type="checkbox"
                  className="admin-check"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Chọn tất cả quản trị viên"
                />
              </th>
              <th>Mã QTV</th>
              <th>Tên đăng nhập</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th style={{ textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {db.quan_tri_vien.map((q) => (
              <tr key={q.ma_quan_tri_vien}>
                <td style={{ textAlign: 'center' }}>
                  <input
                    type="checkbox"
                    className="admin-check"
                    checked={selectedIds.includes(q.ma_quan_tri_vien)}
                    onChange={() => toggleOne(q.ma_quan_tri_vien)}
                    aria-label={`Chọn ${q.ten_dang_nhap}`}
                  />
                </td>
                <td>#{q.ma_quan_tri_vien}</td>
                <td><strong>{q.ten_dang_nhap}</strong></td>
                <td>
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
                <td>{formatDateTime(q.ngay_tao)}</td>
                <td style={{ textAlign: 'center' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${q.dang_hoat_dong === 1 ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() =>
                      handleSingleToggle(q.ma_quan_tri_vien, q.ten_dang_nhap, q.dang_hoat_dong === 1)
                    }
                  >
                    {q.dang_hoat_dong === 1 ? 'Khóa' : 'Mở khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Admin Accounts */}
      <div className="admin-mobile-cards">
        <div className="admin-mobile-select-bar">
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" className="admin-check" checked={allSelected} onChange={toggleAll} />
            <span>Chọn tất cả ({db.quan_tri_vien.length})</span>
          </label>
          {selectedIds.length > 0 && (
            <span style={{ color: 'var(--brand-primary)' }}>Đã chọn: {selectedIds.length}</span>
          )}
        </div>

        {db.quan_tri_vien.map((q) => {
          const isSelected = selectedIds.includes(q.ma_quan_tri_vien);
          return (
            <div
              key={q.ma_quan_tri_vien}
              className="card"
              style={{
                padding: 14,
                display: 'grid',
                gap: 8,
                borderColor: isSelected ? 'var(--brand-primary)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    className="admin-check"
                    checked={isSelected}
                    onChange={() => toggleOne(q.ma_quan_tri_vien)}
                  />
                  <strong>{q.ten_dang_nhap}</strong>
                </label>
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
              <button
                type="button"
                className={`btn btn-sm ${q.dang_hoat_dong === 1 ? 'btn-danger' : 'btn-primary'}`}
                style={{ width: '100%' }}
                onClick={() =>
                  handleSingleToggle(q.ma_quan_tri_vien, q.ten_dang_nhap, q.dang_hoat_dong === 1)
                }
              >
                {q.dang_hoat_dong === 1 ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
              </button>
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
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
            Database JSON ({Object.keys(db).length} bảng nghiệp vụ)
          </h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Nguồn hiện tại: <strong>{dataSource}</strong> — Mọi thay đổi JSON sẽ lập tức sinh lại toàn bộ giao diện.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Upload size={15} /> Nạp file .json
            <input type="file" accept=".json,application/json" hidden onChange={handleFileUpload} />
          </label>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleDownload} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Download size={15} /> Tải database.json
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirmAction('reset')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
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
