import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { OrderStatus } from '../../types';
import { formatDate, formatVND, ORDER_STATUS_META } from '../../utils/format';

export const AdminOrdersPage: React.FC = () => {
  const { orders } = useStore();
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  const filtered =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <h1 className="serif" style={{ margin: 0 }}>
          Quản lý đơn hàng ({orders.length})
        </h1>
        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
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
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Ngày đặt</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Tổng tiền</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.code}>
                <td>
                  <strong>{o.code}</strong>
                </td>
                <td>
                  {o.customerName}
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {o.customerPhone}
                  </div>
                </td>
                <td>{formatDate(o.createdAt)}</td>
                <td>{o.paymentMethod === 'cod' ? 'COD' : 'Chuyển khoản'}</td>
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
                  <Link to={`/admin/don-hang/${o.code}`} className="btn btn-outline btn-sm">
                    Xử lý
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminOrderDetailPage: React.FC = () => {
  const { orderCode } = useParams<{ orderCode: string }>();
  const { orders, updateOrderStatus } = useStore();
  const order = orders.find((o) => o.code === orderCode);

  if (!order) {
    return (
      <div className="card" style={{ padding: 26 }}>
        <h3>Không tìm thấy đơn hàng #{orderCode}</h3>
        <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
          ← Danh sách đơn hàng
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h1 className="serif" style={{ margin: 0 }}>
          Đơn hàng #{order.code}
        </h1>
        <Link to="/admin/don-hang" className="btn btn-ghost btn-sm">
          ← Quay lại danh sách
        </Link>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 14,
            marginBottom: 18,
          }}
        >
          <div>
            <div>
              <strong>Khách hàng:</strong> {order.customerName} — {order.customerPhone}
            </div>
            <div>
              <strong>Địa chỉ:</strong> {order.shippingAddress}
            </div>
            {order.note && (
              <div>
                <strong>Ghi chú:</strong> {order.note}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ fontWeight: 600, fontSize: '0.88rem' }}>Trạng thái:</label>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={order.status}
              onChange={(e) => updateOrderStatus(order.code, e.target.value as OrderStatus)}
            >
              {(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>SKU</th>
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
                  <td>{item.sku}</td>
                  <td>{formatVND(item.price)}</td>
                  <td>{item.quantity}</td>
                  <td>{formatVND(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ textAlign: 'right', marginTop: 16, fontSize: '1.15rem' }}>
          Tổng đơn hàng:{' '}
          <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(order.total)}</strong>
        </div>
      </div>
    </div>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { users, orders } = useStore();
  const customers = users.filter((u) => u.role === 'customer');

  return (
    <div>
      <h1 className="serif" style={{ margin: '0 0 18px' }}>
        Danh sách khách hàng ({customers.length})
      </h1>
      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Ngày tham gia</th>
              <th>Số đơn</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const count = orders.filter(
                (o) => o.customerId === c.id || o.customerEmail === c.email
              ).length;
              return (
                <tr key={c.id}>
                  <td>
                    <strong>{c.fullName}</strong>
                  </td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>{c.joinedAt}</td>
                  <td>{count}</td>
                  <td>
                    <Link to={`/admin/khach-hang/${c.id}`} className="btn btn-outline btn-sm">
                      Xem hồ sơ
                    </Link>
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

export const AdminCustomerDetailPage: React.FC = () => {
  const { customerId } = useParams<{ customerId: string }>();
  const { users, orders } = useStore();
  const customer = users.find((u) => u.id === customerId);

  if (!customer) {
    return (
      <div className="card" style={{ padding: 24 }}>
        <h3>Không tìm thấy khách hàng</h3>
        <Link to="/admin/khach-hang" className="btn btn-outline btn-sm">
          ← Quay lại
        </Link>
      </div>
    );
  }

  const cusOrders = orders.filter(
    (o) => o.customerId === customer.id || o.customerEmail === customer.email
  );

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="serif" style={{ margin: 0 }}>
          Khách hàng: {customer.fullName}
        </h1>
        <Link to="/admin/khach-hang" className="btn btn-ghost btn-sm">
          ← Quay lại
        </Link>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <div>
          <strong>Email:</strong> {customer.email}
        </div>
        <div>
          <strong>Điện thoại:</strong> {customer.phone}
        </div>
        <div>
          <strong>Ngày tham gia:</strong> {customer.joinedAt}
        </div>
        <div>
          <strong>Lịch nhắc mua lại đang bật:</strong>{' '}
          {customer.reminders.filter((r) => r.enabled).length}
        </div>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <h3 style={{ marginTop: 0 }}>Lịch sử đơn hàng ({cusOrders.length})</h3>
        {cusOrders.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>Chưa có đơn hàng nào.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Ngày</th>
                <th>Trạng thái</th>
                <th>Tổng tiền</th>
              </tr>
            </thead>
            <tbody>
              {cusOrders.map((o) => (
                <tr key={o.code}>
                  <td>
                    <Link to={`/admin/don-hang/${o.code}`} style={{ fontWeight: 700 }}>
                      {o.code}
                    </Link>
                  </td>
                  <td>{formatDate(o.createdAt)}</td>
                  <td>{ORDER_STATUS_META[o.status].label}</td>
                  <td>{formatVND(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export const AdminReportsPage: React.FC = () => {
  const { categories, products, orders } = useStore();
  const topProducts = [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 6);

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <h1 className="serif" style={{ margin: 0 }}>
        Báo cáo doanh thu &amp; hiệu quả sản phẩm
      </h1>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Phân bổ sản phẩm theo danh mục</h3>
        <div style={{ display: 'grid', gap: 12 }}>
          {categories.map((c) => {
            const count = products.filter((p) => p.categorySlug === c.slug).length;
            const sold = products
              .filter((p) => p.categorySlug === c.slug)
              .reduce((s, p) => s + p.soldCount, 0);
            const pct = Math.min(100, Math.round((sold / 2000) * 100));
            return (
              <div key={c.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <strong>{c.name}</strong>
                  <span>
                    {count} sản phẩm • Đã bán {sold}
                  </span>
                </div>
                <div
                  style={{
                    height: 10,
                    background: '#eceae2',
                    borderRadius: 99,
                    marginTop: 6,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, var(--brand-primary), var(--brand-gold))',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>Top sản phẩm bán chạy nhất</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Thương hiệu</th>
              <th>Lượt bán</th>
              <th>Đánh giá</th>
            </tr>
          </thead>
          <tbody>
            {topProducts.map((p) => (
              <tr key={p.id}>
                <td>
                  <strong>{p.name}</strong>
                </td>
                <td>{p.brand}</td>
                <td>{p.soldCount}</td>
                <td>{p.rating.toFixed(1)} ★</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <strong>Tổng số đơn hàng trong hệ thống:</strong> {orders.length} đơn.
      </div>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div style={{ maxWidth: 700 }}>
      <h1 className="serif" style={{ margin: '0 0 18px' }}>
        Cài đặt cửa hàng
      </h1>
      <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
        <div className="form-group">
          <label className="form-label">Tên công ty</label>
          <input
            className="form-input"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Hotline</label>
            <input
              className="form-input"
              value={form.hotline}
              onChange={(e) => setForm({ ...form, hotline: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email liên hệ</label>
            <input
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Địa chỉ nhà máy / trụ sở</label>
          <input
            className="form-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Thông tin chuyển khoản ngân hàng</label>
          <input
            className="form-input"
            value={form.bankInfo}
            onChange={(e) => setForm({ ...form, bankInfo: e.target.value })}
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Ngưỡng miễn phí ship (VND)</label>
            <input
              type="number"
              className="form-input"
              value={form.freeShipThreshold}
              onChange={(e) => setForm({ ...form, freeShipThreshold: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phí ship mặc định (VND)</label>
            <input
              type="number"
              className="form-input"
              value={form.defaultShippingFee}
              onChange={(e) => setForm({ ...form, defaultShippingFee: Number(e.target.value) })}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary">
          Lưu cài đặt
        </button>
      </form>
    </div>
  );
};
