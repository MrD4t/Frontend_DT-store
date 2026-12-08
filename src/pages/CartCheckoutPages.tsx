import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTime,
  formatVND,
  getEffectivePrice,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  getPrimaryImage,
  ORDER_STATUS_META,
} from '../utils/format';

export const CartPage: React.FC = () => {
  const { db, cart, updateCartQty, removeFromCart, clearCart, settings } = useStore();

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const sp = db.san_pham.find((p) => p.ma_san_pham === c.ma_san_pham);
          if (!sp) return null;
          const pricing = getEffectivePrice(db, sp);
          return {
            sp,
            so_luong: c.so_luong,
            image: getPrimaryImage(db, sp.ma_san_pham),
            ...pricing,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, db]
  );

  const subtotal = items.reduce((s, i) => s + i.finalPrice * i.so_luong, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingFee;

  if (items.length === 0) {
    return (
      <div className="card" style={{ padding: 40, textAlign: 'center' }}>
        <h2 style={{ marginTop: 0 }}>Giỏ hàng của bạn đang trống</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Hãy khám phá các sản phẩm yến sào và rong nho từ JSON Database.
        </p>
        <Link to="/san-pham" className="btn btn-primary">
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Giỏ hàng ({items.length} sản phẩm)</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
          Xóa toàn bộ
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18, alignItems: 'start' }}>
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map(({ sp, so_luong, image, finalPrice, originalPrice, discountPercent }) => (
            <div
              key={sp.ma_san_pham}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'center',
                paddingBottom: 12,
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <img
                src={image}
                alt={sp.ten_san_pham}
                style={{ width: 68, height: 68, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <Link
                  to={`/san-pham/${sp.ma_danh_muc}/${sp.ma_san_pham}`}
                  style={{ fontWeight: 700, fontSize: '0.92rem' }}
                >
                  {sp.ten_san_pham}
                </Link>
                {sp.quy_cach && (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sp.quy_cach}</div>
                )}
                <div style={{ marginTop: 4, display: 'flex', gap: 8, alignItems: 'baseline' }}>
                  <strong style={{ color: '#dc2626' }}>{formatVND(finalPrice)}</strong>
                  {discountPercent > 0 && (
                    <del style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{formatVND(originalPrice)}</del>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => updateCartQty(sp.ma_san_pham, so_luong - 1)}
                >
                  −
                </button>
                <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{so_luong}</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => updateCartQty(sp.ma_san_pham, so_luong + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => removeFromCart(sp.ma_san_pham)}
                  aria-label="Xóa sản phẩm"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Tóm tắt đơn hàng</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span>Tạm tính</span>
            <strong>{formatVND(subtotal)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span>Phí giao hàng</span>
            <strong>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</strong>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.1rem',
              paddingTop: 10,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <strong>Tổng cộng</strong>
            <strong style={{ color: '#dc2626' }}>{formatVND(subtotal + shippingFee)}</strong>
          </div>
          <Link to="/thanh-toan" className="btn btn-primary" style={{ width: '100%', textAlign: 'center', marginTop: 6 }}>
            Tiến hành đặt hàng (COD)
          </Link>
        </div>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { db, cart, currentCustomer, settings, placeOrder } = useStore();
  const navigate = useNavigate();

  const [tenNguoiNhan, setTenNguoiNhan] = useState(currentCustomer?.ho_ten ?? '');
  const [sdtNhan, setSdtNhan] = useState(currentCustomer?.so_dien_thoai ?? '');
  const [diaChiGiao, setDiaChiGiao] = useState(currentCustomer?.dia_chi ?? '');
  const [ghiChu, setGhiChu] = useState('');
  const [error, setError] = useState('');
  const [placedCode, setPlacedCode] = useState<string | null>(null);

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const sp = db.san_pham.find((p) => p.ma_san_pham === c.ma_san_pham);
          if (!sp) return null;
          return { sp, so_luong: c.so_luong, ...getEffectivePrice(db, sp) };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, db]
  );

  const subtotal = items.reduce((s, i) => s + i.finalPrice * i.so_luong, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingFee;

  if (placedCode) {
    return (
      <div className="card" style={{ padding: 36, textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
        <h2 style={{ marginTop: 0, color: '#006837' }}>Đặt hàng thành công!</h2>
        <p>
          Mã tra cứu đơn hàng (<code>ma_tra_cuu</code>): <strong>{placedCode}</strong>
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Đơn hàng đã được ghi vào bảng <code>don_hang</code> và <code>chi_tiet_don_hang</code> ở trạng thái{' '}
          <strong>Chờ xác nhận</strong> (thu hộ COD).
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
          <Link to={`/tra-cuu-don-hang?code=${placedCode}`} className="btn btn-primary">
            Tra cứu đơn hàng
          </Link>
          <Link to="/" className="btn btn-outline">
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="card" style={{ padding: 32, textAlign: 'center' }}>
        <h3>Giỏ hàng trống</h3>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/san-pham')}>
          Chọn sản phẩm
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = placeOrder({
      ten_nguoi_nhan: tenNguoiNhan,
      so_dien_thoai_nhan: sdtNhan,
      dia_chi_giao: diaChiGiao,
      ghi_chu: ghiChu,
    });
    if (!res.ok) {
      setError(res.error ?? 'Không thể đặt hàng');
      return;
    }
    setPlacedCode(res.order?.ma_tra_cuu ?? null);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Thanh toán &amp; Giao hàng (COD)</h1>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18, alignItems: 'start' }}
      >
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Thông tin nhận hàng (don_hang)</h3>
          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: '0.88rem' }}>
              {error}
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Tên người nhận (ten_nguoi_nhan) *</label>
            <input
              className="form-input"
              required
              value={tenNguoiNhan}
              onChange={(e) => setTenNguoiNhan(e.target.value)}
              placeholder="Nguyễn Văn A"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Số điện thoại nhận (10 chữ số) *</label>
            <input
              className="form-input"
              required
              maxLength={10}
              value={sdtNhan}
              onChange={(e) => setSdtNhan(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="0908111222"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Địa chỉ giao hàng (dia_chi_giao) *</label>
            <textarea
              className="form-input"
              rows={3}
              required
              value={diaChiGiao}
              onChange={(e) => setDiaChiGiao(e.target.value)}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ghi chú (ghi_chu)</label>
            <input
              className="form-input"
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
              placeholder="Giao giờ hành chính, gọi trước khi giao..."
            />
          </div>
        </div>

        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Chi tiết đơn hàng ({items.length})</h3>
          {items.map(({ sp, so_luong, finalPrice }) => (
            <div
              key={sp.ma_san_pham}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.88rem' }}
            >
              <span>
                {sp.ten_san_pham} × <strong>{so_luong}</strong>
              </span>
              <strong>{formatVND(finalPrice * so_luong)}</strong>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 10, display: 'flex', justifyContent: 'space-between' }}>
            <span>Phí giao hàng</span>
            <strong>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.12rem' }}>
            <strong>Tổng thanh toán (COD)</strong>
            <strong style={{ color: '#dc2626' }}>{formatVND(subtotal + shippingFee)}</strong>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
            Xác nhận đặt hàng
          </button>
        </div>
      </form>
    </div>
  );
};

export const OrderLookupPage: React.FC = () => {
  const { db } = useStore();
  const [keyword, setKeyword] = useState('');
  const [submitted, setSubmitted] = useState('');

  const matches = useMemo(() => {
    const q = submitted.trim().toLowerCase();
    if (!q) return [];
    return db.don_hang.filter(
      (d) =>
        d.ma_tra_cuu.toLowerCase() === q ||
        d.so_dien_thoai_nhan === q ||
        String(d.ma_don_hang) === q
    );
  }, [db.don_hang, submitted]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card" style={{ padding: 24 }}>
        <h1 style={{ margin: '0 0 8px', fontSize: '1.35rem' }}>Tra cứu đơn hàng</h1>
        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Nhập <code>ma_tra_cuu</code> (VD: <strong>DT2026120101</strong>) hoặc số điện thoại nhận hàng (VD:{' '}
          <strong>0908111222</strong>).
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(keyword);
          }}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
        >
          <input
            className="form-input"
            style={{ flex: 1, minWidth: 240 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Nhập mã tra cứu hoặc SĐT 10 số..."
          />
          <button type="submit" className="btn btn-primary">
            Tra cứu
          </button>
        </form>
      </div>

      {submitted && matches.length === 0 && (
        <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
          Không tìm thấy đơn hàng nào khớp với "{submitted}".
        </div>
      )}

      {matches.map((order) => {
        const items = getOrderItems(db, order.ma_don_hang);
        const meta = ORDER_STATUS_META[order.trang_thai];
        return (
          <div key={order.ma_don_hang} className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <strong>Mã tra cứu: {order.ma_tra_cuu}</strong> (#{order.ma_don_hang})
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Ngày đặt: {formatDateTime(order.ngay_dat)}
                </div>
              </div>
              <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                {meta.label}
              </span>
            </div>

            <div style={{ fontSize: '0.88rem' }}>
              <div>
                <strong>Người nhận:</strong> {order.ten_nguoi_nhan} — {order.so_dien_thoai_nhan}
              </div>
              <div>
                <strong>Địa chỉ giao:</strong> {order.dia_chi_giao}
              </div>
              {order.thu_cod_luc && (
                <div>
                  <strong>Thu COD lúc:</strong> {formatDateTime(order.thu_cod_luc)}
                </div>
              )}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sản phẩm lúc đặt</th>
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
                      <td>
                        <strong>{formatVND(it.don_gia_luc_dat * it.so_luong)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: 'right', fontSize: '0.95rem' }}>
              Tạm tính: {formatVND(getOrderSubtotal(db, order.ma_don_hang))} • Phí ship:{' '}
              {formatVND(order.phi_giao_hang)} • Tổng:{' '}
              <strong style={{ color: '#dc2626', fontSize: '1.08rem' }}>
                {formatVND(getOrderTotal(db, order))}
              </strong>
            </div>
          </div>
        );
      })}
    </div>
  );
};
