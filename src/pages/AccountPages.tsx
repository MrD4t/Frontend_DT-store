import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  BellRing,
  LogOut,
  MapPin,
  Package,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDate, formatVND, ORDER_STATUS_META } from '../utils/format';

export const AccountLayout: React.FC = () => {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="container">
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Thông tin khách hàng</strong>
      </nav>

      <div className="account-shell">
        <aside className="card account-nav">
          <div style={{ padding: '4px 10px 14px', borderBottom: '1px solid var(--border)', marginBottom: 10 }}>
            <strong>{currentUser?.fullName}</strong>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {currentUser?.email}
            </div>
          </div>
          <NavLink to="/thong-tin-khach-hang/thong-tin-ca-nhan" className="account-nav-link">
            <User size={17} /> Thông tin cá nhân
          </NavLink>
          <NavLink to="/thong-tin-khach-hang/don-hang" className="account-nav-link">
            <Package size={17} /> Đơn hàng của tôi
          </NavLink>
          <NavLink to="/thong-tin-khach-hang/dia-chi" className="account-nav-link">
            <MapPin size={17} /> Sổ địa chỉ
          </NavLink>
          <NavLink to="/thong-tin-khach-hang/nhac-mua-lai" className="account-nav-link">
            <BellRing size={17} /> Nhắc mua lại
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="account-nav-link"
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--danger)',
            }}
          >
            <LogOut size={17} /> Đăng xuất
          </button>
        </aside>

        <section>
          <Outlet />
        </section>
      </div>
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile } = useStore();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
  };

  return (
    <div className="card" style={{ padding: 26 }}>
      <h2 className="serif" style={{ marginTop: 0 }}>
        Thông tin cá nhân
      </h2>
      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <div className="form-group">
          <label className="form-label">Email đăng nhập</label>
          <input className="form-input" value={currentUser?.email ?? ''} disabled />
        </div>
        <div className="form-group">
          <label className="form-label">Họ và tên</label>
          <input
            required
            className="form-input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Số điện thoại</label>
          <input
            required
            className="form-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Lưu thay đổi
        </button>
      </form>
    </div>
  );
};

