import React, { useState, useEffect } from 'react';
import { 
  Search, Plus, Eye, X, Calendar, User, Package, 
  DollarSign, Clock, AlertCircle, CheckCircle, XCircle, QrCode
} from 'lucide-react';
import axios from 'axios';
import QRCodeDisplay from '../../components/QRCodeDisplay';

const DangKyGoi = () => {
  const [dangKyGois, setDangKyGois] = useState([]);
  const [filteredDangKyGois, setFilteredDangKyGois] = useState([]);
  const [hocViens, setHocViens] = useState([]);
  const [goiTaps, setGoiTaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedDangKy, setSelectedDangKy] = useState(null);
  const [formData, setFormData] = useState({
    ma_hv: '',
    ma_goi: '',
    ngay_bat_dau: new Date().toISOString().split('T')[0],
    ghi_chu: ''
  });
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [newRegistrations, setNewRegistrations] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCodeData, setQrCodeData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Auto-refresh mỗi 10 giây
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchDataSilently();
    }, 10000); // 10 giây

    return () => clearInterval(interval);
  }, [autoRefresh, dangKyGois.length]);

  useEffect(() => {
    filterDangKyGois();
  }, [searchTerm, dangKyGois]);

  const fetchData = async () => {
    try {
      const [dangKyRes, hocVienRes, goiTapRes] = await Promise.all([
        axios.get('http://localhost:5000/api/dangkigoi'),
        axios.get('http://localhost:5000/api/hocvien'),
        axios.get('http://localhost:5000/api/goitap')
      ]);

      if (dangKyRes.data.success) setDangKyGois(dangKyRes.data.data);
      if (hocVienRes.data.success) setHocViens(hocVienRes.data.data);
      if (goiTapRes.data.success) setGoiTaps(goiTapRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data im lặng (không hiển thị loading)
  const fetchDataSilently = async () => {
    try {
      const dangKyRes = await axios.get('http://localhost:5000/api/dangkigoi');
      
      if (dangKyRes.data.success) {
        const newData = dangKyRes.data.data;
        const oldLength = dangKyGois.length;
        const newLength = newData.length;
        
        // Kiểm tra có đăng ký mới không
        if (newLength > oldLength) {
          const diff = newLength - oldLength;
          setNewRegistrations(diff);
          
          // Hiển thị thông báo
          setTimeout(() => setNewRegistrations(0), 5000);
        }
        
        setDangKyGois(newData);
        setLastUpdateTime(new Date());
      }
    } catch (error) {
      console.error('Error auto-refreshing:', error);
    }
  };

  const filterDangKyGois = () => {
    if (!searchTerm) {
      setFilteredDangKyGois(dangKyGois);
      return;
    }

    const filtered = dangKyGois.filter(dk =>
      dk.ten_hv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dk.ten_goi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dk.ma_dang_ky?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredDangKyGois(filtered);
  };

  const handleOpenModal = (mode, dangKy = null) => {
    setModalMode(mode);
    if (dangKy) {
      setSelectedDangKy(dangKy);
    } else {
      setSelectedDangKy(null);
      setFormData({
        ma_hv: '',
        ma_goi: '',
        ngay_bat_dau: new Date().toISOString().split('T')[0],
        ghi_chu: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedDangKy(null);
  };

  const handleShowQRCode = async (dangKy) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/qrcode/${dangKy.ma_dang_ky}`);
      if (response.data.success && response.data.data.qr_code) {
        setQrCodeData({
          qrData: response.data.data.qr_code,
          packageInfo: response.data.data
        });
        setShowQRModal(true);
      } else {
        alert('Gói tập chưa có mã QR. Vui lòng duyệt gói tập trước.');
      }
    } catch (error) {
      console.error('Error fetching QR code:', error);
      alert('Không thể tải mã QR');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApprove = async (ma_dang_ky) => {
    if (!window.confirm('Bạn có chắc chắn muốn duyệt đăng ký này?')) return;

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.put(
        `http://localhost:5000/api/dangkigoi/${ma_dang_ky}/approve`,
        { ghi_chu: 'Đã được admin duyệt' },
        config
      );

      if (response.data.success) {
        alert('✅ Duyệt đăng ký thành công!\n📧 Email thông báo đã được gửi đến học viên.');
        fetchData();
      }
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleReject = async (ma_dang_ky) => {
    const reason = prompt('Nhập lý do từ chối:');
    if (!reason) return;

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.put(
        `http://localhost:5000/api/dangkigoi/${ma_dang_ky}/reject`,
        { ghi_chu: `Từ chối: ${reason}` },
        config
      );

      if (response.data.success) {
        alert('❌ Từ chối đăng ký thành công!\n📧 Email thông báo đã được gửi đến học viên.');
        fetchData();
      }
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      // Tìm gói tập để lấy thông tin
      const selectedGoiTap = goiTaps.find(gt => gt.ma_goi === formData.ma_goi);
      if (!selectedGoiTap) {
        alert('Vui lòng chọn gói tập');
        return;
      }

      // Tính ngày kết thúc
      const ngayBatDau = new Date(formData.ngay_bat_dau);
      const ngayKetThuc = new Date(ngayBatDau);
      ngayKetThuc.setDate(ngayKetThuc.getDate() + selectedGoiTap.thoi_han);

      const dataToSend = {
        ...formData,
        ngay_ket_thuc: ngayKetThuc.toISOString().split('T')[0],
        gia: selectedGoiTap.gia
      };

      await axios.post('http://localhost:5000/api/dangkigoi', dataToSend, config);
      alert('Đăng ký gói tập thành công!');
      
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getDaysRemaining = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (trangThai) => {
    const colors = {
      'Đang xử lý': 'bg-yellow-100 text-yellow-800',
      'Đã duyệt': 'bg-green-100 text-green-800',
      'Đã từ chối': 'bg-red-100 text-red-800',
      'Đang hoạt động': 'bg-green-100 text-green-800',
      'Đã hết hạn': 'bg-red-100 text-red-800',
      'Đã hủy': 'bg-gray-100 text-gray-800'
    };
    return colors[trangThai] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (trangThai) => {
    const icons = {
      'Đang xử lý': <Clock className="w-4 h-4" />,
      'Đã duyệt': <CheckCircle className="w-4 h-4" />,
      'Đã từ chối': <XCircle className="w-4 h-4" />,
      'Đang hoạt động': <CheckCircle className="w-4 h-4" />,
      'Đã hết hạn': <XCircle className="w-4 h-4" />,
      'Đã hủy': <AlertCircle className="w-4 h-4" />
    };
    return icons[trangThai] || <AlertCircle className="w-4 h-4" />;
  };

  return (
    <div>
      {/* Notification - Đăng ký mới */}
      {newRegistrations > 0 && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold">Có {newRegistrations} đăng ký mới!</p>
              <p className="text-sm text-green-100">Danh sách đã được cập nhật</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Đăng ký gói</h1>
            <p className="text-gray-600">Quản lý đăng ký và gia hạn gói tập của học viên</p>
          </div>
          
          {/* Auto-refresh toggle */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-xs text-gray-500">Cập nhật lần cuối</p>
              <p className="text-sm font-medium text-gray-700">
                {lastUpdateTime.toLocaleTimeString('vi-VN')}
              </p>
            </div>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                autoRefresh 
                  ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title={autoRefresh ? 'Tắt tự động cập nhật' : 'Bật tự động cập nhật'}
            >
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              <span className="text-sm">
                {autoRefresh ? 'Đang tự động cập nhật' : 'Tắt tự động cập nhật'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Tổng đăng ký</p>
              <p className="text-3xl font-bold">{dangKyGois.length}</p>
            </div>
            <Package className="w-12 h-12 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Đang hoạt động</p>
              <p className="text-3xl font-bold">
                {dangKyGois.filter(dk => dk.trang_thai === 'Đang hoạt động').length}
              </p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">Sắp hết hạn</p>
              <p className="text-3xl font-bold">
                {dangKyGois.filter(dk => {
                  const daysLeft = getDaysRemaining(dk.ngay_ket_thuc);
                  return daysLeft <= 7 && daysLeft > 0 && dk.trang_thai === 'Đang hoạt động';
                }).length}
              </p>
            </div>
            <AlertCircle className="w-12 h-12 text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Doanh thu</p>
              <p className="text-2xl font-bold">
                {formatPrice(dangKyGois.reduce((sum, dk) => sum + (parseFloat(dk.gia) || 0), 0))}
              </p>
            </div>
            <DollarSign className="w-12 h-12 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên học viên, gói tập..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <button
            onClick={() => handleOpenModal('add')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Đăng ký gói mới</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
          </div>
        ) : filteredDangKyGois.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy đăng ký nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Mã ĐK
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Học viên
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Gói tập
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Ngày bắt đầu
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Ngày kết thúc
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Còn lại
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Giá
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDangKyGois.map((dk) => {
                  const daysLeft = getDaysRemaining(dk.ngay_ket_thuc);
                  const isExpiringSoon = daysLeft <= 7 && daysLeft > 0;
                  
                  return (
                    <tr key={dk.ma_dang_ky} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{dk.ma_dang_ky}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{dk.ten_hv}</div>
                          <div className="text-sm text-gray-500">{dk.sdt}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">{dk.ten_goi}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">{formatDate(dk.ngay_bat_dau)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-600">{formatDate(dk.ngay_ket_thuc)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${
                          daysLeft < 0 ? 'text-red-600' : isExpiringSoon ? 'text-orange-600' : 'text-green-600'
                        }`}>
                          {daysLeft < 0 ? 'Hết hạn' : `${daysLeft} ngày`}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{formatPrice(dk.gia)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex items-center space-x-1 text-xs leading-5 font-semibold rounded-full ${getStatusColor(dk.trang_thai)}`}>
                          {getStatusIcon(dk.trang_thai)}
                          <span>{dk.trang_thai}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {dk.trang_thai === 'Đang xử lý' && (
                            <>
                              <button
                                onClick={() => handleApprove(dk.ma_dang_ky)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Duyệt"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleReject(dk.ma_dang_ky)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Từ chối"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleOpenModal('view', dk)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold text-gray-800">
                {modalMode === 'add' ? 'Đăng ký gói tập mới' : 'Chi tiết đăng ký'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {modalMode === 'add' ? (
              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Học viên <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <select
                        name="ma_hv"
                        value={formData.ma_hv}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">Chọn học viên</option>
                        {hocViens.map(hv => (
                          <option key={hv.ma_hv} value={hv.ma_hv}>
                            {hv.ten_hv} - {hv.sdt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gói tập <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <select
                        name="ma_goi"
                        value={formData.ma_goi}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">Chọn gói tập</option>
                        {goiTaps.map(gt => (
                          <option key={gt.ma_goi} value={gt.ma_goi}>
                            {gt.ten_goi} - {formatPrice(gt.gia)} ({gt.thoi_han} ngày)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ngày bắt đầu <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="date"
                        name="ngay_bat_dau"
                        value={formData.ngay_bat_dau}
                        onChange={handleInputChange}
                        required
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ghi chú
                    </label>
                    <textarea
                      name="ghi_chu"
                      value={formData.ghi_chu}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="Nhập ghi chú (nếu có)"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                  >
                    Đăng ký
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Mã đăng ký</p>
                      <p className="font-medium">{selectedDangKy?.ma_dang_ky}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Học viên</p>
                      <p className="font-medium">{selectedDangKy?.ten_hv}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Gói tập</p>
                      <p className="font-medium">{selectedDangKy?.ten_goi}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Giá</p>
                      <p className="font-medium text-orange-600">{formatPrice(selectedDangKy?.gia)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Ngày bắt đầu</p>
                      <p className="font-medium">{formatDate(selectedDangKy?.ngay_bat_dau)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Ngày kết thúc</p>
                      <p className="font-medium">{formatDate(selectedDangKy?.ngay_ket_thuc)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Trạng thái</p>
                      <span className={`px-3 py-1 inline-flex items-center space-x-1 text-xs font-semibold rounded-full ${getStatusColor(selectedDangKy?.trang_thai)}`}>
                        {getStatusIcon(selectedDangKy?.trang_thai)}
                        <span>{selectedDangKy?.trang_thai}</span>
                      </span>
                    </div>
                  </div>
                  {selectedDangKy?.ghi_chu && (
                    <div>
                      <p className="text-sm text-gray-500">Ghi chú</p>
                      <p className="font-medium">{selectedDangKy.ghi_chu}</p>
                    </div>
                  )}

                  {/* QR Code Section */}
                  {selectedDangKy?.trang_thai === 'Đang hoạt động' && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => handleShowQRCode(selectedDangKy)}
                        className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        <QrCode className="w-5 h-5" />
                        <span>Xem mã QR ra vào</span>
                      </button>
                      <p className="text-xs text-gray-500 text-center mt-2">
                        Mã QR dùng để điểm danh tại phòng tập
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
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

export default DangKyGoi;
