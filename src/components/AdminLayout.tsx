import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AdminLayout: React.FC = () => {
  const { currentUser, logout, toast } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/dang-nhap');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin/tong-quan" className="brand-logo" style={{ padding: '6px 8px 18px' }}>
          <div className="brand-mark">D&amp;T</div>
          <div className="brand-text">
            <strong style={{ color: '#fff' }}>DT FOOD Admin</strong>
            <span style={{ color: '#9ab8ad' }}>Hệ thống quản trị</span>
          </div>
        </Link>

        <NavLink to="/admin/tong-quan" className="admin-nav-link">
          <LayoutDashboard size={18} /> Tổng quan
        </NavLink>
        <NavLink to="/admin/quan-ly-san-pham" className="admin-nav-link">
          <Package size={18} /> Quản lý sản phẩm
        </NavLink>
        <NavLink to="/admin/quan-ly-danh-muc" className="admin-nav-link">
          <FolderTree size={18} /> Quản lý danh mục
        </NavLink>
        <NavLink to="/admin/quan-ly-kho" className="admin-nav-link">
          <Boxes size={18} /> Quản lý kho
        </NavLink>
        <NavLink to="/admin/don-hang" className="admin-nav-link">
          <ShoppingBag size={18} /> Đơn hàng
        </NavLink>
        <NavLink to="/admin/khach-hang" className="admin-nav-link">
          <Users size={18} /> Khách hàng
        </NavLink>
        <NavLink to="/admin/bao-cao" className="admin-nav-link">
          <BarChart3 size={18} /> Báo cáo
        </NavLink>
        <NavLink to="/admin/cai-dat" className="admin-nav-link">
          <Settings size={18} /> Cài đặt
        </NavLink>

        <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <Link to="/" className="admin-nav-link">
            <ExternalLink size={18} /> Xem trang khách hàng
          </Link>
          <button
            onClick={handleLogout}
            className="admin-nav-link"
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <LogOut size={18} /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <strong>Bảng điều khiển quản trị DT FOOD</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="badge badge-green">{currentUser?.fullName}</span>
            <Link to="/" className="btn btn-ghost btn-sm">
              Trang bán hàng
            </Link>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
