import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Download, RefreshCw, Upload } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TrangThaiDonHang } from '../../types';
import {
  formatDateTime,
  formatVND,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  ORDER_STATUS_META,
} from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const { db, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<'ALL' | TrangThaiDonHang>('ALL');
  const [search, setSearch] = useState('');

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

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
          Quản lý đơn hàng — <code>don_hang</code> ({filtered.length}/{db.don_hang.length})
        </h1>
      </div>

      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="form-input"
          style={{ flex: 1, minWidth: 220 }}
          placeholder="Tìm theo ma_tra_cuu, tên hoặc SĐT người nhận..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TrangThaiDonHang)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {(Object.keys(ORDER_STATUS_META) as TrangThaiDonHang[]).map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_META[st].label}
            </option>
          ))}
        </select>
      </div>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã tra cứu</th>
              <th>Người nhận</th>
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
                  <td style={{ textAlign: 'right' }}>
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
                          className="btn btn-ghost btn-sm"
                          style={{ color: '#b91c1c' }}
                          onClick={() => updateOrderStatus(o.ma_don_hang, 'da_huy')}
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
    </div>
  );
};

export const AdminOrderDetailPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { db, updateOrderStatus } = useStore();
  const order = db.don_hang.find(
    (d) => String(d.ma_don_hang) === orderId || d.ma_tra_cuu === orderId
  );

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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
            ← Quay lại
          </Link>
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
            Đơn hàng {order.ma_tra_cuu} (#{order.ma_don_hang})
          </h1>
          <span className="badge" style={{ background: meta.bg, color: meta.color }}>
            {meta.label}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={order.trang_thai}
            onChange={(e) => updateOrderStatus(order.ma_don_hang, e.target.value as TrangThaiDonHang)}
          >
            {(Object.keys(ORDER_STATUS_META) as TrangThaiDonHang[]).map((st) => (
              <option key={st} value={st}>
                {ORDER_STATUS_META[st].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: 20, display: 'grid', gap: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, fontSize: '0.9rem' }}>
          <div>
            <div><strong>Người nhận:</strong> {order.ten_nguoi_nhan}</div>
            <div><strong>SĐT nhận:</strong> {order.so_dien_thoai_nhan}</div>
            <div><strong>Địa chỉ giao:</strong> {order.dia_chi_giao}</div>
          </div>
          <div>
            <div><strong>Ngày đặt:</strong> {formatDateTime(order.ngay_dat)}</div>
            <div><strong>Thu COD lúc:</strong> {formatDateTime(order.thu_cod_luc)}</div>
            <div><strong>Ghi chú:</strong> {order.ghi_chu || '—'}</div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã SP</th>
                <th>Tên sản phẩm lúc đặt</th>
                <th style={{ textAlign: 'right' }}>Đơn giá lúc đặt</th>
                <th style={{ textAlign: 'center' }}>SL</th>
                <th style={{ textAlign: 'right' }}>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={`${it.ma_don_hang}-${it.ma_san_pham}`}>
                  <td>#{it.ma_san_pham}</td>
                  <td><strong>{it.ten_san_pham_luc_dat}</strong></td>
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

        <div style={{ textAlign: 'right', fontSize: '0.96rem' }}>
          Tạm tính: {formatVND(getOrderSubtotal(db, order.ma_don_hang))} • Phí giao hàng:{' '}
          {formatVND(order.phi_giao_hang)} • Tổng đơn:{' '}
          <strong style={{ color: '#006837', fontSize: '1.15rem' }}>
            {formatVND(getOrderTotal(db, order))}
          </strong>
        </div>
      </div>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { db } = useStore();
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
        Khách hàng (<code>khach_hang</code>: {db.khach_hang.length}) &amp; OTP (<code>xac_thuc_otp</code>: {db.xac_thuc_otp.length})
      </h1>

      <div className="card table-wrap">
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
            {db.khach_hang.map((k) => (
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

      <div className="card table-wrap" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Lịch sử yêu cầu OTP (<code>xac_thuc_otp</code>)</h3>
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
    </div>
  );
};

export const AdminAccountsPage: React.FC = () => {
  const { db, addAdminAccount, toggleAdminActive, showToast } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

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

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
        Quản trị viên — <code>quan_tri_vien</code> ({db.quan_tri_vien.length})
      </h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 18, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="form-input"
          style={{ flex: 1, minWidth: 180 }}
          required
          placeholder="ten_dang_nhap"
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

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã QTV</th>
              <th>Tên đăng nhập</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {db.quan_tri_vien.map((q) => (
              <tr key={q.ma_quan_tri_vien}>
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
                <td>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleAdminActive(q.ma_quan_tri_vien)}
                  >
                    {q.dang_hoat_dong === 1 ? 'Khóa' : 'Mở khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminJsonDatabasePage: React.FC = () => {
  const { db, dataSource, exportDatabaseJson, importDatabaseJson, reloadFromJson } = useStore();
  const [rawJson, setRawJson] = useState(() => exportDatabaseJson());
  const [error, setError] = useState('');

  const handleApply = () => {
    setError('');
    const res = importDatabaseJson(rawJson);
    if (!res.ok && res.error) setError(res.error);
  };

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
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Database JSON (10 bảng nghiệp vụ)</h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Nguồn hiện tại: <strong>{dataSource}</strong> — Mọi thay đổi JSON sẽ lập tức sinh lại toàn bộ giao diện khách hàng &amp; quản trị.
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
            className="btn btn-outline btn-sm"
            onClick={async () => {
              await reloadFromJson();
              setRawJson(exportDatabaseJson());
            }}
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
          rows={22}
          style={{ fontFamily: 'Consolas, monospace', fontSize: '0.82rem', lineHeight: 1.5 }}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={handleApply}>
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
    </div>
  );
};
