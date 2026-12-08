import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import {
  formatDateTime,
  formatVND,
  getOrderItems,
  getOrderTotal,
  ORDER_STATUS_META,
} from '../utils/format';

export const AccountLayout: React.FC = () => {
  const { currentCustomer, logoutCustomer } = useStore();
  const navigate = useNavigate();

  if (!currentCustomer) return null;

  return (
    <div className="account-shell">
      <aside className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
          <strong>{currentCustomer.ho_ten || 'Khách hàng'}</strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            SĐT: {currentCustomer.so_dien_thoai}
          </div>
        </div>

        <NavLink to="/thong-tin-khach-hang/thong-tin-ca-nhan" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
          Thông tin cá nhân
        </NavLink>
        <NavLink to="/thong-tin-khach-hang/don-hang" className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
          Đơn hàng của tôi
        </NavLink>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ marginTop: 8 }}
          onClick={() => {
            logoutCustomer();
            navigate('/');
          }}
        >
          Đăng xuất
        </button>
      </aside>

      <div>
        <Outlet />
      </div>
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { currentCustomer, updateCustomerProfile } = useStore();
  const [hoTen, setHoTen] = useState(currentCustomer?.ho_ten ?? '');
  const [email, setEmail] = useState(currentCustomer?.email ?? '');
  const [diaChi, setDiaChi] = useState(currentCustomer?.dia_chi ?? '');

  if (!currentCustomer) return null;

  return (
    <div className="card" style={{ padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Hồ sơ khách hàng (khach_hang #{currentCustomer.ma_khach_hang})</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 0 }}>
        Số điện thoại đã xác minh OTP lúc: <strong>{formatDateTime(currentCustomer.xac_minh_so_dien_thoai_luc)}</strong>
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateCustomerProfile({ ho_ten: hoTen, email, dia_chi: diaChi });
        }}
        style={{ maxWidth: 520 }}
      >
        <div className="form-group">
          <label className="form-label">Số điện thoại (so_dien_thoai)</label>
          <input className="form-input" value={currentCustomer.so_dien_thoai} disabled />
        </div>
        <div className="form-group">
          <label className="form-label">Họ tên (ho_ten)</label>
          <input className="form-input" value={hoTen} onChange={(e) => setHoTen(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Email (email)</label>
          <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Địa chỉ mặc định (dia_chi)</label>
          <textarea className="form-input" rows={3} value={diaChi} onChange={(e) => setDiaChi(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">
          Lưu thông tin
        </button>
      </form>
    </div>
  );
};

export const CustomerOrdersPage: React.FC = () => {
  const { db, currentCustomer } = useStore();
  if (!currentCustomer) return null;

  const myOrders = db.don_hang.filter(
    (d) =>
      d.ma_khach_hang === currentCustomer.ma_khach_hang ||
      d.so_dien_thoai_nhan === currentCustomer.so_dien_thoai
  );

  return (
    <div className="card" style={{ padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Đơn hàng của tôi ({myOrders.length})</h2>
      {myOrders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Bạn chưa có đơn hàng nào.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã tra cứu</th>
                <th>Ngày đặt</th>
                <th>Trạng thái</th>
                <th>Tổng tiền</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {myOrders.map((o) => {
                const meta = ORDER_STATUS_META[o.trang_thai];
                return (
                  <tr key={o.ma_don_hang}>
                    <td><strong>{o.ma_tra_cuu}</strong></td>
                    <td>{formatDateTime(o.ngay_dat)}</td>
                    <td>
                      <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                    </td>
                    <td><strong>{formatVND(getOrderTotal(db, o))}</strong></td>
                    <td>
                      <Link to={`/thong-tin-khach-hang/don-hang/${o.ma_tra_cuu}`} className="btn btn-outline btn-sm">
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const CustomerOrderDetailPage: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const { db } = useStore();
  const order = db.don_hang.find((d) => d.ma_tra_cuu === orderCode);

  if (!order) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h3>Không tìm thấy đơn hàng {orderCode}</h3>
        <Link to="/thong-tin-khach-hang/don-hang" className="btn btn-outline btn-sm">
          ← Quay lại
        </Link>
      </div>
    );
  }

  const items = getOrderItems(db, order.ma_don_hang);
  const meta = ORDER_STATUS_META[order.trang_thai];

  return (
    <div className="card" style={{ padding: 24, display: 'grid', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Đơn hàng {order.ma_tra_cuu}</h2>
        <span className="badge" style={{ background: meta.bg, color: meta.color }}>
          {meta.label}
        </span>
      </div>
      <div style={{ fontSize: '0.9rem' }}>
        <div><strong>Người nhận:</strong> {order.ten_nguoi_nhan} ({order.so_dien_thoai_nhan})</div>
        <div><strong>Địa chỉ:</strong> {order.dia_chi_giao}</div>
        <div><strong>Ngày đặt:</strong> {formatDateTime(order.ngay_dat)}</div>
        {order.thu_cod_luc && <div><strong>Thu COD lúc:</strong> {formatDateTime(order.thu_cod_luc)}</div>}
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Đơn giá</th>
              <th>SL</th>
              <th>Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={`${it.ma_don_hang}-${it.ma_san_pham}`}>
                <td>{it.ten_san_pham_luc_dat}</td>
                <td>{formatVND(it.don_gia_luc_dat)}</td>
                <td>{it.so_luong}</td>
                <td><strong>{formatVND(it.don_gia_luc_dat * it.so_luong)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ textAlign: 'right', fontSize: '1.05rem' }}>
        Tổng cộng: <strong style={{ color: '#dc2626' }}>{formatVND(getOrderTotal(db, order))}</strong>
      </div>
    </div>
  );
};
