import { Link, useLocation } from 'react-router-dom';
import { 
  Home, Users, UserCheck, Package, ClipboardList, 
  ShoppingBag, Receipt, CheckSquare, BarChart3 
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ collapsed }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/hocvien', icon: Users, label: 'Học Viên' },
    { path: '/nhanvien', icon: UserCheck, label: 'Nhân Viên' },
    { path: '/goitap', icon: Package, label: 'Gói Tập' },
    { path: '/dangkygoi', icon: ClipboardList, label: 'Đăng Ký Gói' },
    { path: '/sanpham', icon: ShoppingBag, label: 'Sản Phẩm' },
    { path: '/hoadon', icon: Receipt, label: 'Hóa Đơn' },
    { path: '/diemdanh', icon: CheckSquare, label: 'Điểm Danh' },
    { path: '/thongke', icon: BarChart3, label: 'Thống Kê' },
  ];

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <h2>{collapsed ? 'GYM' : '🏋️ GYM Manager'}</h2>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
            >
              <Icon size={20} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
