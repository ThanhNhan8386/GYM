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
import EKYCVerification from './pages/user/EKYCVerification';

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

// eKYC Pages
import EkycLayout from './pages/ekyc/EkycLayout';
import EkycStart from './pages/ekyc/EkycStart';
import EkycOcr from './pages/ekyc/EkycOcr';
import EkycFace from './pages/ekyc/EkycFace';
import EkycResult from './pages/ekyc/EkycResult';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogin = (token, userData, ekycData = null) => {
    localStorage.setItem('token', token);
    // Normalize vai_tro: trim whitespace, lowercase comparison-friendly
    const normalizedUser = {
      ...userData,
      vai_tro: userData.vai_tro,
    };
    localStorage.setItem('user', JSON.stringify(normalizedUser));

    // Lưu eKYC temp token nếu có
    if (ekycData) {
      localStorage.setItem('ekyc_temp_token', ekycData.tempToken);
      localStorage.setItem('ekyc_user_id', ekycData.userId);
    }

    setIsAuthenticated(true);
    setUser(normalizedUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('ekyc_temp_token');
    localStorage.removeItem('ekyc_user_id');
    localStorage.removeItem('ekyc_completed');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* User Routes - Trang cho hoc vien */}
        <Route path="/" element={<UserPackages />} />
        <Route path="/login" element={<UserLogin />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/packages" element={<UserPackages />} />
        <Route path="/products" element={<Products />} />
        <Route path="/my-packages" element={<MyPackages />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/profile" element={<UserProfile user={user} onLogout={handleLogout} />} />
        <Route path="/orders" element={<MyOrders user={user} onLogout={handleLogout} />} />
        <Route path="/orders/:orderId" element={<OrderDetail user={user} onLogout={handleLogout} />} />

        {/* eKYC Routes */}
        <Route path="/ekyc" element={<EkycLayout />}>
          <Route index element={<Navigate to="/ekyc/start" replace />} />
          <Route path="start" element={<EkycStart />} />
          <Route path="ocr" element={<EkycOcr />} />
          <Route path="face" element={<EkycFace />} />
          <Route path="result" element={<EkycResult />} />
        </Route>

        {/* Admin Routes - Trang quan ly */}
        <Route path="/admin/login" element={<AdminLogin onLogin={handleLogin} />} />
        <Route
          path="/admin/*"
          element={
            isAuthenticated && user && user.vai_tro ? (
              user.vai_tro.trim() === 'Học viên' ? (
                <Navigate to="/" />
              ) : (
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
              )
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
