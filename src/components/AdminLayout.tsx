import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Database,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  Percent,
  ReceiptText,
  Shield,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ConfirmDialog } from './ConfirmDialog';
import { resolveAssetUrl } from '../utils/format';

interface AdminNavGroup {
  groupLabel: string;
  items: { to: string; label: string; icon: React.ReactNode; badge?: number }[];
}

export const AdminLayout: React.FC = () => {
  const { db, currentAdmin, logoutAdmin, toast, dataSource } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const pendingOrderCount = db.don_hang.filter((d) => d.trang_thai === 'cho_xac_nhan').length;

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sidebarOpen]);

  const navGroups: AdminNavGroup[] = [
    {
      groupLabel: 'Vận hành & Đơn hàng',
      items: [
        { to: '/admin/tong-quan', label: 'Tổng quan', icon: <LayoutDashboard size={17} /> },
        {
          to: '/admin/xac-nhan-don',
          label: 'Xác nhận đơn',
          icon: <ClipboardCheck size={17} />,
          badge: pendingOrderCount,
        },
        { to: '/admin/don-hang', label: 'Đơn hàng COD', icon: <ReceiptText size={17} /> },
        { to: '/admin/nhap-hang', label: 'Nhập hàng hóa', icon: <PackagePlus size={17} /> },
      ],
    },
    {
      groupLabel: 'Danh mục & Tiếp thị',
      items: [
        { to: '/admin/quan-ly-san-pham', label: 'Quản lý sản phẩm', icon: <Package size={17} /> },
        { to: '/admin/quan-ly-danh-muc', label: 'Quản lý danh mục', icon: <FolderTree size={17} /> },
        { to: '/admin/khuyen-mai', label: 'Khuyến mãi', icon: <Percent size={17} /> },
        { to: '/admin/banner', label: 'Quản lý Banner', icon: <ImageIcon size={17} /> },
      ],
    },
    {
      groupLabel: 'Tài khoản & Dữ liệu',
      items: [
        { to: '/admin/khach-hang', label: 'Khách hàng & OTP', icon: <Users size={17} /> },
        { to: '/admin/quan-tri-vien', label: 'Quản trị viên', icon: <Shield size={17} /> },
        { to: '/admin/database-json', label: 'Database JSON', icon: <Database size={17} /> },
      ],
    },
  ];

  const allItems = navGroups.flatMap((g) => g.items);
  const activeNav =
    allItems.find((item) => pathname === item.to || pathname.startsWith(`${item.to}/`)) ??
    allItems[0];

  const dataSourceLabel =
    dataSource === 'json'
      ? 'database.json'
      : dataSource === 'imported'
      ? 'JSON đã nạp'
      : 'LocalStorage';

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-brand-900 text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <Link to="/admin/tong-quan" className="flex items-center gap-3 min-w-0">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white p-1">
            <img
              src={resolveAssetUrl('/images/logo.png')}
              alt="DT ADMIN"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <strong className="block truncate text-sm font-extrabold tracking-wide text-white">
              DT FOOD ADMIN
            </strong>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-200/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Nguồn: {dataSourceLabel}
            </span>
          </div>
        </Link>

        <button
          type="button"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Đóng menu quản trị"
        >
          <X size={18} />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3.5 py-4" aria-label="Menu quản trị">
        {navGroups.map((group) => (
          <div key={group.groupLabel}>
            <div className="mb-1.5 px-2.5 text-[10px] font-bold uppercase tracking-widest text-emerald-200/55">
              {group.groupLabel}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-600 text-white font-bold ring-1 ring-white/15'
                        : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate flex-1">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-stone-950">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Actions */}
      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          to="/"
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition-colors hover:bg-white/15"
        >
          <Store size={15} />
          <span>Xem trang bán hàng</span>
          <ExternalLink size={12} className="opacity-70" />
        </Link>
        <button
          type="button"
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-transparent px-3 text-xs font-bold text-red-200 transition-colors hover:bg-red-500/20 hover:text-white"
          onClick={() => setConfirmLogout(true)}
        >
          <LogOut size={15} />
          <span className="truncate">Đăng xuất ({currentAdmin?.ten_dang_nhap})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100/90 text-stone-900 lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:sticky lg:top-0 lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-stone-950/50 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 sm:px-6 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-stone-700 hover:bg-stone-50 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
            >
              <Menu size={16} />
              <span>Menu</span>
            </button>
            <div className="min-w-0">
              <div className="hidden sm:block text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Cổng quản trị DT Food
              </div>
              <strong className="block truncate text-sm sm:text-base font-extrabold text-stone-900">
                {activeNav?.label || 'Quản trị hệ thống'}
              </strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs font-bold text-stone-700 transition-colors hover:border-brand-400 hover:text-brand-700"
            >
              <Store size={14} />
              <span>Cửa hàng</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200/80">
              <Shield size={13} />
              <span>{currentAdmin?.ten_dang_nhap || 'Admin'}</span>
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-[1200] rounded-xl bg-stone-900 px-4 py-3 text-xs font-bold text-white shadow-lg">
          {toast}
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        title="Đăng xuất quản trị?"
        description={
          <>
            Bạn có chắc chắn muốn đăng xuất khỏi tài khoản{' '}
            <strong>{currentAdmin?.ten_dang_nhap}</strong> không?
          </>
        }
        confirmLabel="Đăng xuất"
        onConfirm={() => {
          setConfirmLogout(false);
          logoutAdmin();
          navigate('/admin/dang-nhap');
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
};
