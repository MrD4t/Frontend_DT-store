import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Database,
  Eye,
  EyeOff,
  Lock,
  Package,
  PackagePlus,
  Percent,
  Plus,
  ReceiptText,
  ShieldCheck,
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
    <div className="flex min-h-screen items-center justify-center bg-brand-900 p-4 sm:p-6">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
        {/* Top Corporate Banner (Flat Solid Color) */}
        <div className="border-b border-stone-100 bg-stone-50 px-7 py-6">
          <div className="flex items-center gap-3.5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-stone-200 bg-white p-1.5">
              <img
                src={resolveAssetUrl('/images/logo.png')}
                alt="DT FOOD Admin"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                Cổng vận hành nội bộ
              </div>
              <h1 className="mt-0.5 text-lg font-extrabold text-stone-900">DT FOOD Admin</h1>
              <span className="text-xs text-stone-500">
                Quản trị sản phẩm, đơn hàng &amp; khuyến mãi
              </span>
            </div>
          </div>
        </div>

        <div className="p-7">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">
                Tên đăng nhập
              </label>
              <input
                type="text"
                required
                className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-medium text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                value={tenDangNhap}
                onChange={(e) => setTenDangNhap(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="h-11 w-full rounded-xl border border-stone-300 bg-white pl-3.5 pr-11 text-sm font-medium text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  value={matKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-stone-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 accent-brand-600"
                />
                <span>Ghi nhớ phiên đăng nhập</span>
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700"
            >
              <Lock size={15} />
              <span>ĐĂNG NHẬP QUẢN TRỊ</span>
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-5 rounded-xl border border-stone-200/80 bg-stone-50 p-3.5 text-xs text-stone-600">
            <div className="flex items-center gap-1.5 font-bold text-stone-700">
              <ShieldCheck size={14} className="text-brand-600" />
              <span>Điền nhanh tài khoản mẫu:</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTenDangNhap('admin');
                  setMatKhau('admin123');
                  setError('');
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  tenDangNhap === 'admin'
                    ? 'border-brand-600 bg-brand-50 text-brand-800'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-brand-400'
                }`}
              >
                <strong className="block font-mono text-xs">admin</strong>
                <span className="font-mono text-[11px] opacity-75">admin123</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTenDangNhap('nhanvien');
                  setMatKhau('staff123');
                  setError('');
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  tenDangNhap === 'nhanvien'
                    ? 'border-brand-600 bg-brand-50 text-brand-800'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-brand-400'
                }`}
              >
                <strong className="block font-mono text-xs">nhanvien</strong>
                <span className="font-mono text-[11px] opacity-75">staff123</span>
              </button>
            </div>
          </div>

          <div className="mt-5 border-t border-stone-100 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 hover:text-brand-700"
            >
              <ArrowLeft size={14} />
              <span>Quay lại cửa hàng khách hàng</span>
            </Link>
          </div>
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
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200/90 bg-white px-5 py-4 shadow-xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Tổng quan hệ thống</h1>
          <p className="mt-0.5 text-xs sm:text-sm text-stone-500">
            Theo dõi doanh thu, tiến độ đơn hàng COD, tồn kho quy cách và hiệu suất kinh doanh
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/xac-nhan-don"
            className={`relative inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
              pendingOrders > 0
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700'
            }`}
            title="Xác nhận đơn hàng mới"
          >
            <ClipboardCheck size={15} />
            <span>Xác nhận đơn</span>
            {pendingOrders > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
                {pendingOrders}
              </span>
            )}
          </Link>
          <Link
            to="/admin/don-hang"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
            title="Quản lý đơn hàng"
            aria-label="Quản lý đơn hàng"
          >
            <ReceiptText size={16} />
          </Link>
          <Link
            to="/admin/khuyen-mai/them"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
            title="Thêm khuyến mãi mới"
            aria-label="Thêm khuyến mãi mới"
          >
            <Percent size={16} />
          </Link>
          <Link
            to="/admin/database-json"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 transition-colors hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700"
            title="Xem / Nạp Database JSON"
            aria-label="Xem / Nạp Database JSON"
          >
            <Database size={16} />
          </Link>
          <Link
            to="/admin/nhap-hang"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-stone-700 transition-colors hover:border-brand-500 hover:text-brand-700"
          >
            <PackagePlus size={15} />
            <span>Nhập kho</span>
          </Link>
          <Link
            to="/admin/quan-ly-san-pham/them"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-700"
          >
            <Plus size={15} />
            <span>Thêm sản phẩm</span>
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Doanh thu thuần</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Wallet size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-brand-700">
            {formatVND(totalRevenue)}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            {completedOrders} đơn hoàn tất · không tính đơn hủy
          </span>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Giá trị TB / đơn</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
              <TrendingUp size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-stone-900">
            {formatVND(avgOrderValue)}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            Tổng {totalUnitsSold} sản phẩm đã bán
          </span>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Tổng đơn hàng</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <ReceiptText size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-stone-900">
            {db.don_hang.length}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            <Link to="/admin/xac-nhan-don" className="font-semibold text-amber-700 hover:underline">
              {pendingOrders} chờ xác nhận
            </Link>{' '}
            · {shippingOrders} đang giao
          </span>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Sản phẩm hiển thị</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
              <Package size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-stone-900">
            {visibleProducts} / {db.san_pham.length}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            {db.quy_cach.length} quy cách ·{' '}
            {lowStock.length > 0 ? `${lowStock.length} tồn kho thấp` : 'Tồn kho ổn định'}
          </span>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Khách hàng</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Users size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-stone-900">
            {db.khach_hang.length}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            {verifiedCustomers} tài khoản đã xác minh OTP
          </span>
        </div>

        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Khuyến mãi đang chạy</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Percent size={16} />
            </span>
          </div>
          <strong className="mt-2 block text-2xl font-extrabold text-stone-900">
            {activePromos} / {db.khuyen_mai.length}
          </strong>
          <span className="mt-1 block text-xs text-stone-500">
            {discountedProducts} sản phẩm đang áp dụng giảm giá
          </span>
        </div>
      </div>

      {/* Charts Row 1: Revenue Bar Chart + Order Status Donut */}
      <div className="admin-chart-grid">
        <div className="card admin-chart-card rounded-2xl border border-stone-200/90 bg-white shadow-xs">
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
            <p className="text-sm text-stone-500">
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
                      <span className="text-[11px] text-stone-400">{item.orders} đơn</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="card admin-chart-card rounded-2xl border border-stone-200/90 bg-white shadow-xs">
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
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <span className="admin-donut-dot" style={{ background: seg.color }} />
                    <span className="text-stone-700">{seg.label}</span>
                  </span>
                  <strong className="whitespace-nowrap text-xs font-bold text-stone-900">
                    {seg.count}{' '}
                    <span className="font-medium text-stone-400">({seg.percent}%)</span>
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category Performance + Top Selling Products */}
      <div className="admin-chart-grid">
        <div className="card admin-chart-card rounded-2xl border border-stone-200/90 bg-white shadow-xs">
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
                    <span className="whitespace-nowrap text-xs text-stone-500">
                      <strong className="text-stone-900">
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

        <div className="card admin-chart-card rounded-2xl border border-stone-200/90 bg-white shadow-xs">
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
            <p className="text-sm text-stone-500">Chưa có dữ liệu sản phẩm bán ra.</p>
          ) : (
            <div className="space-y-2.5">
              {topProducts.map((tp, idx) => (
                <Link
                  key={tp.id}
                  to={`/admin/quan-ly-san-pham/${tp.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/60 p-2.5 transition-colors hover:border-brand-300 hover:bg-white"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`inline-flex h-6 min-w-7 items-center justify-center rounded-lg px-1.5 text-xs font-extrabold ${
                        idx === 0
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-200/70 text-stone-700'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={getProductPrimaryImage(db, tp.id)}
                      alt={tp.name}
                      className="h-10 w-10 shrink-0 rounded-lg border border-stone-200 object-cover bg-white"
                    />
                    <div className="min-w-0">
                      <strong className="line-clamp-1 block text-xs sm:text-sm font-bold text-stone-900">
                        {tp.name}
                      </strong>
                      <div className="text-xs text-stone-500">Đã bán {tp.qty} sản phẩm</div>
                    </div>
                  </div>
                  <strong className="whitespace-nowrap text-xs sm:text-sm font-extrabold text-brand-700">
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
        <div className="card admin-card-pad rounded-2xl border border-stone-200/90 bg-white shadow-xs">
          <div className="admin-chart-head">
            <div>
              <h3>Đơn hàng gần đây</h3>
              <p>Nhấn vào từng đơn để xem chi tiết hoặc xác nhận nhanh bằng nút icon</p>
            </div>
            <Link
              to="/admin/don-hang"
              className="inline-flex h-8 items-center rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-stone-700 hover:border-brand-500 hover:text-brand-700"
            >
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
                  const itemCount = getOrderItems(db, o.ma_don_hang).reduce(
                    (s, it) => s + it.so_luong,
                    0
                  );
                  return (
                    <tr
                      key={o.ma_don_hang}
                      className="admin-clickable-row"
                      onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                    >
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong className="font-mono">{o.ma_tra_cuu}</strong>
                        <div className="text-xs text-stone-400">
                          {formatDateTime(o.ngay_dat)} · {itemCount} SP
                        </div>
                      </td>
                      <td>
                        <strong className="admin-clamp-2">{o.ten_nguoi_nhan}</strong>
                        <div className="font-mono text-xs text-stone-500">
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
                  className="admin-clickable-row grid gap-2 rounded-xl border border-stone-200 bg-stone-50/50 p-3.5"
                  onClick={() => navigate(`/admin/don-hang/${o.ma_don_hang}`)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="font-mono text-sm font-bold">{o.ma_tra_cuu}</strong>
                    <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>
                  <div className="text-xs text-stone-500">
                    <strong className="text-stone-800">{o.ten_nguoi_nhan}</strong> ·{' '}
                    {formatDateTime(o.ngay_dat)}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm font-extrabold text-brand-700">
                      {formatVND(getOrderTotal(db, o))}
                    </strong>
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
          <div className="card admin-card-pad rounded-2xl border border-stone-200/90 bg-white shadow-xs">
            <div className="admin-chart-head">
              <div>
                <h3 className="inline-flex items-center gap-1.5">
                  <AlertTriangle size={16} className="text-red-600" /> Cảnh báo tồn kho (&lt; 30)
                </h3>
                <p>Nhấn vào sản phẩm để cập nhật số lượng tồn</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  lowStock.length > 0
                    ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                    : 'bg-brand-50 text-brand-700'
                }`}
              >
                {lowStock.length} QC
              </span>
            </div>

            {lowStock.length === 0 ? (
              <p className="text-sm text-stone-500">Tất cả quy cách đều đủ tồn kho.</p>
            ) : (
              <div className="space-y-2">
                {lowStock.slice(0, 8).map((qc) => {
                  const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
                  return (
                    <Link
                      key={qc.ma_quy_cach}
                      to={`/admin/quan-ly-san-pham/${qc.ma_san_pham}`}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-red-200/70 bg-red-50/40 p-2.5 transition-colors hover:border-red-300 hover:bg-red-50"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={getVariantPrimaryImage(db, qc.ma_quy_cach)}
                          alt={sp ? `${sp.ten_san_pham} - ${qc.ten_quy_cach}` : qc.ten_quy_cach}
                          className="h-9 w-9 shrink-0 rounded-lg border border-stone-200 bg-white object-cover"
                        />
                        <div className="min-w-0">
                          <strong className="line-clamp-1 block text-xs font-bold text-stone-900">
                            {sp?.ten_san_pham || `SP #${qc.ma_san_pham}`}
                          </strong>
                          <div className="truncate text-[11px] text-stone-500">
                            {qc.ten_quy_cach} · {qc.sku}
                          </div>
                        </div>
                      </div>
                      <strong className="whitespace-nowrap text-xs font-extrabold text-red-700">
                        Còn {qc.so_luong_ton}
                      </strong>
                    </Link>
                  );
                })}
              </div>
            )}

            <Link
              to="/admin/nhap-hang"
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-stone-700 transition-colors hover:border-brand-500 hover:text-brand-700"
            >
              <PackagePlus size={14} /> Nhập hàng bổ sung vào kho
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
