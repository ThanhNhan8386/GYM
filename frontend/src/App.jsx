import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// User Pages
import UserLogin from './pages/user/Login';
import UserRegister from './pages/user/Register';
import VerifyEmail from './pages/user/VerifyEmail';
import UserPackages from './pages/user/Packages';
import UserProfile from './pages/user/Profile';
import MyPackages from './pages/user/MyPackages';
import Products from './pages/user/Products';
import MyOrders from './pages/user/MyOrders';
import OrderDetail from './pages/user/OrderDetail';
import Payment from './pages/user/Payment';

// Admin Pages
import AdminLogin from './pages/admin/Login';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import HocVien from './pages/admin/HocVien';
import NhanVien from './pages/admin/NhanVien';
import GoiTap from './pages/admin/GoiTap';
import DangKyGoi from './pages/admin/DangKyGoi';
import SanPham from './pages/admin/SanPham';
import HoaDon from './pages/admin/HoaDon';
import DiemDanh from './pages/admin/DiemDanh';
import ThongKe from './pages/admin/ThongKe';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Kiểm tra token trong localStorage
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* User Routes - Trang cho học viên */}
        <Route path="/" element={<UserPackages />} />
        <Route path="/login" element={<UserLogin onLogin={handleLogin} />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/packages" element={<UserPackages />} />
        <Route path="/products" element={<Products />} />
        <Route path="/my-packages" element={<MyPackages />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/profile" element={<UserProfile user={user} onLogout={handleLogout} />} />
        <Route path="/orders" element={<MyOrders user={user} onLogout={handleLogout} />} />
        <Route path="/orders/:orderId" element={<OrderDetail user={user} onLogout={handleLogout} />} />

        {/* Admin Routes - Trang quản lý */}
        <Route path="/admin/login" element={<AdminLogin onLogin={handleLogin} />} />
        <Route
          path="/admin/*"
          element={
            isAuthenticated && user?.vai_tro !== 'Học viên' ? (
              <AdminLayout user={user} onLogout={handleLogout}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/hocvien" element={<HocVien />} />
                  <Route path="/nhanvien" element={<NhanVien />} />
                  <Route path="/goitap" element={<GoiTap />} />
                  <Route path="/dangkygoi" element={<DangKyGoi />} />
                  <Route path="/sanpham" element={<SanPham />} />
                  <Route path="/hoadon" element={<HoaDon />} />
                  <Route path="/diemdanh" element={<DiemDanh />} />
                  <Route path="/thongke" element={<ThongKe />} />
                </Routes>
              </AdminLayout>
            ) : (
              <Navigate to="/admin/login" />
            )
          }
        />

        {/* Redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
