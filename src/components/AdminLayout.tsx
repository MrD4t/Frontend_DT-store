import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Database,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Percent,
  ReceiptText,
  Shield,
  Store,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AdminLayout: React.FC = () => {
  const { currentAdmin, logoutAdmin, toast, dataSource } = useStore();
  const navigate = useNavigate();

  const navItems = [
    { to: '/admin/tong-quan', label: 'Tổng quan', icon: <LayoutDashboard size={17} /> },
    { to: '/admin/quan-ly-san-pham', label: 'Sản phẩm (san_pham)', icon: <Package size={17} /> },
    { to: '/admin/quan-ly-danh-muc', label: 'Danh mục (danh_muc)', icon: <FolderTree size={17} /> },
    { to: '/admin/khuyen-mai', label: 'Khuyến mãi (khuyen_mai)', icon: <Percent size={17} /> },
    { to: '/admin/don-hang', label: 'Đơn hàng (don_hang)', icon: <ReceiptText size={17} /> },
    { to: '/admin/khach-hang', label: 'Khách hàng & OTP', icon: <Users size={17} /> },
    { to: '/admin/quan-tri-vien', label: 'Quản trị viên', icon: <Shield size={17} /> },
    { to: '/admin/database-json', label: 'Database JSON', icon: <Database size={17} /> },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand" style={{ padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
          <strong style={{ display: 'block', fontSize: '1.05rem', color: '#fff' }}>DT FOOD Admin</strong>
          <span style={{ fontSize: '0.75rem', opacity: 0.78, color: '#e5e7eb' }}>
            Nguồn: {dataSource === 'json' ? '/database.json' : dataSource === 'imported' ? 'JSON đã nạp' : 'LocalStorage'}
          </span>
        </div>

        <nav className="admin-nav" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: 12, borderTop: '1px solid rgba(255,255,255,0.12)', display: 'grid', gap: 8 }}>
          <Link to="/" className="btn btn-outline btn-sm" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.28)', display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
            <Store size={15} /> Trang bán hàng
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: '#fca5a5', display: 'inline-flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}
            onClick={() => {
              logoutAdmin();
              navigate('/admin/dang-nhap');
            }}
          >
            <LogOut size={15} /> Đăng xuất ({currentAdmin?.ten_dang_nhap})
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <header
          style={{
            background: '#fff',
            borderBottom: '1px solid var(--border-color)',
            padding: '12px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <strong>Hệ thống Quản trị 10 Bảng JSON</strong>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.86rem' }}>
            <span className="badge" style={{ background: '#e8f5ee', color: '#006837' }}>
              Admin: {currentAdmin?.ten_dang_nhap}
            </span>
          </div>
        </header>

        <main style={{ padding: 24 }}>
          <Outlet />
        </main>
      </div>

      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
};
