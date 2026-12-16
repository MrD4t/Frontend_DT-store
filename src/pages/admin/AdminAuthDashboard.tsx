import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Database,
  Eye,
  EyeOff,
  Package,
  PackagePlus,
  Percent,
  Plus,
  ReceiptText,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { TrangThaiDonHang } from '../../types';
import {
  formatDateTime,
  formatVND,
  getOrderItems,
  getOrderTotal,
  getProductBestDiscount,
  getProductPrimaryImage,
  getVariantPrimaryImage,
  isPromotionActive,
  ORDER_STATUS_META,
  resolveAssetUrl,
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
              width: 48,
              height: 48,
              borderRadius: 10,
              background: '#fff',
              border: '1px solid var(--border)',
              padding: 4,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <img
              src={resolveAssetUrl('/images/logo.png')}
              alt="DT FOOD Admin"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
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
            <label className="form-label">Tên đăng nhập</label>
            <input
              type="text"
              required
              className="form-input"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="form-input"
                style={{ paddingRight: 42 }}
                value={matKhau}
                onChange={(e) => setMatKhau(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 30,
                  height: 30,
                  padding: 0,
                  borderRadius: 6,
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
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

const formatCompactVND = (amount: number): string => {
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000;
    return `${val >= 10 ? val.toFixed(0) : val.toFixed(1).replace(/\.0$/, '')}tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return `${amount}đ`;
};

export const AdminDashboardPage: React.FC = () => {
  const { db, updateOrderStatus } = useStore();
  const navigate = useNavigate();

  const nonCancelledOrders = useMemo(
    () => db.don_hang.filter((d) => d.trang_thai !== 'da_huy' && d.trang_thai !== 'giao_that_bai'),
    [db.don_hang]
  );

  const totalRevenue = useMemo(
    () => nonCancelledOrders.reduce((sum, d) => sum + getOrderTotal(db, d), 0),
    [db, nonCancelledOrders]
  );

  const completedOrders = db.don_hang.filter((d) => d.trang_thai === 'hoan_tat').length;
  const pendingOrders = db.don_hang.filter((d) => d.trang_thai === 'cho_xac_nhan').length;
  const shippingOrders = db.don_hang.filter((d) => d.trang_thai === 'dang_giao').length;
  const avgOrderValue =
    nonCancelledOrders.length > 0 ? Math.round(totalRevenue / nonCancelledOrders.length) : 0;

  const visibleProducts = db.san_pham.filter((p) => p.hien_thi === 1).length;
  const lowStock = useMemo(
    () =>
      db.quy_cach
        .filter((q) => q.so_luong_ton < 30)
        .sort((a, b) => a.so_luong_ton - b.so_luong_ton),
    [db.quy_cach]
  );
  const activePromos = db.khuyen_mai.filter((km) => isPromotionActive(km)).length;
  const discountedProducts = db.san_pham.filter(
    (p) => getProductBestDiscount(db, p.ma_san_pham) !== null
  ).length;
  const verifiedCustomers = db.khach_hang.filter((k) => Boolean(k.xac_minh_so_dien_thoai_luc)).length;

  const totalUnitsSold = useMemo(() => {
    const validIds = new Set(nonCancelledOrders.map((o) => o.ma_don_hang));
    return db.chi_tiet_don_hang
      .filter((ct) => validIds.has(ct.ma_don_hang))
      .reduce((sum, ct) => sum + ct.so_luong, 0);
  }, [db.chi_tiet_don_hang, nonCancelledOrders]);

  // Biểu đồ doanh thu & số đơn theo ngày
  const revenueByDate = useMemo(() => {
    const map = new Map<string, { key: string; label: string; revenue: number; orders: number }>();
    nonCancelledOrders.forEach((o) => {
      const dateKey = (o.ngay_dat || '').slice(0, 10) || 'Khác';
      const parts = dateKey.split('-');
      const label = parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateKey;
      const cur = map.get(dateKey) ?? { key: dateKey, label, revenue: 0, orders: 0 };
      cur.revenue += getOrderTotal(db, o);
      cur.orders += 1;
      map.set(dateKey, cur);
    });
    return Array.from(map.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-10);
  }, [db, nonCancelledOrders]);

  const maxDailyRevenue = Math.max(...revenueByDate.map((d) => d.revenue), 1);

  // Biểu đồ Donut phân bổ trạng thái đơn hàng
  const statusChartData = useMemo(() => {
    const statuses: TrangThaiDonHang[] = [
      'cho_xac_nhan',
      'da_xac_nhan',
      'dang_giao',
      'hoan_tat',
      'giao_that_bai',
      'da_huy',
    ];
    const total = db.don_hang.length;
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offsetAcc = 0;

    return statuses.map((st) => {
      const count = db.don_hang.filter((o) => o.trang_thai === st).length;
      const ratio = total > 0 ? count / total : 0;
      const dash = ratio * circumference;
      const seg = {
        status: st,
        label: ORDER_STATUS_META[st].label,
        color: ORDER_STATUS_META[st].color,
        count,
        percent: Math.round(ratio * 100),
        dash,
        offset: -offsetAcc,
        circumference,
      };
      offsetAcc += dash;
      return seg;
    });
  }, [db.don_hang]);

  // Biểu đồ thanh ngang doanh thu & số lượng sản phẩm theo danh mục
  const categoryStats = useMemo(() => {
    const validIds = new Set(nonCancelledOrders.map((o) => o.ma_don_hang));
    const revenueMap = new Map<number, number>();
    const soldMap = new Map<number, number>();

    db.chi_tiet_don_hang.forEach((ct) => {
      if (!validIds.has(ct.ma_don_hang)) return;
      const qc = db.quy_cach.find((q) => q.ma_quy_cach === ct.ma_quy_cach);
      const sp = qc ? db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham) : undefined;
      if (!sp) return;
      revenueMap.set(
        sp.ma_danh_muc,
        (revenueMap.get(sp.ma_danh_muc) ?? 0) + ct.don_gia_luc_dat * ct.so_luong
      );
      soldMap.set(sp.ma_danh_muc, (soldMap.get(sp.ma_danh_muc) ?? 0) + ct.so_luong);
    });

    return db.danh_muc
      .map((dm) => ({
        ma_danh_muc: dm.ma_danh_muc,
        ten_danh_muc: dm.ten_danh_muc,
        productCount: db.san_pham.filter((p) => p.ma_danh_muc === dm.ma_danh_muc).length,
        revenue: revenueMap.get(dm.ma_danh_muc) ?? 0,
        sold: soldMap.get(dm.ma_danh_muc) ?? 0,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.productCount - a.productCount);
  }, [db.danh_muc, db.san_pham, db.quy_cach, db.chi_tiet_don_hang, nonCancelledOrders]);

  const maxCategoryMetric = Math.max(
    ...categoryStats.map((c) => (c.revenue > 0 ? c.revenue : c.productCount)),
    1
  );
  const hasCategoryRevenue = categoryStats.some((c) => c.revenue > 0);

  // Top sản phẩm bán chạy
  const topProducts = useMemo(() => {
    const validIds = new Set(nonCancelledOrders.map((o) => o.ma_don_hang));
    const agg = new Map<number, { id: number; name: string; qty: number; revenue: number }>();

    db.chi_tiet_don_hang.forEach((ct) => {
      if (!validIds.has(ct.ma_don_hang)) return;
      const qc = db.quy_cach.find((q) => q.ma_quy_cach === ct.ma_quy_cach);
      const spId = qc?.ma_san_pham ?? ct.ma_quy_cach;
      const sp = qc ? db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham) : undefined;
      const cur = agg.get(spId) ?? {
        id: spId,
        name: sp?.ten_san_pham ?? ct.ten_san_pham_luc_dat,
        qty: 0,
        revenue: 0,
      };
      cur.qty += ct.so_luong;
      cur.revenue += ct.don_gia_luc_dat * ct.so_luong;
      agg.set(spId, cur);
    });

    return Array.from(agg.values())
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
      .slice(0, 5);
  }, [db.chi_tiet_don_hang, db.quy_cach, db.san_pham, nonCancelledOrders]);

  const recentOrders = useMemo(
    () =>
      db.don_hang
        .slice()
        .sort((a, b) => b.ngay_dat.localeCompare(a.ngay_dat))
        .slice(0, 6),
    [db.don_hang]
  );

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>Tổng quan hệ thống</h1>
          <p className="admin-page-subtitle">
            Theo dõi doanh thu, tiến độ đơn hàng, tồn kho và hiệu suất kinh doanh
          </p>
        </div>
        <div className="admin-page-actions">
          <Link
            to="/admin/don-hang"
            className="admin-icon-btn"
            title="Quản lý đơn hàng"
            aria-label="Quản lý đơn hàng"
          >
            <ReceiptText size={16} />
          </Link>
          <Link
            to="/admin/khuyen-mai/them"
            className="admin-icon-btn"
            title="Thêm khuyến mãi mới"
            aria-label="Thêm khuyến mãi mới"
          >
            <Percent size={16} />
          </Link>
          <Link
            to="/admin/database-json"
            className="admin-icon-btn"
            title="Xem / Nạp Database JSON"
            aria-label="Xem / Nạp Database JSON"
          >
            <Database size={16} />
          </Link>
          <Link
            to="/admin/nhap-hang"
            className="admin-icon-btn"
            title="Nhập hàng hóa vào kho"
            aria-label="Nhập hàng hóa vào kho"
          >
            <PackagePlus size={16} />
          </Link>
          <Link to="/admin/quan-ly-san-pham/them" className="btn btn-primary btn-sm">
            <Plus size={15} /> Thêm SP
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="admin-kpi-6">
        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Doanh thu thuần</span>
            <span className="kpi-card-icon"><Wallet size={16} /></span>
          </div>
          <strong style={{ color: '#006837' }}>{formatVND(totalRevenue)}</strong>
          <span className="kpi-card-sub">{completedOrders} đơn hoàn tất · không tính đơn hủy</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Giá trị TB / đơn</span>
            <span className="kpi-card-icon"><TrendingUp size={16} /></span>
          </div>
          <strong>{formatVND(avgOrderValue)}</strong>
          <span className="kpi-card-sub">Tổng {totalUnitsSold} sản phẩm đã bán</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Tổng đơn hàng</span>
            <span className="kpi-card-icon"><ReceiptText size={16} /></span>
          </div>
          <strong>{db.don_hang.length}</strong>
          <span className="kpi-card-sub">
            {pendingOrders} chờ xác nhận · {shippingOrders} đang giao
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Sản phẩm hiển thị</span>
            <span className="kpi-card-icon"><Package size={16} /></span>
          </div>
          <strong>
            {visibleProducts} / {db.san_pham.length}
          </strong>
          <span className="kpi-card-sub">
            {db.quy_cach.length} quy cách ·{' '}
            {lowStock.length > 0 ? `${lowStock.length} tồn kho thấp` : 'Tồn kho ổn định'}
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Khách hàng</span>
            <span className="kpi-card-icon"><Users size={16} /></span>
          </div>
          <strong>{db.khach_hang.length}</strong>
          <span className="kpi-card-sub">{verifiedCustomers} tài khoản đã xác minh OTP</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-head">
            <span>Khuyến mãi đang chạy</span>
            <span className="kpi-card-icon"><Percent size={16} /></span>
          </div>
          <strong>{activePromos} / {db.khuyen_mai.length}</strong>
          <span className="kpi-card-sub">{discountedProducts} sản phẩm đang áp dụng giảm giá</span>
        </div>
      </div>

      {/* Charts Row 1: Revenue Bar Chart + Order Status Donut */}
      <div className="admin-chart-grid">
        <div className="card admin-chart-card">
          <div className="admin-chart-head">
            <div>
              <h3>Biểu đồ doanh thu theo ngày</h3>
              <p>Thống kê {revenueByDate.length} ngày gần nhất (không tính đơn đã hủy)</p>
            </div>
            <Link
              to="/admin/don-hang"
              className="admin-icon-btn"
              title="Mở danh sách đơn hàng"
              aria-label="Mở danh sách đơn hàng"
            >
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {revenueByDate.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              Chưa có dữ liệu đơn hàng để vẽ biểu đồ doanh thu.
            </p>
          ) : (
            <div className="admin-bar-chart-wrap">
              <div className="admin-bar-chart">
                {revenueByDate.map((item) => {
                  const pct = Math.max(8, Math.round((item.revenue / maxDailyRevenue) * 100));
                  return (
                    <div
                      key={item.key}
                      className="admin-bar-col"
                      title={`${item.label}: ${formatVND(item.revenue)} (${item.orders} đơn)`}
                    >
                      <span className="admin-bar-val">{formatCompactVND(item.revenue)}</span>
                      <div className="admin-bar-track">
                        <div className="admin-bar-fill" style={{ height: `${pct}%` }} />
                      </div>
                      <span className="admin-bar-label">{item.label}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                        {item.orders} đơn
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="card admin-chart-card">
          <div className="admin-chart-head">
            <div>
              <h3>Tỷ trọng trạng thái đơn</h3>
              <p>Phân bổ theo luồng xử lý COD</p>
            </div>
          </div>

          <div className="admin-donut-layout">
            <div className="admin-donut-svg-wrap">
              <svg viewBox="0 0 160 160" width="152" height="152" aria-label="Biểu đồ trạng thái đơn hàng">
                <circle
                  cx="80"
                  cy="80"
                  r="56"
                  fill="none"
                  stroke="#eef2f0"
                  strokeWidth="20"
                />
                {statusChartData.map((seg) =>
                  seg.count > 0 ? (
                    <circle
                      key={seg.status}
                      cx="80"
                      cy="80"
                      r="56"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="20"
                      strokeDasharray={`${seg.dash} ${seg.circumference - seg.dash}`}
                      strokeDashoffset={seg.offset}
                      transform="rotate(-90 80 80)"
                    />
                  ) : null
                )}
              </svg>
              <div className="admin-donut-center">
                <strong>{db.don_hang.length}</strong>
                <span>Tổng đơn</span>
              </div>
            </div>

            <div className="admin-donut-legend">
              {statusChartData.map((seg) => (
                <div key={seg.status} className="admin-donut-legend-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                    <span className="admin-donut-dot" style={{ background: seg.color }} />
                    <span style={{ color: 'var(--text-body)' }}>{seg.label}</span>
                  </span>
                  <strong style={{ whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                    {seg.count}{' '}
                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>({seg.percent}%)</span>
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category Performance + Top Selling Products */}
      <div className="admin-chart-grid">
        <div className="card admin-chart-card">
          <div className="admin-chart-head">
            <div>
              <h3>Phân bổ theo danh mục</h3>
              <p>
                {hasCategoryRevenue
                  ? 'Doanh thu bán ra và số lượng sản phẩm từng danh mục'
                  : 'Số lượng sản phẩm trong từng danh mục'}
              </p>
            </div>
            <Link
              to="/admin/quan-ly-danh-muc"
              className="admin-icon-btn"
              title="Quản lý danh mục"
              aria-label="Quản lý danh mục"
            >
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="admin-hbar-list">
            {categoryStats.map((cat) => {
              const metric = hasCategoryRevenue ? cat.revenue : cat.productCount;
              const pct = Math.max(metric > 0 ? 6 : 2, Math.round((metric / maxCategoryMetric) * 100));
              return (
                <div
                  key={cat.ma_danh_muc}
                  className="admin-hbar-item"
                  onClick={() => navigate(`/admin/quan-ly-danh-muc/${cat.ma_danh_muc}`)}
                >
                  <div className="admin-hbar-top">
                    <span className="admin-hbar-name">{cat.ten_danh_muc}</span>
                    <span style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>
                        {hasCategoryRevenue ? formatVND(cat.revenue) : `${cat.productCount} SP`}
                      </strong>
                      {hasCategoryRevenue && ` · ${cat.productCount} SP`}
                    </span>
                  </div>
                  <div className="admin-hbar-track">
                    <div className="admin-hbar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card admin-chart-card">
          <div className="admin-chart-head">
            <div>
              <h3>Top sản phẩm bán chạy</h3>
              <p>Xếp hạng theo số lượng đã đặt (không tính đơn hủy)</p>
            </div>
            <Link
              to="/admin/quan-ly-san-pham"
              className="admin-icon-btn"
              title="Quản lý sản phẩm"
              aria-label="Quản lý sản phẩm"
            >
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {topProducts.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              Chưa có dữ liệu sản phẩm bán ra.
            </p>
          ) : (
            <div className="admin-mini-list">
              {topProducts.map((tp, idx) => (
                <Link
                  key={tp.id}
                  to={`/admin/quan-ly-san-pham/${tp.id}`}
                  className="admin-mini-item"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span
                      className="badge"
                      style={{
                        background: idx === 0 ? '#fef3c7' : '#f1f5f9',
                        color: idx === 0 ? '#92400e' : '#334155',
                        minWidth: 26,
                        justifyContent: 'center',
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={getProductPrimaryImage(db, tp.id)}
                      alt={tp.name}
                      style={{ width: 38, height: 38, borderRadius: 7, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <strong className="admin-clamp-2" style={{ fontSize: '0.84rem' }}>
                        {tp.name}
                      </strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Đã bán {tp.qty} sản phẩm
                      </div>
                    </div>
                  </div>
                  <strong style={{ whiteSpace: 'nowrap', fontSize: '0.84rem', color: 'var(--brand-primary)' }}>
                    {formatCompactVND(tp.revenue)}
                  </strong>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Operations Row: Recent Orders + Low Stock Alerts */}
      <div className="admin-detail-grid">
        <div className="card admin-card-pad">
          <div className="admin-chart-head">
            <div>
              <h3>Đơn hàng gần đây</h3>
              <p>Nhấn vào từng đơn để xem chi tiết hoặc xác nhận nhanh bằng nút icon</p>
            </div>
            <Link to="/admin/don-hang" className="btn btn-outline btn-sm">
              Xem tất cả →
            </Link>
          </div>

          <div className="table-wrap admin-desktop-table">
            <table className="data-table admin-table">
              <thead>
                <tr>
                  <th>Mã tra cứu</th>
                  <th>Người nhận</th>
                  <th style={{ textAlign: 'center' }}>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Tổng tiền</th>
                  <th style={{ textAlign: 'right', width: 88 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => {
                  const meta = ORDER_STATUS_META[o.trang_thai];
                  const itemCount = getOrderItems(db, o.ma_don_hang).reduce((s, it) => s + it.so_luong, 0);
                  return (
                    <tr
                      key={o.ma_don_hang}
                      className="admin-clickable-row"
                      onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                    >
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong>{o.ma_tra_cuu}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(o.ngay_dat)} · {itemCount} SP
                        </div>
                      </td>
                      <td>
                        <strong className="admin-clamp-2">{o.ten_nguoi_nhan}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {o.so_dien_thoai_nhan}
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                          {meta.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <strong>{formatVND(getOrderTotal(db, o))}</strong>
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div className="admin-action-group">
                          {o.trang_thai === 'cho_xac_nhan' && (
                            <button
                              type="button"
                              className="admin-icon-btn is-primary"
                              title="Xác nhận đơn"
                              aria-label={`Xác nhận đơn ${o.ma_tra_cuu}`}
                              onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                            >
                              <Check size={15} />
                            </button>
                          )}
                          <Link
                            to={`/admin/don-hang/${o.ma_don_hang}`}
                            className="admin-icon-btn"
                            title="Xem chi tiết đơn"
                            aria-label={`Xem chi tiết đơn ${o.ma_tra_cuu}`}
                          >
                            <Eye size={15} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="admin-mobile-cards">
            {recentOrders.map((o) => {
              const meta = ORDER_STATUS_META[o.trang_thai];
              return (
                <div
                  key={o.ma_don_hang}
                  className="card admin-clickable-row"
                  onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                  style={{
                    padding: 12,
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: '0.9rem' }}>{o.ma_tra_cuu}</strong>
                    <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text-main)' }}>{o.ten_nguoi_nhan}</strong> · {formatDateTime(o.ngay_dat)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(getOrderTotal(db, o))}</strong>
                    <div className="admin-action-group" onClick={(e) => e.stopPropagation()}>
                      {o.trang_thai === 'cho_xac_nhan' && (
                        <button
                          type="button"
                          className="admin-icon-btn is-primary"
                          title="Xác nhận đơn"
                          aria-label={`Xác nhận đơn ${o.ma_tra_cuu}`}
                          onClick={() => updateOrderStatus(o.ma_don_hang, 'da_xac_nhan')}
                        >
                          <Check size={15} />
                        </button>
                      )}
                      <Link
                        to={`/admin/don-hang/${o.ma_don_hang}`}
                        className="admin-icon-btn"
                        title="Xem chi tiết đơn"
                        aria-label={`Xem chi tiết đơn ${o.ma_tra_cuu}`}
                      >
                        <Eye size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="admin-sticky-col">
          <div className="card admin-card-pad">
            <div className="admin-chart-head">
              <div>
                <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={16} color="#b91c1c" /> Cảnh báo tồn kho (&lt; 30)
                </h3>
                <p>Nhấn vào sản phẩm để cập nhật số lượng tồn</p>
              </div>
              <span className="badge" style={{ background: lowStock.length > 0 ? '#fee2e2' : '#dcfce7', color: lowStock.length > 0 ? '#b91c1c' : '#166534' }}>
                {lowStock.length} QC
              </span>
            </div>

            {lowStock.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.86rem' }}>
                Tất cả quy cách đều đủ tồn kho.
              </p>
            ) : (
              <div className="admin-mini-list">
                {lowStock.slice(0, 8).map((qc) => {
                  const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
                  return (
                    <Link
                      key={qc.ma_quy_cach}
                      to={`/admin/quan-ly-san-pham/${qc.ma_san_pham}`}
                      className="admin-mini-item is-warn"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                        <img
                          src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                          alt={sp ? `${sp.ten_san_pham} - ${qc.ten_quy_cach}` : qc.ten_quy_cach}
                          style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <strong className="admin-clamp-2" style={{ fontSize: '0.83rem', color: 'var(--text-main)' }}>
                            {sp?.ten_san_pham || `SP #${qc.ma_san_pham}`}
                          </strong>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                            {qc.ten_quy_cach} · {qc.sku}
                          </div>
                        </div>
                      </div>
                      <strong style={{ color: '#b91c1c', whiteSpace: 'nowrap', fontSize: '0.82rem' }}>
                        Còn {qc.so_luong_ton}
                      </strong>
                    </Link>
                  );
                })}
              </div>
            )}
            <Link to="/admin/nhap-hang" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              <PackagePlus size={14} /> Nhập hàng bổ sung vào kho
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
