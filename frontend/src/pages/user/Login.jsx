import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dumbbell, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', formData);
      
      if (response.data.success) {
        // Login thanh cong - luu tempToken neu co
        const ekycData = response.data.requireEkyc ? {
          tempToken: response.data.tempToken,
          userId: response.data.data?.userId
        } : null;
        
        onLogin(response.data.token, response.data.user, ekycData);
        
        // Redirect based on role
        if (response.data.user.vai_tro === 'Hoc vien') {
          navigate('/packages');
        } else {
          navigate('/admin/dashboard');
        }
      } else if (response.data.requireEkyc) {
        // Tai khoan chua eKYC - yeu cau xac thuc
        const ekycData = {
          tempToken: response.data.tempToken,
          userId: response.data.user?.ma_tk
        };
        
        onLogin(response.data.token || response.data.tempToken, response.data.user, ekycData);
        
        Swal.fire({
          icon: 'info',
          title: 'Can xac thuc eKYC',
          text: response.data.message || 'Ban can hoan tat xac thuc eKYC de tiep tuc.',
          confirmButtonText: 'Xac thuc ngay',
          showCancelButton: true,
          cancelButtonText: 'Dang xuat'
        }).then((result) => {
          if (result.isConfirmed) {
            navigate('/ekyc/start');
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('ekyc_temp_token');
            localStorage.removeItem('ekyc_user_id');
            navigate('/login');
          }
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Dang nhap that bai');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <Dumbbell className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            GYM<span className="text-yellow-300">PRO</span>
          </h1>
          <p className="text-white/80">Dang nhap de tiep tuc</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ten dang nhap
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  placeholder="Nhap ten dang nhap"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mat khau
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition"
                  placeholder="Nhap mat khau"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center">
                <input type="checkbox" className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500" />
                <span className="ml-2 text-gray-600">Ghi nho dang nhap</span>
              </label>
              <a href="#" className="text-orange-500 hover:text-orange-600 font-medium">
                Quen mat khau?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Dang dang nhap...' : 'Dang nhap'}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Chua co tai khoan?{' '}
              <Link to="/register" className="text-orange-500 hover:text-orange-600 font-semibold">
                Dang ky ngay
              </Link>
            </p>
          </div>

          {/* Admin Link */}
          <div className="mt-4 text-center">
            <Link
              to="/admin/login"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Dang nhap quan tri
            </Link>
          </div>
        </div>

        {/* Quick Login Info */}
        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white text-sm">
          <p className="font-semibold mb-2">Tai khoan demo:</p>
          <p>• Admin: <code className="bg-white/20 px-2 py-1 rounded">admin / 123456</code></p>
          <p>• Staff: <code className="bg-white/20 px-2 py-1 rounded">letan01 / 123456</code></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
