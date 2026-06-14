// src/pages/ekyc/EkycStart.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, AlertCircle, ArrowRight, LogOut } from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';

const EkycStart = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    checkUserAndEkyc();
  }, []);

  const checkUserAndEkyc = async () => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      setError('Vui lòng đăng nhập để tiếp tục');
      setLoading(false);
      return;
    }

    try {
      // Gọi API để kiểm tra trạng thái eKYC
      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const userInfo = response.data.data;
        setUser(userInfo);

        // Kiểm tra đã xác thực eKYC chưa
        const ekycResponse = await axios.get('http://localhost:5000/api/ekyc/status', {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (ekycResponse.data.isCompleted) {
          Swal.fire({
            icon: 'success',
            title: 'Đã xác thực',
            text: 'Bạn đã hoàn tất xác thực eKYC trước đó.',
            confirmButtonText: 'Đóng'
          }).then(() => {
            navigate('/packages');
          });
          return;
        }
      }
    } catch (err) {
      console.error('Lỗi kiểm tra eKYC:', err);
      // Tiếp tục cho phép test
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    navigate('/ekyc/ocr');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-4"></div>
        <p className="text-gray-600">Đang kiểm tra thông tin...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">{error}</h2>
        <button
          onClick={handleLogout}
          className="mt-4 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  return (
    <div className="text-center">
      {/* User Info */}
      {user && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-500 mb-1">Xác thực cho tài khoản:</p>
          <p className="font-semibold text-gray-800">{user.username}</p>
          {user.ten_hv && (
            <p className="text-sm text-gray-600">{user.ten_hv}</p>
          )}
        </div>
      )}

      {/* Icon */}
      <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Shield className="w-12 h-12 text-orange-500" />
      </div>

      {/* Title */}
      <h2 className="text-2xl font-bold text-gray-800 mb-4">
        Xác thực danh tính
      </h2>

      {/* Description */}
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        Để đảm bảo an toàn và xác minh danh tính, bạn cần hoàn tất xác thực eKYC bằng cách:
      </p>

      {/* Steps */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left max-w-sm mx-auto">
        <h3 className="font-semibold text-gray-800 mb-4">Quy trình xác thực:</h3>
        <ul className="space-y-3">
          <li className="flex items-start">
            <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 flex-shrink-0">1</span>
            <span className="text-gray-600">Chụp ảnh mặt trước CCCD/CMND</span>
          </li>
          <li className="flex items-start">
            <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 flex-shrink-0">2</span>
            <span className="text-gray-600">Chụp ảnh mặt sau CCCD/CMND</span>
          </li>
          <li className="flex items-start">
            <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3 flex-shrink-0">3</span>
            <span className="text-gray-600">Chụp ảnh selfie (khuôn mặt)</span>
          </li>
        </ul>
      </div>

      {/* Warning */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 max-w-sm mx-auto">
        <p className="text-sm text-yellow-700">
          <strong>Lưu ý:</strong> Vui lòng chuẩn bị CCCD/CMND còn hạn và đảm bảo chụp ảnh rõ nét, đủ ánh sáng.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={handleStart}
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-8 rounded-lg transition-all flex items-center justify-center"
        >
          Bắt đầu xác thực
          <ArrowRight className="w-5 h-5 ml-2" />
        </button>
        <button
          onClick={handleLogout}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition-all flex items-center justify-center"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default EkycStart;
