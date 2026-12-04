import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDate,
  formatVND,
  getProductUrl,
  ORDER_STATUS_META,
} from '../utils/format';
import { Order } from '../types';

export const CartPage: React.FC = () => {
  const { cart, products, settings, updateCartQty, removeFromCart } = useStore();

  const detailedItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          const variant = product?.variants.find((v) => v.id === ci.variantId);
          if (!product || !variant) return null;
          return { ...ci, product, variant };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [cart, products]
  );

  const subtotal = detailedItems.reduce((s, i) => s + i.variant.price * i.quantity, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShipThreshold ? 0 : settings.defaultShippingFee;

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Giỏ hàng</strong>
      </nav>

      <h1 className="serif" style={{ margin: '8px 0 22px' }}>
        Giỏ hàng của bạn
      </h1>

      {detailedItems.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <ShoppingBag size={44} color="var(--brand-gold)" style={{ margin: '0 auto 12px' }} />
          <h3>Giỏ hàng đang trống</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
            Hãy chọn thêm các sản phẩm Yến sào &amp; Rong nho chính hãng từ DT FOOD.
          </p>
          <Link to="/san-pham" className="btn btn-primary">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.6fr) minmax(290px, 0.9fr)',
            gap: 24,
            alignItems: 'start',
          }}
        >
          <div className="card table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Đơn giá</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {detailedItems.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <img
                          src={item.variant.image || item.product.images[0]}
                          alt={item.product.name}
                          style={{
                            width: 64,
                            height: 52,
                            objectFit: 'cover',
                            borderRadius: 8,
                            border: '1px solid var(--border)',
                          }}
                        />
                        <div>
                          <Link
                            to={getProductUrl(item.product)}
                            style={{ fontWeight: 700, display: 'block' }}
                          >
                            {item.product.name}
                          </Link>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {item.variant.label} ({item.variant.sku})
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>{formatVND(item.variant.price)}</td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            updateCartQty(item.productId, item.variantId, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <strong style={{ minWidth: 24, textAlign: 'center' }}>
                          {item.quantity}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            updateCartQty(item.productId, item.variantId, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <strong>{formatVND(item.variant.price * item.quantity)}</strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        aria-label="Xóa sản phẩm"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ marginTop: 0 }}>Tóm tắt đơn hàng</h3>
            <div style={{ display: 'grid', gap: 10, fontSize: '0.94rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tạm tính</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Phí vận chuyển</span>
                <strong>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</strong>
              </div>
              {shippingFee > 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--brand-primary)' }}>
                  Mua thêm {formatVND(settings.freeShipThreshold - subtotal)} để được miễn phí vận
                  chuyển!
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px solid var(--border)',
                  paddingTop: 12,
                  fontSize: '1.15rem',
                }}
              >
                <strong>Tổng cộng</strong>
                <strong style={{ color: 'var(--brand-primary)' }}>
                  {formatVND(subtotal + shippingFee)}
                </strong>
              </div>
            </div>

            <Link
              to="/thanh-toan"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 20 }}
            >
              Tiến hành thanh toán
            </Link>
            <Link
              to="/san-pham"
              className="btn btn-ghost"
              style={{ width: '100%', marginTop: 10 }}
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const { cart, products, currentUser, settings, placeOrder } = useStore();
  const defaultAddr = currentUser?.addresses.find((a) => a.isDefault) ?? currentUser?.addresses[0];

  const [customerName, setCustomerName] = useState(
    defaultAddr?.fullName ?? currentUser?.fullName ?? ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    defaultAddr?.phone ?? currentUser?.phone ?? ''
  );
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? '');
  const [shippingAddress, setShippingAddress] = useState(
    defaultAddr ? `${defaultAddr.street}, ${defaultAddr.district}, ${defaultAddr.province}` : ''
  );
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank_transfer'>('cod');
  const [note, setNote] = useState('');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const detailedItems = useMemo(
    () =>
      cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          const variant = product?.variants.find((v) => v.id === ci.variantId);
          if (!product || !variant) return null;
          return { ...ci, product, variant };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [cart, products]
  );

  const subtotal = detailedItems.reduce((s, i) => s + i.variant.price * i.quantity, 0);
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShipThreshold ? 0 : settings.defaultShippingFee;

  if (completedOrder) {
    return (
      <div className="container" style={{ padding: '40px 20px 60px', maxWidth: 680 }}>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <CheckCircle2 size={54} color="var(--brand-primary)" style={{ margin: '0 auto 14px' }} />
          <h1 className="serif" style={{ margin: '0 0 8px' }}>
            Đặt hàng thành công!
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Cảm ơn quý khách đã tin chọn sản phẩm từ Công Ty Cổ Phần DT FOOD.
          </p>
          <div
            style={{
              background: '#f6f3eb',
              borderRadius: 12,
              padding: 18,
              margin: '20px 0',
              textAlign: 'left',
            }}
          >
            <div>
              Mã đơn hàng: <strong>{completedOrder.code}</strong>
            </div>
            <div>
              Người nhận: <strong>{completedOrder.customerName}</strong> ({completedOrder.customerPhone})
            </div>
            <div>Địa chỉ: {completedOrder.shippingAddress}</div>
            <div>
              Tổng thanh toán: <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(completedOrder.total)}</strong>
            </div>
            {completedOrder.paymentMethod === 'bank_transfer' && (
              <div style={{ marginTop: 10, fontSize: '0.88rem', color: 'var(--brand-primary-dark)' }}>
                <strong>Thông tin chuyển khoản:</strong> {settings.bankInfo} (Nội dung: {completedOrder.code})
              </div>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link
              to={`/tra-cuu-don-hang?code=${completedOrder.code}`}
              className="btn btn-primary"
            >
              Tra cứu đơn hàng
            </Link>
            <Link to="/" className="btn btn-outline">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="container" style={{ padding: '40px 20px', maxWidth: 600 }}>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <h2>Chưa có sản phẩm để thanh toán</h2>
          <Link to="/san-pham" className="btn btn-primary" style={{ marginTop: 12 }}>
            Chọn sản phẩm ngay
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder({
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      paymentMethod,
      note,
    });
    if (order) setCompletedOrder(order);
  };

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/gio-hang">Giỏ hàng</Link>
        <span>/</span>
        <strong>Thanh toán</strong>
      </nav>

      <h1 className="serif" style={{ margin: '8px 0 22px' }}>
        Thanh toán đơn hàng
      </h1>

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.35fr) minmax(300px, 0.9fr)',
          gap: 24,
          alignItems: 'start',
        }}
      >
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginTop: 0 }}>Thông tin giao hàng</h3>
          <div className="form-group">
            <label className="form-label">Họ và tên người nhận *</label>
            <input
              required
              className="form-input"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Số điện thoại *</label>
              <input
                required
                className="form-input"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email nhận hóa đơn</label>
              <input
                type="email"
                className="form-input"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Địa chỉ nhận hàng *</label>
            <input
              required
              className="form-input"
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Ghi chú giao hàng</label>
            <textarea
              rows={2}
              className="form-textarea"
              placeholder="Ví dụ: Giao giờ hành chính, xuất hóa đơn VAT..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <h3>Phương thức thanh toán</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            <label
              className="card"
              style={{
                padding: 14,
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                cursor: 'pointer',
                borderColor: paymentMethod === 'cod' ? 'var(--brand-primary)' : 'var(--border)',
              }}
            >
              <input
                type="radio"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
              />
              <div>
                <strong>Thanh toán khi nhận hàng (COD)</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Kiểm tra hàng nguyên vẹn trước khi thanh toán.
                </div>
              </div>
            </label>

            <label
              className="card"
              style={{
                padding: 14,
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                cursor: 'pointer',
                borderColor:
                  paymentMethod === 'bank_transfer' ? 'var(--brand-primary)' : 'var(--border)',
              }}
            >
              <input
                type="radio"
                checked={paymentMethod === 'bank_transfer'}
                onChange={() => setPaymentMethod('bank_transfer')}
              />
              <div>
                <strong>Chuyển khoản ngân hàng (Vietcombank DT FOOD)</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {settings.bankInfo}
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ marginTop: 0 }}>Đơn hàng ({detailedItems.length} sản phẩm)</h3>
          <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
            {detailedItems.map((i) => (
              <div
                key={`${i.productId}-${i.variantId}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.88rem',
                }}
              >
                <div>
                  <strong>{i.product.name}</strong>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {i.variant.label} × {i.quantity}
                  </div>
                </div>
                <strong>{formatVND(i.variant.price * i.quantity)}</strong>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: 12,
              display: 'grid',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Tạm tính</span>
              <strong>{formatVND(subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Phí giao hàng</span>
              <strong>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.15rem',
                paddingTop: 8,
                borderTop: '1px dashed var(--border)',
              }}
            >
              <strong>Tổng thanh toán</strong>
              <strong style={{ color: 'var(--brand-primary)' }}>
                {formatVND(subtotal + shippingFee)}
              </strong>
            </div>
          </div>

          <button type="submit" className="btn btn-gold" style={{ width: '100%', marginTop: 18 }}>
            Xác nhận đặt hàng
          </button>
        </div>
      </form>
    </div>
  );
};

export const OrderLookupPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') ?? '';
  const [codeInput, setCodeInput] = useState(initialCode);
  const { orders } = useStore();

  const foundOrder = initialCode
    ? orders.find((o) => o.code.toLowerCase() === initialCode.trim().toLowerCase())
    : undefined;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim();
    setSearchParams(cleaned ? { code: cleaned } : {});
  };

  return (
    <div className="container" style={{ paddingBottom: 48, maxWidth: 820 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Tra cứu đơn hàng</strong>
      </nav>

      <div className="card" style={{ padding: 28, marginBottom: 24 }}>
        <h1 className="serif" style={{ marginTop: 0 }}>
          Tra cứu trạng thái đơn hàng
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Nhập mã đơn hàng của bạn (ví dụ mẫu: <code>DT20261201</code>, <code>DT20261202</code>,{' '}
          <code>DT20261203</code>) để kiểm tra tiến độ giao nhận.
        </p>
        <form onSubmit={handleLookup} style={{ display: 'flex', gap: 10 }}>
          <input
            className="form-input"
            placeholder="Nhập mã đơn hàng (VD: DT20261201)..."
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={17} /> Tra cứu
          </button>
        </form>
      </div>

      {initialCode && !foundOrder && (
        <div className="card" style={{ padding: 28, textAlign: 'center' }}>
          <p style={{ color: 'var(--danger)', fontWeight: 600 }}>
            Không tìm thấy đơn hàng có mã "{initialCode}".
          </p>
        </div>
      )}

      {foundOrder && (
        <div className="card" style={{ padding: 26 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <h2 style={{ margin: 0 }}>Đơn hàng #{foundOrder.code}</h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Ngày đặt: {formatDate(foundOrder.createdAt)}
              </span>
            </div>
            <span
              className="badge"
              style={{
                background: ORDER_STATUS_META[foundOrder.status].bg,
                color: ORDER_STATUS_META[foundOrder.status].color,
                fontSize: '0.85rem',
                padding: '6px 14px',
              }}
            >
              {ORDER_STATUS_META[foundOrder.status].label}
            </span>
          </div>

          <div style={{ marginBottom: 18, fontSize: '0.92rem' }}>
            <div>
              <strong>Người nhận:</strong> {foundOrder.customerName} — {foundOrder.customerPhone}
            </div>
            <div>
              <strong>Địa chỉ:</strong> {foundOrder.shippingAddress}
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {foundOrder.items.map((item) => (
                  <tr key={`${item.productId}-${item.variantId}`}>
                    <td>
                      <strong>{item.productName}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.variantLabel} ({item.sku})
                      </div>
                    </td>
                    <td>{item.quantity}</td>
                    <td>{formatVND(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: 'right', marginTop: 16, fontSize: '1.1rem' }}>
            Tổng cộng:{' '}
            <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(foundOrder.total)}</strong>
          </div>
        </div>
      )}
    </div>
  );
};