export const CustomerOrdersPage: React.FC = () => {
  const { currentUser, orders } = useStore();
  const myOrders = orders.filter(
    (o) => o.customerId === currentUser?.id || o.customerEmail === currentUser?.email
  );

  return (
    <div className="card" style={{ padding: 26 }}>
      <h2 className="serif" style={{ marginTop: 0 }}>
        Đơn hàng của tôi ({myOrders.length})
      </h2>
      {myOrders.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Bạn chưa có đơn hàng nào.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Ngày đặt</th>
                <th>Trạng thái</th>
                <th>Tổng tiền</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {myOrders.map((o) => (
                <tr key={o.code}>
                  <td>
                    <strong>{o.code}</strong>
                  </td>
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
                  <td>
                    <Link
                      to={`/thong-tin-khach-hang/don-hang/${o.code}`}
                      className="btn btn-outline btn-sm"
                    >
                      Chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const CustomerOrderDetailPage: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const { orders } = useStore();
  const order = orders.find((o) => o.code === orderCode);

  if (!order) {
    return (
      <div className="card" style={{ padding: 26 }}>
        <h3>Không tìm thấy đơn hàng #{orderCode}</h3>
        <Link to="/thong-tin-khach-hang/don-hang" className="btn btn-outline btn-sm">
          Quay lại danh sách đơn hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 26 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 className="serif" style={{ margin: 0 }}>
            Chi tiết đơn hàng #{order.code}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Đặt ngày {formatDate(order.createdAt)}
          </span>
        </div>
        <span
          className="badge"
          style={{
            background: ORDER_STATUS_META[order.status].bg,
            color: ORDER_STATUS_META[order.status].color,
          }}
        >
          {ORDER_STATUS_META[order.status].label}
        </span>
      </div>

      <p style={{ fontSize: '0.92rem' }}>
        <strong>Giao tới:</strong> {order.customerName} ({order.customerPhone}) — {order.shippingAddress}
      </p>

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
            {order.items.map((item) => (
              <tr key={`${item.productId}-${item.variantId}`}>
                <td>
                  <strong>{item.productName}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {item.variantLabel}
                  </div>
                </td>
                <td>{formatVND(item.price)}</td>
                <td>{item.quantity}</td>
                <td>{formatVND(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
        <Link to="/thong-tin-khach-hang/don-hang" className="btn btn-ghost btn-sm">
          ← Quay lại
        </Link>
        <div style={{ fontSize: '1.1rem' }}>
          Tổng thanh toán:{' '}
          <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(order.total)}</strong>
        </div>
      </div>
    </div>
  );
};

export const AddressesPage: React.FC = () => {
  const { currentUser, addAddress, deleteAddress, setDefaultAddress } = useStore();
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [street, setStreet] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress({ fullName, phone, province, district, street, isDefault: false });
    setProvince('');
    setDistrict('');
    setStreet('');
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="card" style={{ padding: 24 }}>
        <h2 className="serif" style={{ marginTop: 0 }}>
          Sổ địa chỉ giao hàng
        </h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {currentUser?.addresses.map((addr) => (
            <div
              key={addr.id}
              className="card"
              style={{
                padding: 16,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong>{addr.fullName}</strong> • {addr.phone}{' '}
                {addr.isDefault && <span className="badge badge-green">Mặc định</span>}
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {addr.street}, {addr.district}, {addr.province}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {!addr.isDefault && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setDefaultAddress(addr.id)}
                  >
                    Đặt mặc định
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteAddress(addr.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Thêm địa chỉ mới</h3>
        <form onSubmit={handleAdd}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Người nhận</label>
              <input
                required
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input
                required
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tỉnh / Thành phố</label>
              <input
                required
                className="form-input"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Quận / Huyện</label>
              <input
                required
                className="form-input"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Địa chỉ chi tiết</label>
            <input
              required
              className="form-input"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Thêm địa chỉ
          </button>
        </form>
      </div>
    </div>
  );
};

export const RepurchaseRemindersPage: React.FC = () => {
  const { currentUser, products, addReminder, toggleReminder, deleteReminder, addToCart } =
    useStore();
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [intervalDays, setIntervalDays] = useState(30);
  const [note, setNote] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find((p) => p.id === productId);
    const variant = product?.variants[0];
    if (!product || !variant) return;
    const nextDate = new Date(Date.now() + intervalDays * 86400000).toISOString().slice(0, 10);
    addReminder({
      productId: product.id,
      variantId: variant.id,
      intervalDays,
      nextDate,
      enabled: true,
      note,
    });
    setNote('');
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="card" style={{ padding: 24 }}>
        <h2 className="serif" style={{ marginTop: 0 }}>
          Nhắc mua lại định kỳ
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Chủ động nhận nhắc nhở bổ sung Yến sào &amp; Rong nho cho gia đình đúng chu kỳ.
        </p>

        <div style={{ display: 'grid', gap: 12 }}>
          {currentUser?.reminders.map((r) => {
            const product = products.find((p) => p.id === r.productId);
            const variant = product?.variants.find((v) => v.id === r.variantId);
            if (!product || !variant) return null;
            return (
              <div
                key={r.id}
                className="card"
                style={{
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>{product.name}</strong> ({variant.label})
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Chu kỳ: mỗi {r.intervalDays} ngày • Lần nhắc kế tiếp: <strong>{r.nextDate}</strong>
                  </div>
                  {r.note && <div style={{ fontSize: '0.82rem', color: 'var(--brand-primary)' }}>{r.note}</div>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => addToCart(product.id, variant.id, 1)}
                  >
                    <ShoppingCart size={14} /> Mua lại ngay
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${r.enabled ? 'btn-outline' : 'btn-ghost'}`}
                    onClick={() => toggleReminder(r.id)}
                  >
                    {r.enabled ? 'Đang bật' : 'Tạm tắt'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteReminder(r.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Tạo lịch nhắc mới</h3>
        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Sản phẩm cần nhắc</label>
              <select
                className="form-select"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Chu kỳ nhắc (ngày)</label>
              <select
                className="form-select"
                value={intervalDays}
                onChange={(e) => setIntervalDays(Number(e.target.value))}
              >
                <option value={14}>Mỗi 14 ngày</option>
                <option value={21}>Mỗi 21 ngày</option>
                <option value={30}>Mỗi 30 ngày</option>
                <option value={45}>Mỗi 45 ngày</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Ghi chú</label>
            <input
              className="form-input"
              placeholder="Ví dụ: Bồi bổ cho bé / Biếu ông bà..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Tạo lịch nhắc
          </button>
        </form>
      </div>
    </div>
  );
};
