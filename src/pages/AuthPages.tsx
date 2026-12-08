import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Smartphone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const LoginPage: React.FC = () => {
  const { requestOtp, verifyOtp } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from =
    (location.state as { from?: string } | null)?.from ||
    '/thong-tin-khach-hang/thong-tin-ca-nhan';

  const [phone, setPhone] = useState('0908111222');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = requestOtp(phone);
    if (!res.ok) {
      setError(res.error ?? 'Không thể gửi mã OTP');
      return;
    }
    setDemoOtp(res.otpDemo ?? null);
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = verifyOtp(phone, otp);
    if (!res.ok) {
      setError(res.error ?? 'Xác thực OTP thất bại');
      return;
    }
    navigate(from, { replace: true });
  };

  return (
    <div style={{ maxWidth: 440, margin: '12px auto' }}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: '#e8f5ee',
              color: '#006837',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {step === 'phone' ? <Smartphone size={20} /> : <KeyRound size={20} />}
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Đăng nhập bằng SĐT / OTP</h1>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Xác thực theo bảng <code>xac_thuc_otp</code> &amp; <code>khach_hang</code>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: '0.86rem' }}>
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label className="form-label">Số điện thoại (10 chữ số)</label>
              <input
                type="tel"
                required
                maxLength={10}
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0908111222"
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Gửi mã OTP xác thực
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <div
              style={{
                background: '#e8f5ee',
                color: '#004e29',
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: '0.85rem',
                marginBottom: 12,
              }}
            >
              Đã gửi mã OTP tới <strong>{phone}</strong>
              {demoOtp && (
                <div>
                  Mã OTP demo: <strong style={{ fontSize: '1rem' }}>{demoOtp}</strong>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Nhập mã OTP (6 chữ số)</label>
              <input
                type="text"
                required
                maxLength={6}
                className="form-input"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Nhập mã OTP..."
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setError('');
                }}
              >
                Đổi SĐT
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Xác nhận &amp; Đăng nhập
              </button>
            </div>
          </form>
        )}

        <div
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 8,
            background: '#f8fafc',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}
        >
          SĐT khách mẫu trong JSON: <code>0908111222</code>, <code>0912345678</code>, hoặc nhập bất kỳ SĐT 10 số nào để tự tạo hồ sơ <code>khach_hang</code>.
        </div>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.86rem' }}>
          Quản trị viên?{' '}
          <Link to="/admin/dang-nhap" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
            Đăng nhập Admin
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => <LoginPage />;
export const ForgotPasswordPage: React.FC = () => <LoginPage />;
