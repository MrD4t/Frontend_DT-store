import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import {
  formatDateTime,
  formatVND,
  getOrderTotal,
  isPromotionActive,
  ORDER_STATUS_META,
} from '../../utils/format';

export const AdminLoginPage: React.FC = () => {
  const { adminLogin } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin/tong-quan';

  const [tenDangNhap, setTenDangNhap] = useState('admin');
  const [matKhau, setMatKhau] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = adminLogin(tenDangNhap, matKhau);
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
        background: 'linear-gradient(135deg, #004726 0%, #006837 60%, #0a7a44 100%)',
        padding: 20,
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32, boxShadow: '0 20px 50px rgba(0,0,0,0.28)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, marginBottom: 18, borderBottom: '1px solid var(--border)' }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 10,
              background: '#006837',
              color: '#fff',
              fontWeight: 800,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1.1,
            }}
          >
            <span style={{ fontSize: '0.95rem' }}>DT</span>
            <small style={{ fontSize: '0.52rem', letterSpacing: '0.06em', opacity: 0.9 }}>ADMIN</small>
          </div>
          <div>
            <strong style={{ fontSize: '1.1rem', display: 'block' }}>DT FOOD Admin</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Đăng nhập hệ thống quản trị bán hàng
            </span>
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
            <label className="form-label">Tên đăng nhập (username)</label>
            <input
              type="text"
              required
              className="form-input"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu (password)</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="form-input"
                style={{ paddingRight: 64 }}
                value={matKhau}
                onChange={(e) => setMatKhau(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {showPassword ? '[ Ẩn ]' : '[ Hiện ]'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', marginBottom: 16 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--text-body)' }}>
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Ghi nhớ phiên đăng nhập</span>
            </label>
            <span style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>Quên mật khẩu?</span>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: 42 }}>
            ĐĂNG NHẬP QUẢN TRỊ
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
          Tài khoản Admin mẫu: <code>admin</code> / <code>admin123</code> hoặc <code>nhanvien</code> / <code>staff123</code>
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
  const { db, updateOrderStatus } = useStore();

  const totalRevenue = db.don_hang
    .filter((d) => d.trang_thai !== 'da_huy')
    .reduce((sum, d) => sum + getOrderTotal(db, d), 0);
  const pendingOrders = db.don_hang.filter((d) => d.trang_thai === 'cho_xac_nhan').length;
  const visibleProducts = db.san_pham.filter((p) => p.hien_thi === 1).length;
  const lowStock = db.san_pham.filter((p) => p.so_luong_ton < 30);
  const activePromos = db.khuyen_mai.filter((km) => isPromotionActive(km)).length;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Tổng quan hệ thống</h1>
        <Link to="/admin/database-json" className="btn btn-outline btn-sm">
          Xem / Nạp Database JSON
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 14 }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Doanh thu (không tính hủy)</div>
          <strong style={{ fontSize: '1.35rem', color: '#006837' }}>{formatVND(totalRevenue)}</strong>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Đơn hàng ({pendingOrders} chờ XN)</div>
          <strong style={{ fontSize: '1.35rem' }}>{db.don_hang.length}</strong>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Sản phẩm hiển thị / Tổng</div>
          <strong style={{ fontSize: '1.35rem' }}>
            {visibleProducts} / {db.san_pham.length}
          </strong>
        </div>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Khách hàng / KM đang chạy</div>
          <strong style={{ fontSize: '1.35rem' }}>
            {db.khach_hang.length} / {activePromos}
          </strong>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start' }}>
        <div className="card" style={{ padding: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Đơn hàng gần đây</h3>
            <Link to="/admin/don-hang" style={{ fontSize: '0.84rem', color: 'var(--brand-primary)' }}>
              Xem tất cả →
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã tra cứu</th>
                  <th>Người nhận</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {db.don_hang.slice(0, 5).map((o) => {
                  const meta = ORDER_STATUS_META[o.trang_thai];
                  return (
                    <tr key={o.ma_don_hang}>
                      <td>
                        <strong>{o.ma_tra_cuu}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDateTime(o.ngay_dat)}</div>
                      </td>
                      <td>{o.ten_nguoi_nhan}</td>
                      <td>
                        <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                          {meta.label}
                        </span>
                      </td>
                      <td><strong>{formatVND(getOrderTotal(db, o))}</strong></td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {o.trang_thai === 'cho_xac_nhan' && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                            >
                              Xác nhận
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

        <div className="card" style={{ padding: 18 }}>
          <h3 style={{ margin: '0 0 12px' }}>Cảnh báo tồn kho thấp (&lt; 30)</h3>
          {lowStock.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Tất cả sản phẩm đều đủ tồn kho.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lowStock.map((sp) => (
                <div
                  key={sp.ma_san_pham}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: '#fef2f2',
                    fontSize: '0.86rem',
                  }}
                >
                  <Link to={`/admin/quan-ly-san-pham/${sp.ma_san_pham}`} style={{ fontWeight: 600 }}>
                    #{sp.ma_san_pham} {sp.ten_san_pham}
                  </Link>
                  <strong style={{ color: '#b91c1c' }}>Còn {sp.so_luong_ton}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
