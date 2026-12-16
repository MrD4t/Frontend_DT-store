import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  LogOut,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDateTime,
  formatVND,
  getDefaultVariant,
  getEffectiveVariantPrice,
  getOrderItems,
  getOrderSubtotal,
  getOrderTotal,
  getProductPrimaryImage,
  getVariantPrimaryImage,
  handleImageError,
  ORDER_STATUS_META,
} from '../utils/format';

export const AccountLayout: React.FC = () => {
  const { db, currentCustomer, logoutCustomer } = useStore();
  const navigate = useNavigate();

  if (!currentCustomer) return null;

  const myOrderCount = db.don_hang.filter(
    (d) =>
      d.ma_khach_hang === currentCustomer.ma_khach_hang ||
      d.so_dien_thoai_nhan === currentCustomer.so_dien_thoai
  ).length;

  const myReviewCount = db.danh_gia_san_pham.filter(
    (r) => r.ma_khach_hang === currentCustomer.ma_khach_hang
  ).length;

  const displayName = currentCustomer.ho_ten?.trim() || 'Khách hàng';
  const avatarChar = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logoutCustomer();
    navigate('/');
  };

  return (
    <div className="account-shell">
      <aside className="card account-sidebar">
        <div className="account-user-header">
          <div className="account-user-info">
            <span className="account-avatar" aria-hidden="true">
              {avatarChar}
            </span>
            <div className="account-user-meta">
              <strong>{displayName}</strong>
              <span>{currentCustomer.so_dien_thoai}</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-danger btn-sm account-logout-mobile"
            onClick={handleLogout}
          >
            <LogOut size={14} /> Đăng xuất
          </button>
        </div>

        <nav className="account-nav-list" aria-label="Menu tài khoản">
          <NavLink
            to="/thong-tin-khach-hang/thong-tin-ca-nhan"
            className={({ isActive }) => `account-nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="account-nav-link-main">
              <User size={16} />
              <span>Hồ sơ cá nhân</span>
            </span>
          </NavLink>

          <NavLink
            to="/thong-tin-khach-hang/don-hang"
            className={({ isActive }) => `account-nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="account-nav-link-main">
              <Package size={16} />
              <span>Đơn hàng</span>
            </span>
            <span className="account-nav-badge">{myOrderCount}</span>
          </NavLink>

          <NavLink
            to="/thong-tin-khach-hang/danh-gia"
            className={({ isActive }) => `account-nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="account-nav-link-main">
              <Star size={16} />
              <span>Đã đánh giá</span>
            </span>
            <span className="account-nav-badge">{myReviewCount}</span>
          </NavLink>
        </nav>

        <button
          type="button"
          className="btn btn-outline btn-sm account-logout-desktop"
          onClick={handleLogout}
        >
          <LogOut size={15} /> Đăng xuất
        </button>
      </aside>

      <div className="account-content">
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

  useEffect(() => {
    if (!currentCustomer) return;
    setHoTen(currentCustomer.ho_ten ?? '');
    setEmail(currentCustomer.email ?? '');
    setDiaChi(currentCustomer.dia_chi ?? '');
  }, [currentCustomer]);

  if (!currentCustomer) return null;

  return (
    <div className="card account-card">
      <div className="account-card-head">
        <div>
          <h2>Hồ sơ khách hàng</h2>
          <p className="account-card-sub">
            Quản lý thông tin liên hệ và địa chỉ giao hàng mặc định của bạn.
          </p>
        </div>
        {currentCustomer.xac_minh_so_dien_thoai_luc && (
          <span className="account-verified-pill">
            <ShieldCheck size={14} /> Đã xác minh OTP · {formatDateTime(currentCustomer.xac_minh_so_dien_thoai_luc)}
          </span>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateCustomerProfile({ ho_ten: hoTen, email, dia_chi: diaChi });
        }}
      >
        <div className="account-form-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Số điện thoại</label>
            <input
              className="form-input"
              value={currentCustomer.so_dien_thoai}
              disabled
              style={{ background: '#f5f6f4', color: 'var(--text-muted)' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Họ và tên</label>
            <input
              className="form-input"
              placeholder="Nhập họ và tên của bạn"
              value={hoTen}
              onChange={(e) => setHoTen(e.target.value)}
            />
          </div>

          <div className="form-group account-form-full" style={{ marginBottom: 0 }}>
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group account-form-full" style={{ marginBottom: 0 }}>
            <label className="form-label">Địa chỉ giao hàng mặc định</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              value={diaChi}
              onChange={(e) => setDiaChi(e.target.value)}
            />
          </div>
        </div>

        <div className="account-form-actions">
          <button type="submit" className="btn btn-primary">
            Lưu thông tin
          </button>
        </div>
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
    <div className="card account-card">
      <div className="account-card-head">
        <div>
          <h2>Đơn hàng của tôi ({myOrders.length})</h2>
          <p className="account-card-sub">
            Theo dõi trạng thái và lịch sử các đơn hàng đã đặt tại Siêu thị DT.
          </p>
        </div>
      </div>

      {myOrders.length === 0 ? (
        <div style={{ padding: '28px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShoppingBag size={36} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
          <p style={{ margin: '0 0 14px' }}>Bạn chưa có đơn hàng nào.</p>
          <Link to="/?scroll=san-pham" state={{ scrollToProducts: Date.now() }} className="btn btn-primary btn-sm">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="table-wrap account-order-desktop">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã tra cứu</th>
                  <th>Ngày đặt</th>
                  <th>Sản phẩm</th>
                  <th>Trạng thái</th>
                  <th>Tổng tiền</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {myOrders.map((o) => {
                  const meta = ORDER_STATUS_META[o.trang_thai];
                  const itemCount = getOrderItems(db, o.ma_don_hang).reduce(
                    (s, it) => s + it.so_luong,
                    0
                  );
                  return (
                    <tr key={o.ma_don_hang}>
                      <td>
                        <strong>{o.ma_tra_cuu}</strong>
                      </td>
                      <td>{formatDateTime(o.ngay_dat)}</td>
                      <td>{itemCount} SP</td>
                      <td>
                        <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--brand-primary)' }}>
                          {formatVND(getOrderTotal(db, o))}
                        </strong>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          to={`/thong-tin-khach-hang/don-hang/${o.ma_tra_cuu}`}
                          className="btn btn-outline btn-sm"
                        >
                          Chi tiết
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="account-order-mobile">
            {myOrders.map((o) => {
              const meta = ORDER_STATUS_META[o.trang_thai];
              const items = getOrderItems(db, o.ma_don_hang);
              const itemCount = items.reduce((s, it) => s + it.so_luong, 0);
              return (
                <Link
                  key={o.ma_don_hang}
                  to={`/thong-tin-khach-hang/don-hang/${o.ma_tra_cuu}`}
                  className="account-order-card"
                >
                  <div className="account-order-card-top">
                    <strong style={{ fontSize: '0.94rem', color: 'var(--text-main)' }}>
                      {o.ma_tra_cuu}
                    </strong>
                    <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="account-order-card-meta">
                    <span>Ngày đặt: {formatDateTime(o.ngay_dat)}</span>
                    <span>
                      {itemCount} sản phẩm
                      {items[0] ? ` · ${items[0].ten_san_pham_luc_dat} (${items[0].ten_quy_cach_luc_dat})` : ''}
                      {items.length > 1 ? ` (+${items.length - 1} loại khác)` : ''}
                    </span>
                  </div>

                  <div className="account-order-card-foot">
                    <strong style={{ color: '#b91c1c', fontSize: '0.96rem' }}>
                      {formatVND(getOrderTotal(db, o))}
                    </strong>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        color: 'var(--brand-primary)',
                      }}
                    >
                      Xem chi tiết <ChevronRight size={15} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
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
      <div className="card account-card" style={{ textAlign: 'center', padding: 32 }}>
        <h3 style={{ marginTop: 0 }}>Không tìm thấy đơn hàng {orderCode}</h3>
        <Link to="/thong-tin-khach-hang/don-hang" className="btn btn-outline btn-sm">
          <ArrowLeft size={14} /> Quay lại danh sách đơn hàng
        </Link>
      </div>
    );
  }

  const items = getOrderItems(db, order.ma_don_hang);
  const subtotal = getOrderSubtotal(db, order.ma_don_hang);
  const total = getOrderTotal(db, order);
  const meta = ORDER_STATUS_META[order.trang_thai];

  return (
    <div className="card account-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="account-card-head" style={{ marginBottom: 0 }}>
        <div>
          <Link
            to="/thong-tin-khach-hang/don-hang"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'var(--brand-primary)',
              marginBottom: 6,
            }}
          >
            <ArrowLeft size={14} /> Danh sách đơn hàng
          </Link>
          <h2>Đơn hàng {order.ma_tra_cuu}</h2>
        </div>
        <span className="badge" style={{ background: meta.bg, color: meta.color, padding: '5px 12px', fontSize: '0.78rem' }}>
          {meta.label}
        </span>
      </div>

      <div className="account-detail-grid">
        <div className="account-info-box">
          <div className="account-info-box-title">Thông tin người nhận</div>
          <div className="account-info-row">
            <User size={15} />
            <strong>{order.ten_nguoi_nhan}</strong>
          </div>
          <div className="account-info-row">
            <Phone size={15} />
            <span>{order.so_dien_thoai_nhan}</span>
          </div>
          <div className="account-info-row">
            <MapPin size={15} />
            <span>{order.dia_chi_giao}</span>
          </div>
        </div>

        <div className="account-info-box">
          <div className="account-info-box-title">Thời gian &amp; thanh toán</div>
          <div className="account-info-row">
            <Calendar size={15} />
            <span>Ngày đặt: {formatDateTime(order.ngay_dat)}</span>
          </div>
          <div className="account-info-row">
            <Package size={15} />
            <span>Thanh toán khi nhận hàng (COD)</span>
          </div>
          {order.thu_cod_luc && (
            <div className="account-info-row">
              <ShieldCheck size={15} />
              <span>Thu COD lúc: {formatDateTime(order.thu_cod_luc)}</span>
            </div>
          )}
          {order.giao_that_bai_luc && (
            <div className="account-info-row" style={{ color: '#c2410c' }}>
              <span>
                Giao thất bại lúc: {formatDateTime(order.giao_that_bai_luc)}
                {order.ly_do_giao_that_bai ? ` (${order.ly_do_giao_that_bai})` : ''}
              </span>
            </div>
          )}
          {order.hoan_kho_luc && (
            <div className="account-info-row" style={{ color: 'var(--text-muted)' }}>
              <span>Đã hoàn kho lúc: {formatDateTime(order.hoan_kho_luc)}</span>
            </div>
          )}
          {order.ghi_chu && (
            <div className="account-info-row" style={{ color: 'var(--text-muted)' }}>
              <span>Ghi chú: {order.ghi_chu}</span>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Items Table */}
      <div className="table-wrap account-order-desktop">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Đơn giá</th>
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
                    {it.ten_quy_cach_luc_dat}
                  </div>
                </td>
                <td>{formatVND(it.don_gia_luc_dat)}</td>
                <td style={{ textAlign: 'center' }}>{it.so_luong}</td>
                <td style={{ textAlign: 'right' }}>
                  <strong>{formatVND(it.don_gia_luc_dat * it.so_luong)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Items List */}
      <div className="account-order-mobile">
        {items.map((it) => (
          <div key={`${it.ma_don_hang}-${it.ma_quy_cach}`} className="account-order-card" style={{ gap: 6 }}>
            <strong style={{ fontSize: '0.88rem', lineHeight: 1.4 }}>{it.ten_san_pham_luc_dat}</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Quy cách: {it.ten_quy_cach_luc_dat}
            </span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              <span>
                {formatVND(it.don_gia_luc_dat)} × {it.so_luong}
              </span>
              <strong style={{ color: 'var(--text-main)' }}>
                {formatVND(it.don_gia_luc_dat * it.so_luong)}
              </strong>
            </div>
          </div>
        ))}
      </div>

      <div className="account-summary-box">
        <div className="account-summary-row">
          <span>Tạm tính</span>
          <span>{formatVND(subtotal)}</span>
        </div>
        <div className="account-summary-row">
          <span>Phí giao hàng</span>
          <span>{order.phi_giao_hang === 0 ? 'Miễn phí' : formatVND(order.phi_giao_hang)}</span>
        </div>
        <div className="account-summary-row account-summary-total">
          <span>Tổng cộng</span>
          <strong style={{ color: '#b91c1c' }}>{formatVND(total)}</strong>
        </div>
      </div>
    </div>
  );
};

export const CustomerReviewsPage: React.FC = () => {
  const { db, currentCustomer, addToCart } = useStore();
  const [starFilter, setStarFilter] = useState<number | null>(null);
  if (!currentCustomer) return null;

  const allMyReviews = db.danh_gia_san_pham
    .filter((r) => r.ma_khach_hang === currentCustomer.ma_khach_hang)
    .slice()
    .sort((a, b) => b.ngay_tao.localeCompare(a.ngay_tao));

  const myReviews =
    starFilter === null
      ? allMyReviews
      : allMyReviews.filter((r) => r.so_sao === starFilter);

  const avgStars =
    allMyReviews.length > 0
      ? (allMyReviews.reduce((sum, r) => sum + r.so_sao, 0) / allMyReviews.length).toFixed(1)
      : null;

  return (
    <div className="card account-card">
      <div className="account-card-head">
        <div>
          <h2>Sản phẩm đã đánh giá ({allMyReviews.length})</h2>
          <p className="account-card-sub">
            Xem lại các sản phẩm bạn đã gửi nhận xét và đánh giá tại Siêu thị DT.
          </p>
        </div>
        {avgStars && (
          <span className="account-review-avg-pill">
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
            Trung bình {avgStars} / 5
          </span>
        )}
      </div>

      {allMyReviews.length > 1 && (
        <div className="account-review-filters" role="group" aria-label="Lọc theo số sao">
          <button
            type="button"
            className={`account-review-filter-btn ${starFilter === null ? 'active' : ''}`}
            onClick={() => setStarFilter(null)}
          >
            Tất cả ({allMyReviews.length})
          </button>
          {[5, 4, 3, 2, 1].map((s) => {
            const count = allMyReviews.filter((r) => r.so_sao === s).length;
            if (count === 0) return null;
            return (
              <button
                key={s}
                type="button"
                className={`account-review-filter-btn ${starFilter === s ? 'active' : ''}`}
                onClick={() => setStarFilter(starFilter === s ? null : s)}
              >
                {s} <Star size={12} fill="#f59e0b" color="#f59e0b" /> ({count})
              </button>
            );
          })}
        </div>
      )}

      {allMyReviews.length === 0 ? (
        <div style={{ padding: '28px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Star size={36} style={{ margin: '0 auto 10px', opacity: 0.35 }} />
          <p style={{ margin: '0 0 14px' }}>Bạn chưa đánh giá sản phẩm nào.</p>
          <Link
            to="/?scroll=san-pham"
            state={{ scrollToProducts: Date.now() }}
            className="btn btn-primary btn-sm"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : myReviews.length === 0 ? (
        <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p style={{ margin: '0 0 10px' }}>Không có đánh giá nào ở mức {starFilter} sao.</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setStarFilter(null)}>
            Xem tất cả đánh giá
          </button>
        </div>
      ) : (
        <div className="account-review-list">
          {myReviews.map((rv) => {
            const product = db.san_pham.find((p) => p.ma_san_pham === rv.ma_san_pham);
            const defaultVariant = product
              ? getDefaultVariant(db, product.ma_san_pham, true)
              : null;
            const category = product
              ? db.danh_muc.find((c) => c.ma_danh_muc === product.ma_danh_muc)
              : null;
            const productUrl = product
              ? defaultVariant
                ? `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}?qc=${defaultVariant.ma_quy_cach}`
                : `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}`
              : '/?scroll=san-pham';
            const priceInfo =
              product && defaultVariant
                ? getEffectiveVariantPrice(db, defaultVariant.ma_quy_cach, defaultVariant.gia_ban)
                : null;
            const thumbSrc = defaultVariant
              ? getVariantPrimaryImage(db, defaultVariant.ma_quy_cach)
              : getProductPrimaryImage(db, rv.ma_san_pham);

            return (
              <article key={rv.ma_danh_gia} className="account-review-card">
                <div className="account-review-product-row">
                  <Link to={productUrl} className="account-review-thumb">
                    <img
                      src={thumbSrc}
                      alt={product?.ten_san_pham || `Sản phẩm #${rv.ma_san_pham}`}
                      onError={handleImageError}
                    />
                  </Link>

                  <div className="account-review-product-info">
                    <Link to={productUrl} className="account-review-product-name">
                      {product?.ten_san_pham || `Sản phẩm #${rv.ma_san_pham}`}
                    </Link>
                    <div className="account-review-product-meta">
                      {category && <span>{category.ten_danh_muc}</span>}
                      {product?.thuong_hieu && <span>· {product.thuong_hieu}</span>}
                      {defaultVariant && <span>· {defaultVariant.ten_quy_cach}</span>}
                    </div>
                    {priceInfo && (
                      <div className="account-review-product-price">
                        <strong>{formatVND(priceInfo.finalPrice)}</strong>
                        {priceInfo.discountPercent > 0 && (
                          <del>{formatVND(priceInfo.originalPrice)}</del>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="account-review-actions-desktop">
                    <Link to={productUrl} className="btn btn-outline btn-sm">
                      Xem sản phẩm
                    </Link>
                    {defaultVariant && defaultVariant.so_luong_ton > 0 && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => addToCart(defaultVariant.ma_quy_cach, 1)}
                      >
                        <ShoppingCart size={14} /> Mua lại
                      </button>
                    )}
                  </div>
                </div>

                <div className="account-review-rating-row">
                  <span className="account-review-stars" aria-label={`${rv.so_sao} trên 5 sao`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= rv.so_sao ? '#f59e0b' : 'none'}
                        color={n <= rv.so_sao ? '#f59e0b' : '#cbd5e1'}
                      />
                    ))}
                    <strong>{rv.so_sao}.0</strong>
                  </span>
                  <span className="account-review-date">
                    <Calendar size={12} /> {formatDateTime(rv.ngay_tao)}
                  </span>
                </div>

                <p className="account-review-comment">{rv.binh_luan}</p>

                <div className="account-review-actions-mobile">
                  <Link to={productUrl} className="btn btn-outline btn-sm">
                    Xem sản phẩm <ChevronRight size={14} />
                  </Link>
                  {defaultVariant && defaultVariant.so_luong_ton > 0 && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => addToCart(defaultVariant.ma_quy_cach, 1)}
                    >
                      <ShoppingCart size={14} /> Mua lại
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
