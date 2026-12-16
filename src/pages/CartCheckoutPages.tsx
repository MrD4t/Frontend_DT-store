import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTime,
  formatVND,
  getEffectiveVariantPrice,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  getVariantPrimaryImage,
  ORDER_STATUS_META,
} from '../utils/format';

type CartConfirmAction =
  | null
  | { type: 'remove_item'; variantId: number; productName: string }
  | { type: 'clear_all' };

export const CartPage: React.FC = () => {
  const { db, cart, updateCartQty, removeFromCart, clearCart, settings } = useStore();
  const [confirmAction, setConfirmAction] = useState<CartConfirmAction>(null);

  useEffect(() => {
    if (!confirmAction) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmAction(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmAction]);

  const handleDecreaseQty = (variantId: number, productName: string, currentQty: number) => {
    if (currentQty <= 1) {
      setConfirmAction({ type: 'remove_item', variantId, productName });
    } else {
      updateCartQty(variantId, currentQty - 1);
    }
  };

  const handleConfirmDelete = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'clear_all') {
      clearCart();
    } else {
      removeFromCart(confirmAction.variantId);
    }
    setConfirmAction(null);
  };

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const qc = db.quy_cach.find((q) => q.ma_quy_cach === c.ma_quy_cach);
          if (!qc) return null;
          const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
          if (!sp) return null;
          const pricing = getEffectiveVariantPrice(db, qc.ma_quy_cach, qc.gia_ban);
          return {
            sp,
            qc,
            so_luong: c.so_luong,
            image: getVariantPrimaryImage(db, qc.ma_quy_cach),
            ...pricing,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [cart, db]
  );

  const totalQty = items.reduce((s, i) => s + i.so_luong, 0);
  const subtotal = items.reduce((s, i) => s + i.finalPrice * i.so_luong, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingFee;
  const grandTotal = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div className="card" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <ShoppingBag size={40} style={{ margin: '0 auto 10px', color: 'var(--brand-primary)', opacity: 0.45 }} />
        <h2 style={{ margin: '0 0 8px' }}>Giỏ hàng của bạn đang trống</h2>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 18px', fontSize: '0.9rem' }}>
          Hãy khám phá các sản phẩm yến sào và rong nho từ Siêu thị DT.
        </p>
        <Link to="/?scroll=san-pham" className="btn btn-primary">
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page-wrap">
      <nav className="cart-breadcrumb">
        <Link to="/">Trang chủ</Link> / <strong style={{ color: 'var(--text-main)' }}>Giỏ hàng</strong>
      </nav>

      <div className="cart-head-row">
        <div>
          <h1 className="cart-title">Giỏ hàng của bạn ({items.length})</h1>
          <span className="cart-subtitle">{totalQty} sản phẩm trong giỏ</span>
        </div>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => setConfirmAction({ type: 'clear_all' })}
        >
          <Trash2 size={14} /> Xóa tất cả
        </button>
      </div>

      {/* 2-Column Cart Grid on Desktop / Stacked Cards on Mobile */}
      <div className="cart-grid">
        {/* Desktop Table */}
        <div className="card table-wrap cart-desktop-table">
          <table className="data-table cart-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th style={{ textAlign: 'right', width: 115 }}>Đơn giá</th>
                <th style={{ textAlign: 'center', width: 116 }}>Số lượng</th>
                <th style={{ textAlign: 'right', width: 122 }}>Thành tiền</th>
                <th style={{ textAlign: 'center', width: 52 }} aria-label="Xóa" />
              </tr>
            </thead>
            <tbody>
              {items.map(({ sp, qc, so_luong, image, finalPrice, originalPrice, discountPercent }) => {
                const itemLabel = `${sp.ten_san_pham} (${qc.ten_quy_cach})`;
                const itemUrl = `/san-pham/${sp.ma_danh_muc}/${sp.ma_san_pham}?qc=${qc.ma_quy_cach}`;
                return (
                <tr key={qc.ma_quy_cach}>
                  <td>
                    <div className="cart-d-product">
                      <Link to={itemUrl} className="cart-d-thumb">
                        <img src={image} alt={itemLabel} />
                        {discountPercent > 0 && (
                          <span className="cart-m-discount">-{discountPercent}%</span>
                        )}
                      </Link>
                      <div className="cart-d-info">
                        <Link to={itemUrl} className="cart-d-name">
                          {sp.ten_san_pham}
                        </Link>
                        <div className="cart-d-spec">
                          {qc.ten_quy_cach} · SKU: {qc.sku}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div className="cart-d-price">{formatVND(finalPrice)}</div>
                    {discountPercent > 0 && (
                      <div className="cart-d-old-price">
                        <del>{formatVND(originalPrice)}</del>
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <div className="cart-qty-control">
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => handleDecreaseQty(qc.ma_quy_cach, itemLabel, so_luong)}
                        aria-label="Giảm số lượng"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="cart-qty-val">{so_luong}</span>
                      <button
                        type="button"
                        className="cart-qty-btn"
                        onClick={() => updateCartQty(qc.ma_quy_cach, so_luong + 1)}
                        aria-label="Tăng số lượng"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <strong className="cart-d-line-total">
                      {formatVND(finalPrice * so_luong)}
                    </strong>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className="cart-m-remove"
                      onClick={() =>
                        setConfirmAction({
                          type: 'remove_item',
                          variantId: qc.ma_quy_cach,
                          productName: itemLabel,
                        })
                      }
                      aria-label={`Xóa ${itemLabel}`}
                      title="Xóa sản phẩm"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Item Cards */}
        <div className="cart-mobile-list">
          {items.map(({ sp, qc, so_luong, image, finalPrice, originalPrice, discountPercent }) => {
            const itemLabel = `${sp.ten_san_pham} (${qc.ten_quy_cach})`;
            const itemUrl = `/san-pham/${sp.ma_danh_muc}/${sp.ma_san_pham}?qc=${qc.ma_quy_cach}`;
            return (
            <article key={qc.ma_quy_cach} className="card cart-m-card">
              <Link to={itemUrl} className="cart-m-thumb">
                <img src={image} alt={itemLabel} />
                {discountPercent > 0 && (
                  <span className="cart-m-discount">-{discountPercent}%</span>
                )}
              </Link>

              <div className="cart-m-body">
                <div className="cart-m-top">
                  <Link to={itemUrl} className="cart-m-name">
                    {sp.ten_san_pham}
                  </Link>
                  <button
                    type="button"
                    className="cart-m-remove"
                    onClick={() =>
                      setConfirmAction({
                        type: 'remove_item',
                        variantId: qc.ma_quy_cach,
                        productName: itemLabel,
                      })
                    }
                    aria-label={`Xóa ${itemLabel}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="cart-m-spec">{qc.ten_quy_cach}</div>

                <div className="cart-m-unit-price">
                  <span>{formatVND(finalPrice)}</span>
                  {discountPercent > 0 && <del>{formatVND(originalPrice)}</del>}
                </div>

                <div className="cart-m-bottom">
                  <div className="cart-qty-control">
                    <button
                      type="button"
                      className="cart-qty-btn"
                      onClick={() => handleDecreaseQty(qc.ma_quy_cach, itemLabel, so_luong)}
                      aria-label="Giảm số lượng"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="cart-qty-val">{so_luong}</span>
                    <button
                      type="button"
                      className="cart-qty-btn"
                      onClick={() => updateCartQty(qc.ma_quy_cach, so_luong + 1)}
                      aria-label="Tăng số lượng"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <strong className="cart-m-line-total">
                    {formatVND(finalPrice * so_luong)}
                  </strong>
                </div>
              </div>
            </article>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="card cart-summary-card">
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Tóm tắt đơn hàng</h3>
          <div className="cart-summary-row">
            <span>Tạm tính ({totalQty} sản phẩm)</span>
            <strong>{formatVND(subtotal)}</strong>
          </div>
          <div className="cart-summary-row cart-summary-divider">
            <span>Phí vận chuyển</span>
            <strong style={{ color: shippingFee === 0 ? 'var(--brand-primary)' : undefined }}>
              {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
            </strong>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <strong>Tổng cộng</strong>
            <strong style={{ color: '#dc2626' }}>{formatVND(grandTotal)}</strong>
          </div>
          <Link to="/thanh-toan" className="btn btn-primary cart-desktop-checkout-btn" style={{ width: '100%', marginTop: 6 }}>
            TIẾN HÀNH THANH TOÁN →
          </Link>
          <Link to="/?scroll=san-pham" className="btn btn-outline" style={{ width: '100%' }}>
            TIẾP TỤC MUA SẮM
          </Link>
        </div>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar */}
      <div className="cart-mobile-sticky-bar">
        <div className="cart-mobile-sticky-total">
          <span>Tổng cộng ({totalQty} SP)</span>
          <strong>{formatVND(grandTotal)}</strong>
        </div>
        <Link to="/thanh-toan" className="btn btn-primary cart-mobile-sticky-btn">
          Thanh toán →
        </Link>
      </div>

      {/* Confirmation Dialog for Delete / Quantity to 0 */}
      {confirmAction &&
        createPortal(
          <div
            className="dt-confirm-backdrop"
            onClick={() => setConfirmAction(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Xác nhận xóa khỏi giỏ hàng"
          >
            <div className="dt-confirm-modal" onClick={(e) => e.stopPropagation()}>
              <div className="dt-confirm-icon">
                <AlertTriangle size={22} />
              </div>
              <h3 className="dt-confirm-title">
                {confirmAction.type === 'clear_all'
                  ? 'Xóa toàn bộ giỏ hàng?'
                  : 'Xóa sản phẩm khỏi giỏ hàng?'}
              </h3>
              <p className="dt-confirm-desc">
                {confirmAction.type === 'clear_all' ? (
                  <>
                    Bạn có chắc chắn muốn xóa tất cả <strong>{items.length} sản phẩm</strong> trong giỏ hàng không?
                  </>
                ) : (
                  <>
                    Bạn có chắc chắn muốn xóa <strong>{confirmAction.productName}</strong> khỏi giỏ hàng không?
                  </>
                )}
              </p>
              <div className="dt-confirm-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setConfirmAction(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn dt-confirm-danger-btn"
                  onClick={handleConfirmDelete}
                >
                  {confirmAction.type === 'clear_all' ? 'Xóa tất cả' : 'Xóa sản phẩm'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { db, cart, currentCustomer, settings, placeOrder } = useStore();
  const navigate = useNavigate();

  const [tenNguoiNhan, setTenNguoiNhan] = useState(currentCustomer?.ho_ten ?? '');
  const [sdtNhan, setSdtNhan] = useState(currentCustomer?.so_dien_thoai ?? '');
  const [emailHoaDon, setEmailHoaDon] = useState(currentCustomer?.email ?? '');
  const [diaChiGiao, setDiaChiGiao] = useState(currentCustomer?.dia_chi ?? '');
  const [ghiChu, setGhiChu] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [error, setError] = useState('');
  const [placedCode, setPlacedCode] = useState<string | null>(null);

  const items = useMemo(
    () =>
      cart
        .map((c) => {
          const qc = db.quy_cach.find((q) => q.ma_quy_cach === c.ma_quy_cach);
          if (!qc) return null;
          const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
          if (!sp) return null;
          return {
            sp,
            qc,
            so_luong: c.so_luong,
            ...getEffectiveVariantPrice(db, qc.ma_quy_cach, qc.gia_ban),
          };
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
          Mã tra cứu đơn hàng: <strong>{placedCode}</strong>
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Đơn hàng của bạn đã được ghi nhận ở trạng thái <strong>Chờ xác nhận</strong>.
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
        <button type="button" className="btn btn-primary" onClick={() => navigate('/?scroll=san-pham')}>
          Chọn sản phẩm
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const noteParts = [
      ghiChu.trim(),
      paymentMethod === 'bank' ? '[Chuyển khoản Vietcombank DT FOOD]' : '',
      emailHoaDon.trim() ? `[Email: ${emailHoaDon.trim()}]` : '',
    ].filter(Boolean);
    const res = placeOrder({
      ten_nguoi_nhan: tenNguoiNhan,
      so_dien_thoai_nhan: sdtNhan,
      dia_chi_giao: diaChiGiao,
      ghi_chu: noteParts.join(' '),
    });
    if (!res.ok) {
      setError(res.error ?? 'Không thể đặt hàng');
      return;
    }
    setPlacedCode(res.order?.ma_tra_cuu ?? null);
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <nav style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        <Link to="/">Trang chủ</Link> / <Link to="/gio-hang">Giỏ hàng</Link> /{' '}
        <strong style={{ color: 'var(--text-main)' }}>Thanh toán</strong>
      </nav>

      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Thanh toán đơn hàng</h1>

      <form onSubmit={handleSubmit} className="checkout-grid">
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ marginTop: 0 }}>Thông tin giao hàng</h3>
          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, marginBottom: 12, fontSize: '0.88rem' }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Họ và tên người nhận *</label>
            <input
              className="form-input"
              required
              value={tenNguoiNhan}
              onChange={(e) => setTenNguoiNhan(e.target.value)}
              placeholder="Nguyễn Văn A"
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Số điện thoại (10 số) *</label>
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
              <label className="form-label">Email nhận hóa đơn</label>
              <input
                type="email"
                className="form-input"
                value={emailHoaDon}
                onChange={(e) => setEmailHoaDon(e.target.value)}
                placeholder="khachhang@example.com"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Địa chỉ nhận hàng chi tiết *</label>
            <input
              className="form-input"
              required
              value={diaChiGiao}
              onChange={(e) => setDiaChiGiao(e.target.value)}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Ghi chú giao hàng (giờ hành chính, xuất VAT...)</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
              placeholder="Giao giờ hành chính, gọi trước 15 phút..."
            />
          </div>

          <h4 style={{ margin: '16px 0 10px' }}>Phương thức thanh toán</h4>
          <div style={{ display: 'grid', gap: 8 }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '11px 14px',
                borderRadius: 8,
                border: paymentMethod === 'cod' ? '1.5px solid var(--brand-primary)' : '1px solid var(--border)',
                background: paymentMethod === 'cod' ? 'var(--brand-mint-soft)' : '#f9fafb',
                cursor: 'pointer',
                fontSize: '0.9rem',
              }}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
              />
              <span>Thanh toán khi nhận hàng (COD)</span>
            </label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '11px 14px',
                borderRadius: 8,
                border: paymentMethod === 'bank' ? '1.5px solid var(--brand-primary)' : '1px solid var(--border)',
                background: paymentMethod === 'bank' ? 'var(--brand-mint-soft)' : '#f9fafb',
                cursor: 'pointer',
                fontSize: '0.9rem',
              }}
            >
              <input
                type="radio"
                name="pay"
                checked={paymentMethod === 'bank'}
                onChange={() => setPaymentMethod('bank')}
              />
              <span>Chuyển khoản ngân hàng (Vietcombank DT FOOD)</span>
            </label>
          </div>
        </div>

        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ margin: 0 }}>Đơn hàng ({items.length} sản phẩm)</h3>
          {items.map(({ sp, qc, so_luong, finalPrice }) => (
            <div
              key={qc.ma_quy_cach}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.88rem' }}
            >
              <span>
                {sp.ten_san_pham}{' '}
                <span style={{ color: 'var(--text-muted)' }}>({qc.ten_quy_cach})</span> ×{' '}
                <strong>{so_luong}</strong>
              </span>
              <strong>{formatVND(finalPrice * so_luong)}</strong>
            </div>
          ))}
          <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
            <span>Phí vận chuyển</span>
            <strong>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.12rem' }}>
            <strong>Tổng thanh toán</strong>
            <strong style={{ color: '#dc2626' }}>{formatVND(subtotal + shippingFee)}</strong>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }}>
            XÁC NHẬN ĐẶT HÀNG
          </button>
        </div>
      </form>
    </div>
  );
};

export const OrderLookupPage: React.FC = () => {
  const { db } = useStore();
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get('code') ?? '';
  const [keyword, setKeyword] = useState(initialCode);
  const [submitted, setSubmitted] = useState(initialCode);

  useEffect(() => {
    const code = searchParams.get('code') ?? '';
    if (code) {
      setKeyword(code);
      setSubmitted(code);
    }
  }, [searchParams]);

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
          Nhập mã tra cứu (VD: <strong>DT2026120101</strong>) hoặc số điện thoại nhận hàng (VD:{' '}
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
              <div><strong>Người nhận:</strong> {order.ten_nguoi_nhan} — {order.so_dien_thoai_nhan}</div>
              <div><strong>Địa chỉ giao:</strong> {order.dia_chi_giao}</div>
              {order.thu_cod_luc && <div><strong>Thu COD lúc:</strong> {formatDateTime(order.thu_cod_luc)}</div>}
              {order.giao_that_bai_luc && (
                <div style={{ color: '#c2410c' }}>
                  <strong>Giao thất bại lúc:</strong> {formatDateTime(order.giao_that_bai_luc)}
                  {order.ly_do_giao_that_bai ? ` — ${order.ly_do_giao_that_bai}` : ''}
                </div>
              )}
              {order.hoan_kho_luc && (
                <div style={{ color: 'var(--text-muted)' }}>
                  <strong>Hoàn kho lúc:</strong> {formatDateTime(order.hoan_kho_luc)}
                </div>
              )}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Sản phẩm &amp; Quy cách lúc đặt</th>
                    <th style={{ textAlign: 'right' }}>Đơn giá</th>
                    <th style={{ textAlign: 'center' }}>SL</th>
                    <th style={{ textAlign: 'right' }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={`${it.ma_don_hang}-${it.ma_quy_cach}`}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{it.ten_san_pham_luc_dat}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Quy cách: {it.ten_quy_cach_luc_dat}
                        </div>
                      </td>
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
