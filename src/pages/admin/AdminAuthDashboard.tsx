import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import {
  formatDate,
  formatVND,
  getTotalStock,
  ORDER_STATUS_META,
} from '../../utils/format';

export const AdminLoginPage: React.FC = () => {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin/tong-quan';

  const [email, setEmail] = useState('admin@dtfood.vn');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, true);
    if (!res.ok) {
      setError(res.error ?? 'Đăng nhập thất bại');
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #0a3528 0%, #155843 100%)',
        padding: 20,
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 420, padding: 32 }}>
        <div className="brand-logo" style={{ marginBottom: 18 }}>
          <div className="brand-mark">D&amp;T</div>
          <div className="brand-text">
            <strong>DT FOOD Admin</strong>
            <span>Đăng nhập hệ thống quản trị</span>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '10px 14px',
              borderRadius: 8,
              marginBottom: 14,
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email quản trị</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <input
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Đăng nhập quản trị
          </button>
        </form>

        <div
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 8,
            background: '#f6f3eb',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          Tài khoản Admin mẫu: <code>admin@dtfood.vn</code> / <code>admin123</code>
        </div>
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <Link to="/" style={{ fontSize: '0.86rem', color: 'var(--brand-primary)' }}>
            ← Quay lại trang khách hàng
          </Link>
        </div>
      </div>
    </div>
  );
};

export const AdminDashboardPage: React.FC = () => {
  const { orders, products, users } = useStore();
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const lowStockProducts = products.filter((p) => getTotalStock(p) < 50);
  const customersCount = users.filter((u) => u.role === 'customer').length;

  return (
    <div>
      <h1 className="serif" style={{ margin: '0 0 20px' }}>
        Tổng quan kinh doanh
      </h1>

      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Tổng doanh thu</span>
          <strong>{formatVND(totalRevenue)}</strong>
        </div>
        <div className="kpi-card">
          <span>Tổng đơn hàng</span>
          <strong>{orders.length}</strong>
          <small style={{ color: '#9a5b00' }}>{pendingOrders} đơn chờ xác nhận</small>
        </div>
        <div className="kpi-card">
          <span>Dòng sản phẩm đang bán</span>
          <strong>{products.filter((p) => p.active).length}</strong>
          <small style={{ color: 'var(--text-muted)' }}>
            {products.reduce((s, p) => s + p.variants.length, 0)} quy cách SKU
          </small>
        </div>
        <div className="kpi-card">
          <span>Khách hàng thành viên</span>
          <strong>{customersCount}</strong>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.5fr) minmax(260px, 1fr)',
          gap: 20,
        }}
      >
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>Đơn hàng gần đây</h3>
            <Link to="/admin/don-hang" className="btn btn-ghost btn-sm">
              Xem tất cả
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Ngày</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.code}>
                    <td>
                      <Link
                        to={`/admin/don-hang/${o.code}`}
                        style={{ fontWeight: 700, color: 'var(--brand-primary)' }}
                      >
                        {o.code}
                      </Link>
                    </td>
                    <td>{o.customerName}</td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: ORDER_STATUS_META[o.status].bg,
                          color: ORDER_STATUS_META[o.status].color,
                        }}
                      >
                        {ORDER_STATUS_META[o.status].label}
                      </span>
                    </td>
                    <td>
                      <strong>{formatVND(o.total)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>Cảnh báo tồn kho thấp</h3>
            <Link to="/admin/quan-ly-kho" className="btn btn-ghost btn-sm">
              Quản lý kho
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Tất cả sản phẩm đều đủ tồn kho.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    background: '#fef3c7',
                    borderRadius: 8,
                    fontSize: '0.88rem',
                  }}
                >
                  <strong>{p.name}</strong>
                  <span>Còn {getTotalStock(p)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
