// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute - Kiểm tra đăng nhập và trạng thái eKYC
 * 
 * @param {children} - Component con
 * @param {requireEkyc} - Có yêu cầu eKYC không (mặc định: false)
 * @param {allowedRoles} - Các vai trò được phép truy cập
 */
const ProtectedRoute = ({ children, requireEkyc = false, allowedRoles = null }) => {
  const location = useLocation();
  
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');
  
  // Chưa đăng nhập
  if (!token || !userData) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  const user = JSON.parse(userData);
  
  // Kiểm tra vai trò nếu có
  if (allowedRoles && allowedRoles.length > 0) {
    if (!allowedRoles.includes(user.vai_tro)) {
      // Redirect về trang phù hợp với vai trò
      if (user.vai_tro === 'Học viên') {
        return <Navigate to="/packages" replace />;
      }
      return <Navigate to="/admin/dashboard" replace />;
    }
  }
  
  // Kiểm tra eKYC cho Học viên
  if (requireEkyc && user.vai_tro === 'Học viên') {
    // Trong thực tế, gọi API để kiểm tra eKYC status
    // Hiện tại sử dụng localStorage để demo
    const ekycCompleted = localStorage.getItem('ekyc_completed');
    
    if (!ekycCompleted) {
      return <Navigate to="/ekyc/start" state={{ from: location }} replace />;
    }
  }
  
  return children;
};

export default ProtectedRoute;
