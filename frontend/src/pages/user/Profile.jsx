import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Dumbbell, LogOut, User, Mail, Phone, Calendar, 
  CreditCard, Clock, Package, History, ArrowLeft, TrendingUp
} from 'lucide-react';
import axios from 'axios';

const Profile = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [activePackages, setActivePackages] = useState([]);
  const [checkInHistory, setCheckInHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.ma_hv) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      // Fetch active packages
      const packagesRes = await axios.get(`http://localhost:5000/api/dangkigoi/hocvien/${user.ma_hv}`);
      if (packagesRes.data.success) {
        setActivePackages(packagesRes.data.data);
      }

      // Fetch check-in history
      const checkInRes = await axios.get(`http://localhost:5000/api/diemdanh/hocvien/${user.ma_hv}`);
      if (checkInRes.data.success) {
        setCheckInHistory(checkInRes.data.data.slice(0, 10)); // 10 lần gần nhất
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const getDaysRemaining = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-800">
                GYM<span className="text-orange-500">PRO</span>
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/packages"
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="hidden md:inline">Gói tập</span>
              </Link>
              <Link
                to="/my-packages"
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
              >
                <Package className="w-5 h-5" />
                <span className="hidden md:inline">Gói của tôi</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 text-red-500 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden md:inline">Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl shadow-xl p-8 mb-8 text-white">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-orange-500 text-4xl font-bold">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{user?.ten_hv || user?.username}</h1>
                <p className="text-white/90">Thành viên GYMPRO</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - User Info */}
            <div className="lg:col-span-1 space-y-6">
              {/* Personal Info */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <User className="w-5 h-5 mr-2 text-orange-500" />
                  Thông tin cá nhân
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-gray-600">
                    <User className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Tên đăng nhập</p>
                      <p className="font-medium text-gray-800">{user?.username}</p>
                    </div>
                  </div>
                  {user?.email && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium text-gray-800">{user.email}</p>
                      </div>
                    </div>
                  )}
                  {user?.sdt && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Số điện thoại</p>
                        <p className="font-medium text-gray-800">{user.sdt}</p>
                      </div>
                    </div>
                  )}
                  {user?.ngay_dang_ky && (
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Ngày đăng ký</p>
                        <p className="font-medium text-gray-800">{formatDate(user.ngay_dang_ky)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Thống kê</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Gói đang dùng</span>
                    <span className="text-2xl font-bold text-orange-500">{activePackages.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Lần điểm danh</span>
                    <span className="text-2xl font-bold text-green-500">{checkInHistory.length}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Active Packages & History */}
            <div className="lg:col-span-2 space-y-6">
              {/* Active Packages */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <Package className="w-5 h-5 mr-2 text-orange-500" />
                    Gói tập hiện tại
                  </h2>
                  <Link
                    to="/my-packages"
                    className="text-orange-500 hover:text-orange-600 font-medium text-sm flex items-center space-x-1"
                  >
                    <span>Xem tất cả</span>
                    <TrendingUp className="w-4 h-4" />
                  </Link>
                </div>
                {loading ? (
                  <p className="text-gray-500">Đang tải...</p>
                ) : activePackages.length > 0 ? (
                  <div className="space-y-4">
                    {activePackages.map((pkg) => {
                      const daysLeft = getDaysRemaining(pkg.ngay_ket_thuc);
                      const isExpiringSoon = daysLeft <= 7 && daysLeft > 0;
                      const isExpired = daysLeft < 0;

                      return (
                        <div
                          key={pkg.ma_dang_ky}
                          className={`border-2 rounded-xl p-4 ${
                            isExpired
                              ? 'border-red-200 bg-red-50'
                              : isExpiringSoon
                              ? 'border-yellow-200 bg-yellow-50'
                              : 'border-green-200 bg-green-50'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-lg font-bold text-gray-800">{pkg.ten_goi}</h3>
                              <p className="text-sm text-gray-600">Mã: {pkg.ma_dang_ky}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                isExpired
                                  ? 'bg-red-500 text-white'
                                  : isExpiringSoon
                                  ? 'bg-yellow-500 text-white'
                                  : 'bg-green-500 text-white'
                              }`}
                            >
                              {isExpired ? 'Hết hạn' : isExpiringSoon ? 'Sắp hết hạn' : 'Đang hoạt động'}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Ngày bắt đầu</p>
                              <p className="font-medium text-gray-800">{formatDate(pkg.ngay_bat_dau)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Ngày kết thúc</p>
                              <p className="font-medium text-gray-800">{formatDate(pkg.ngay_ket_thuc)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Giá trị</p>
                              <p className="font-medium text-orange-500">{formatPrice(pkg.gia)}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Còn lại</p>
                              <p className={`font-bold ${isExpired ? 'text-red-500' : 'text-green-500'}`}>
                                {isExpired ? '0 ngày' : `${daysLeft} ngày`}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Bạn chưa có gói tập nào</p>
                    <Link
                      to="/packages"
                      className="inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors"
                    >
                      Xem gói tập
                    </Link>
                  </div>
                )}
              </div>

              {/* Check-in History */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <History className="w-5 h-5 mr-2 text-orange-500" />
                  Lịch sử điểm danh
                </h2>
                {loading ? (
                  <p className="text-gray-500">Đang tải...</p>
                ) : checkInHistory.length > 0 ? (
                  <div className="space-y-3">
                    {checkInHistory.map((record) => (
                      <div
                        key={record.ma_diemdanh}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Clock className="w-5 h-5 text-green-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">
                              {formatDate(record.ngay_diemdanh)}
                            </p>
                            <p className="text-sm text-gray-500">{record.gio_diemdanh}</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                          {record.trang_thai}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Chưa có lịch sử điểm danh</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
