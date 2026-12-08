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
        <div style={{ padding: '4px 10px 14px', borderBottom: '1px solid rgba(255,255,255,0.14)', marginBottom: 8 }}>
          <strong style={{ display: 'block', fontSize: '1.05rem', color: '#fff' }}>DT FOOD Admin</strong>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)' }}>
            Nguồn: {dataSource === 'json' ? '/database.json' : dataSource === 'imported' ? 'JSON đã nạp' : 'LocalStorage'}
          </span>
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

        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.14)', display: 'grid', gap: 8 }}>
          <Link
            to="/"
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.24)' }}
          >
            <Store size={15} /> Trang bán hàng
          </Link>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'transparent', color: '#fca5a5', border: '1px solid rgba(252,165,165,0.3)' }}
            onClick={() => {
              logoutAdmin();
              navigate('/admin/dang-nhap');
            }}
          >
            <LogOut size={15} /> Đăng xuất ({currentAdmin?.ten_dang_nhap})
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <strong>Hệ thống Quản trị 10 Bảng JSON</strong>
          <span className="badge badge-green">
            Admin: {currentAdmin?.ten_dang_nhap}
          </span>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
