import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Dumbbell, LogOut, User, Package, Calendar, Clock, 
  TrendingUp, CheckCircle, XCircle, AlertCircle, ArrowLeft,
  CreditCard, Filter, Search, ArrowUpCircle, X, QrCode
} from 'lucide-react';
import axios from 'axios';
import QRCodeDisplay from '../../components/QRCodeDisplay';

const MyPackages = () => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, expired, expiring
  const [searchTerm, setSearchTerm] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [availablePackages, setAvailablePackages] = useState([]);
  const [selectedUpgrade, setSelectedUpgrade] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !user.ma_hv) {
      alert('Vui lòng đăng nhập để xem gói tập!');
      navigate('/login');
      return;
    }
    fetchPackages();
    fetchAvailablePackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/dangkigoi/hocvien/${user.ma_hv}`);
      if (response.data.success) {
        setPackages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailablePackages = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/goitap');
      if (response.data.success) {
        setAvailablePackages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching available packages:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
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

  const getPackageStatus = (pkg) => {
    // Ưu tiên trạng thái từ database
    if (pkg.trang_thai === 'Đang xử lý') return 'processing';
    if (pkg.trang_thai === 'Đã từ chối') return 'rejected';
    if (pkg.trang_thai === 'Đã hủy') return 'cancelled';
    
    // Nếu trạng thái là "Đang hoạt động", kiểm tra ngày hết hạn
    if (pkg.trang_thai === 'Đang hoạt động') {
      const daysLeft = getDaysRemaining(pkg.ngay_ket_thuc);
      if (daysLeft < 0) return 'expired';
      if (daysLeft <= 7) return 'expiring';
      return 'active';
    }
    
    // Fallback cho các trạng thái khác
    const daysLeft = getDaysRemaining(pkg.ngay_ket_thuc);
    if (daysLeft < 0) return 'expired';
    if (daysLeft <= 7) return 'expiring';
    return 'active';
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'processing':
        return {
          label: 'Đang xử lý',
          icon: Clock,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-700',
          badgeColor: 'bg-yellow-500'
        };
      case 'rejected':
        return {
          label: 'Đã từ chối',
          icon: XCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-700',
          badgeColor: 'bg-red-500'
        };
      case 'cancelled':
        return {
          label: 'Đã hủy',
          icon: XCircle,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-700',
          badgeColor: 'bg-gray-500'
        };
      case 'active':
        return {
          label: 'Đang hoạt động',
          icon: CheckCircle,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-700',
          badgeColor: 'bg-green-500'
        };
      case 'expiring':
        return {
          label: 'Sắp hết hạn',
          icon: AlertCircle,
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          textColor: 'text-orange-700',
          badgeColor: 'bg-orange-500'
        };
      case 'expired':
        return {
          label: 'Đã hết hạn',
          icon: XCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-700',
          badgeColor: 'bg-red-500'
        };
      default:
        return {
          label: 'Không xác định',
          icon: Package,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-700',
          badgeColor: 'bg-gray-500'
        };
    }
  };

  const filteredPackages = packages.filter(pkg => {
    const status = getPackageStatus(pkg);
    const matchesFilter = filter === 'all' || status === filter;
    const matchesSearch = pkg.ten_goi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg.ma_dang_ky.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: packages.length,
    active: packages.filter(pkg => getPackageStatus(pkg) === 'active').length,
    expiring: packages.filter(pkg => getPackageStatus(pkg) === 'expiring').length,
    expired: packages.filter(pkg => getPackageStatus(pkg) === 'expired').length,
    processing: packages.filter(pkg => getPackageStatus(pkg) === 'processing').length,
    rejected: packages.filter(pkg => getPackageStatus(pkg) === 'rejected').length,
  };

  const handleUpgradeClick = (pkg) => {
    setSelectedPackage(pkg);
    setSelectedUpgrade(null);
    setShowUpgradeModal(true);
  };

  const calculateUpgradePrice = (currentPkg, newPkg) => {
    // Tính số ngày còn lại của gói hiện tại
    const daysLeft = getDaysRemaining(currentPkg.ngay_ket_thuc);
    if (daysLeft <= 0) return newPkg.gia;

    // Tính giá trị còn lại của gói hiện tại (theo tỷ lệ ngày)
    const currentDailyRate = currentPkg.gia / currentPkg.thoi_han;
    const remainingValue = currentDailyRate * daysLeft;

    // Giá nâng cấp = Giá gói mới - Giá trị còn lại
    const upgradePrice = newPkg.gia - remainingValue;
    return Math.max(0, upgradePrice);
  };

  const handleShowQRCode = async (pkg) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/qrcode/${pkg.ma_dang_ky}`);
      if (response.data.success && response.data.data.qr_code) {
        setQrCodeData({
          qrData: response.data.data.qr_code,
          packageInfo: response.data.data
        });
        setShowQRModal(true);
      } else {
        alert('Gói tập chưa có mã QR. Vui lòng liên hệ admin để kích hoạt.');
      }
    } catch (error) {
      console.error('Error fetching QR code:', error);
      alert('Không thể tải mã QR');
    }
  };

  const confirmUpgrade = async () => {
    if (!selectedUpgrade) {
      alert('Vui lòng chọn gói nâng cấp!');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const upgradePrice = calculateUpgradePrice(selectedPackage, selectedUpgrade);
      const daysLeft = getDaysRemaining(selectedPackage.ngay_ket_thuc);

      // Ngày bắt đầu gói mới = ngày kết thúc gói cũ
      const newStartDate = new Date(selectedPackage.ngay_ket_thuc);
      newStartDate.setDate(newStartDate.getDate() + 1);
      
      const newEndDate = new Date(newStartDate);
      newEndDate.setDate(newEndDate.getDate() + selectedUpgrade.thoi_han);

      const dataToSend = {
        ma_hv: user.ma_hv,
        ma_goi: selectedUpgrade.ma_goi,
        ngay_bat_dau: newStartDate.toISOString().split('T')[0],
        ngay_ket_thuc: newEndDate.toISOString().split('T')[0],
        gia: upgradePrice,
        trang_thai: 'Đang xử lý',
        loai_gd: 'Nâng cấp',
        ghi_chu: `Nâng cấp từ ${selectedPackage.ten_goi} (${selectedPackage.thoi_han} ngày) lên ${selectedUpgrade.ten_goi} (${selectedUpgrade.thoi_han} ngày). Còn ${daysLeft} ngày. Giá nâng cấp: ${formatPrice(upgradePrice)}`
      };

      const response = await axios.post('http://localhost:5000/api/dangkigoi', dataToSend, config);
      
      if (response.data.success) {
        alert(`🎉 Nâng cấp gói thành công!\\n\\nGói mới: ${selectedUpgrade.ten_goi}\\nThời hạn: ${selectedUpgrade.thoi_han} ngày\\nGiá nâng cấp: ${formatPrice(upgradePrice)}\\n\\nGói sẽ được kích hoạt sau khi gói hiện tại hết hạn.`);
        setShowUpgradeModal(false);
        setSelectedPackage(null);
        setSelectedUpgrade(null);
        fetchPackages();
      }
    } catch (error) {
      console.error('Lỗi nâng cấp:', error);
      alert('Nâng cấp thất bại: ' + (error.response?.data?.message || error.message));
    }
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
                to="/profile"
                className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-orange-500 transition-colors"
              >
                <User className="w-5 h-5" />
                <span className="hidden md:inline">{user.username}</span>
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

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">Gói Tập Của Tôi</h1>
          <p className="text-xl text-white/90">
            Quản lý và theo dõi tất cả các gói tập bạn đã đăng ký
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 -mt-8 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Tổng gói</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <Package className="w-12 h-12 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Đang xử lý</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.processing}</p>
              </div>
              <Clock className="w-12 h-12 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Đang hoạt động</p>
                <p className="text-3xl font-bold text-green-600">{stats.active}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Sắp hết hạn</p>
                <p className="text-3xl font-bold text-orange-600">{stats.expiring}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-orange-500" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm mb-1">Đã hết hạn</p>
                <p className="text-3xl font-bold text-red-600">{stats.expired}</p>
              </div>
              <XCircle className="w-12 h-12 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="container mx-auto px-4 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Tìm kiếm gói tập..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Tất cả
              </button>
              <button
                onClick={() => setFilter('processing')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'processing'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Đang xử lý
              </button>
              <button
                onClick={() => setFilter('active')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'active'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Đang dùng
              </button>
              <button
                onClick={() => setFilter('expiring')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'expiring'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Sắp hết
              </button>
              <button
                onClick={() => setFilter('expired')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'expired'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Đã hết
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Packages List */}
      <div className="container mx-auto px-4 pb-16">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            <p className="mt-4 text-gray-600">Đang tải gói tập...</p>
          </div>
        ) : filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPackages.map((pkg) => {
              const status = getPackageStatus(pkg);
              const config = getStatusConfig(status);
              const StatusIcon = config.icon;
              const daysLeft = getDaysRemaining(pkg.ngay_ket_thuc);

              return (
                <div
                  key={pkg.ma_dang_ky}
                  className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 ${config.borderColor} transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}
                >
                  {/* Header */}
                  <div className={`${config.bgColor} p-6 border-b-2 ${config.borderColor}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-800 mb-1">
                          {pkg.ten_goi}
                        </h3>
                        <p className="text-sm text-gray-500">Mã: {pkg.ma_dang_ky}</p>
                      </div>
                      <span className={`${config.badgeColor} text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center space-x-1`}>
                        <StatusIcon className="w-4 h-4" />
                        <span>{config.label}</span>
                      </span>
                    </div>

                    {/* Progress Bar */}
                    {status !== 'expired' && (
                      <div className="mt-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className={config.textColor}>Thời gian còn lại</span>
                          <span className={`font-bold ${config.textColor}`}>
                            {daysLeft} ngày
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${config.badgeColor}`}
                            style={{
                              width: `${Math.max(0, Math.min(100, (daysLeft / 30) * 100))}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="flex items-start space-x-3">
                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Ngày bắt đầu</p>
                          <p className="font-medium text-gray-800">
                            {formatDate(pkg.ngay_bat_dau)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Ngày kết thúc</p>
                          <p className="font-medium text-gray-800">
                            {formatDate(pkg.ngay_ket_thuc)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Giá trị</p>
                          <p className="font-bold text-orange-500">
                            {formatPrice(pkg.gia)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500">Loại giao dịch</p>
                          <p className="font-medium text-gray-800">
                            {pkg.loai_gd || 'Đăng ký mới'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {pkg.ghi_chu && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Ghi chú</p>
                        <p className="text-sm text-gray-700">{pkg.ghi_chu}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-4 space-y-2">
                      {status === 'active' && (
                        <>
                          <button
                            onClick={() => handleShowQRCode(pkg)}
                            className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                          >
                            <QrCode className="w-5 h-5" />
                            <span>Xem mã ra vào</span>
                          </button>
                          <button
                            onClick={() => handleUpgradeClick(pkg)}
                            className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                          >
                            <ArrowUpCircle className="w-5 h-5" />
                            <span>Nâng cấp gói</span>
                          </button>
                        </>
                      )}
                      {status === 'expired' && (
                        <Link
                          to="/packages"
                          className="w-full block text-center px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-colors"
                        >
                          Gia hạn ngay
                        </Link>
                      )}
                      {status === 'expiring' && (
                        <>
                          <button
                            onClick={() => handleUpgradeClick(pkg)}
                            className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                          >
                            <ArrowUpCircle className="w-5 h-5" />
                            <span>Nâng cấp gói</span>
                          </button>
                          <Link
                            to="/packages"
                            className="w-full block text-center px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
                          >
                            Gia hạn sớm
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              {searchTerm || filter !== 'all' ? 'Không tìm thấy gói tập' : 'Bạn chưa có gói tập nào'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || filter !== 'all' 
                ? 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm'
                : 'Hãy đăng ký gói tập để bắt đầu hành trình của bạn'
              }
            </p>
            <Link
              to="/packages"
              className="inline-block px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-lg font-semibold transition-colors"
            >
              Xem gói tập
            </Link>
          </div>
        )}
      </div>

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedPackage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8 my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-3xl font-bold text-gray-800 flex items-center space-x-3">
                <ArrowUpCircle className="w-8 h-8 text-blue-500" />
                <span>Nâng cấp gói tập</span>
              </h3>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Current Package Info */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border-2 border-blue-200">
              <p className="text-sm text-gray-600 mb-2">Gói hiện tại:</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-800">{selectedPackage.ten_goi}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Thời hạn: {selectedPackage.thoi_han} ngày | Còn lại: {getDaysRemaining(selectedPackage.ngay_ket_thuc)} ngày
                  </p>
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {formatPrice(selectedPackage.gia)}
                </p>
              </div>
            </div>

            {/* Available Packages */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Chọn gói nâng cấp:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                {availablePackages
                  .filter(pkg => pkg.thoi_han > selectedPackage.thoi_han)
                  .map((pkg) => {
                    const upgradePrice = calculateUpgradePrice(selectedPackage, pkg);
                    const isSelected = selectedUpgrade?.ma_goi === pkg.ma_goi;

                    return (
                      <div
                        key={pkg.ma_goi}
                        onClick={() => setSelectedUpgrade(pkg)}
                        className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                            : 'border-gray-200 hover:border-blue-300 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h5 className="text-xl font-bold text-gray-800">{pkg.ten_goi}</h5>
                            <p className="text-sm text-gray-600 mt-1">
                              Thời hạn: {pkg.thoi_han} ngày
                            </p>
                          </div>
                          {isSelected && (
                            <CheckCircle className="w-6 h-6 text-blue-500 flex-shrink-0" />
                          )}
                        </div>

                        {pkg.mo_ta && (
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.mo_ta}</p>
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                          <div>
                            <p className="text-xs text-gray-500">Giá gốc</p>
                            <p className="text-lg font-bold text-gray-400 line-through">
                              {formatPrice(pkg.gia)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Giá nâng cấp</p>
                            <p className="text-2xl font-bold text-orange-500">
                              {formatPrice(upgradePrice)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 p-2 bg-green-50 rounded-lg">
                          <p className="text-xs text-green-700 text-center font-medium">
                            💰 Tiết kiệm: {formatPrice(pkg.gia - upgradePrice)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {availablePackages.filter(pkg => pkg.thoi_han > selectedPackage.thoi_han).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                  <p>Không có gói nâng cấp phù hợp</p>
                  <p className="text-sm mt-1">Bạn đang sử dụng gói cao nhất</p>
                </div>
              )}
            </div>

            {/* Upgrade Info */}
            {selectedUpgrade && (
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>📌 Lưu ý:</strong> Gói mới sẽ được kích hoạt sau khi gói hiện tại hết hạn 
                  (ngày {formatDate(selectedPackage.ngay_ket_thuc)}). Bạn chỉ cần thanh toán phần chênh lệch.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="flex-1 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-semibold transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmUpgrade}
                disabled={!selectedUpgrade}
                className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2 ${
                  selectedUpgrade
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ArrowUpCircle className="w-5 h-5" />
                <span>Xác nhận nâng cấp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && qrCodeData && (
        <QRCodeDisplay
          qrData={qrCodeData.qrData}
          packageInfo={qrCodeData.packageInfo}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
};

export default MyPackages;
