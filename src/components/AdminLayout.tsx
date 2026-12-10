import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Database,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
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

export const AdminLayout: React.FC = () => {
  const { currentAdmin, logoutAdmin, toast, dataSource } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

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

  const navItems = [
    { to: '/admin/tong-quan', label: 'Tổng quan', icon: <LayoutDashboard size={17} /> },
    { to: '/admin/quan-ly-san-pham', label: 'Quản lý sản phẩm', icon: <Package size={17} /> },
    { to: '/admin/quan-ly-danh-muc', label: 'Quản lý danh mục', icon: <FolderTree size={17} /> },
    { to: '/admin/banner', label: 'Quản lý Banner', icon: <ImageIcon size={17} /> },
    { to: '/admin/khuyen-mai', label: 'Khuyến mãi', icon: <Percent size={17} /> },
    { to: '/admin/don-hang', label: 'Đơn hàng', icon: <ReceiptText size={17} /> },
    { to: '/admin/khach-hang', label: 'Khách hàng & OTP', icon: <Users size={17} /> },
    { to: '/admin/quan-tri-vien', label: 'Quản trị viên', icon: <Shield size={17} /> },
    { to: '/admin/database-json', label: 'Database JSON', icon: <Database size={17} /> },
  ];

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px 10px 14px',
            borderBottom: '1px solid rgba(255,255,255,0.14)',
            marginBottom: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: '#fff',
                padding: 3,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <img
                src={resolveAssetUrl('/images/logo.png')}
                alt="DT ADMIN"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '1.02rem', color: '#fff' }}>DT ADMIN</strong>
              <span style={{ fontSize: '0.73rem', color: 'rgba(255,255,255,0.72)' }}>
                {dataSource === 'json' ? 'database.json' : dataSource === 'imported' ? 'JSON đã nạp' : 'LocalStorage'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Đóng menu quản trị"
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid rgba(255,255,255,0.14)',
            display: 'grid',
            gap: 8,
          }}
        >
          <Link
            to="/"
            className="btn btn-sm"
            style={{
              background: 'rgba(255,255,255,0.14)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.24)',
            }}
          >
            <Store size={15} /> Trang bán hàng
          </Link>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              background: 'transparent',
              color: '#fca5a5',
              border: '1px solid rgba(252,165,165,0.3)',
            }}
            onClick={() => setConfirmLogout(true)}
          >
            <LogOut size={15} /> Đăng xuất ({currentAdmin?.ten_dang_nhap})
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
            >
              <Menu size={18} />
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Menu</span>
            </button>
            <strong className="admin-topbar-title">Quản trị hệ thống</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-green">{currentAdmin?.ten_dang_nhap || 'Admin'}</span>
            <Link to="/" className="btn btn-outline btn-sm admin-topbar-store-btn">
              TRANG BÁN HÀNG
            </Link>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}

      <ConfirmDialog
        open={confirmLogout}
        title="Đăng xuất quản trị?"
        description={
          <>
            Bạn có chắc chắn muốn đăng xuất khỏi tài khoản <strong>{currentAdmin?.ten_dang_nhap}</strong> không?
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
