import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export const LoginPage: React.FC = () => {
  const { login } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/thong-tin-khach-hang/thong-tin-ca-nhan';

  const [email, setEmail] = useState('khachhang@dtfood.vn');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, false);
    if (!res.ok) {
      setError(res.error ?? 'Đăng nhập thất bại');
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div className="container" style={{ padding: '42px 20px', maxWidth: 460 }}>
      <div className="card" style={{ padding: 30 }}>
        <h1 className="serif" style={{ margin: '0 0 6px', fontSize: '1.7rem' }}>
          Đăng nhập tài khoản
        </h1>
        <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Quản lý đơn hàng, sổ địa chỉ và lịch nhắc mua lại yến sào định kỳ.
        </p>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '10px 14px',
              borderRadius: 8,
              marginBottom: 16,
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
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
            Đăng nhập
          </button>
        </form>

        <div
          style={{
            marginTop: 16,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.86rem',
          }}
        >
          <Link to="/quen-mat-khau" style={{ color: 'var(--brand-primary)' }}>
            Quên mật khẩu?
          </Link>
          <Link to="/dang-ky" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
            Tạo tài khoản mới
          </Link>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            borderRadius: 8,
            background: '#f6f3eb',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          Tài khoản khách hàng mẫu: <code>khachhang@dtfood.vn</code> / <code>123456</code>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useStore();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = register({ fullName, email, phone, password });
    if (!res.ok) {
      setError(res.error ?? 'Đăng ký thất bại');
      return;
    }
    navigate('/thong-tin-khach-hang/thong-tin-ca-nhan');
  };

  return (
    <div className="container" style={{ padding: '42px 20px', maxWidth: 460 }}>
      <div className="card" style={{ padding: 30 }}>
        <h1 className="serif" style={{ margin: '0 0 6px', fontSize: '1.7rem' }}>
          Đăng ký thành viên
        </h1>
        <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Nhận ưu đãi thành viên và theo dõi đơn hàng DT FOOD dễ dàng.
        </p>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '10px 14px',
              borderRadius: 8,
              marginBottom: 16,
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Họ và tên *</label>
            <input
              required
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại *</label>
            <input
              required
              className="form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu *</label>
            <input
              type="password"
              required
              minLength={6}
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Đăng ký ngay
          </button>
        </form>

        <div style={{ marginTop: 16, textAlign: 'center', fontSize: '0.88rem' }}>
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="container" style={{ padding: '42px 20px', maxWidth: 460 }}>
      <div className="card" style={{ padding: 30 }}>
        <h1 className="serif" style={{ margin: '0 0 8px', fontSize: '1.65rem' }}>
          Quên mật khẩu
        </h1>
        {sent ? (
          <div>
            <p style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
              Hướng dẫn đặt lại mật khẩu đã được gửi đến {email}.
            </p>
            <Link to="/dang-nhap" className="btn btn-primary" style={{ marginTop: 12 }}>
              Quay lại đăng nhập
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Nhập email đã đăng ký để nhận liên kết khôi phục mật khẩu.
            </p>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                required
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Gửi yêu cầu khôi phục
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
