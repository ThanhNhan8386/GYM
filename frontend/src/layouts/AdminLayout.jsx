import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCog,
  Package,
  ClipboardList,
  ShoppingBag,
  Receipt,
  CheckSquare,
  BarChart3,
  Menu,
  X,
  LogOut,
  Dumbbell
} from 'lucide-react';

const AdminLayout = ({ children, user, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/hocvien', icon: Users, label: 'Học viên' },
    { path: '/admin/nhanvien', icon: UserCog, label: 'Nhân viên' },
    { path: '/admin/goitap', icon: Package, label: 'Gói tập' },
    { path: '/admin/dangkygoi', icon: ClipboardList, label: 'Đăng ký gói' },
    { path: '/admin/sanpham', icon: ShoppingBag, label: 'Sản phẩm' },
    { path: '/admin/hoadon', icon: Receipt, label: 'Hóa đơn' },
    { path: '/admin/diemdanh', icon: CheckSquare, label: 'Điểm danh' },
    { path: '/admin/thongke', icon: BarChart3, label: 'Thống kê' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gray-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-4 flex items-center justify-between border-b border-gray-800">
          {sidebarOpen ? (
            <div className="flex items-center space-x-2">
              <Dumbbell className="w-8 h-8 text-orange-500" />
              <span className="text-xl font-bold">GYMPRO</span>
            </div>
          ) : (
            <Dumbbell className="w-8 h-8 text-orange-500 mx-auto" />
          )}
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-800">
          {sidebarOpen ? (
            <div className="mb-3">
              <p className="text-sm text-gray-400">Đăng nhập bởi</p>
              <p className="font-semibold">{user?.username}</p>
              <p className="text-xs text-gray-500">{user?.vai_tro}</p>
            </div>
          ) : null}
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-6 py-4 flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.ten_nv || user?.username}</p>
                <p className="text-xs text-gray-500">{user?.chuc_vu || user?.vai_tro}</p>
              </div>
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
