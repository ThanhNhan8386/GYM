import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ShoppingCart, Package, Eye, Check, X, Clock, 
  Search, Filter, ChevronDown, Trash2, RefreshCw
} from 'lucide-react';

const HoaDon = () => {
  const [hoaDons, setHoaDons] = useState([]);
  const [filteredHoaDons, setFilteredHoaDons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedHoaDon, setSelectedHoaDon] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [chiTiet, setChiTiet] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [newOrders, setNewOrders] = useState(0);

  useEffect(() => {
    fetchHoaDons();
  }, []);

  useEffect(() => {
    filterHoaDons();
  }, [searchTerm, filterStatus, hoaDons]);

  // Auto-refresh mỗi 10 giây
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchHoaDonsSilently();
    }, 10000); // 10 giây

    return () => clearInterval(interval);
  }, [autoRefresh, hoaDons.length]);

  const fetchHoaDons = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/hoadon');
      if (response.data.success) {
        setHoaDons(response.data.data);
        setLastUpdateTime(new Date());
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      alert('Lỗi tải danh sách hóa đơn');
    } finally {
      setLoading(false);
    }
  };

  // Fetch im lặng (không hiển thị loading)
  const fetchHoaDonsSilently = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/hoadon');
      
      if (response.data.success) {
        const newData = response.data.data;
        const oldLength = hoaDons.length;
        const newLength = newData.length;
        
        // Kiểm tra có đơn hàng mới không
        if (newLength > oldLength) {
          const diff = newLength - oldLength;
          setNewOrders(diff);
          
          // Hiển thị thông báo
          setTimeout(() => setNewOrders(0), 5000);
        }
        
        setHoaDons(newData);
        setLastUpdateTime(new Date());
      }
    } catch (error) {
      console.error('Error auto-refreshing:', error);
    }
  };

  const filterHoaDons = () => {
    let filtered = [...hoaDons];

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(hd => hd.trang_thai === filterStatus);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(hd => 
        hd.ma_hd.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hd.ten_hv?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredHoaDons(filtered);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('vi-VN');
  };

  const getStatusColor = (status) => {
    const colors = {
      'Chờ xử lý': 'bg-yellow-100 text-yellow-700',
      'Đã xác nhận': 'bg-blue-100 text-blue-700',
      'Đang giao': 'bg-purple-100 text-purple-700',
      'Hoàn thành': 'bg-green-100 text-green-700',
      'Đã hủy': 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const handleViewDetail = async (hoaDon) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/hoadon/${hoaDon.ma_hd}`);
      if (response.data.success) {
        setSelectedHoaDon(response.data.data);
        setChiTiet(response.data.data.chi_tiet || []);
        setShowDetailModal(true);
      }
    } catch (error) {
      console.error('Error fetching invoice detail:', error);
      alert('Lỗi tải chi tiết hóa đơn');
    }
  };

  const handleUpdateStatus = async (ma_hd, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:5000/api/hoadon/${ma_hd}/status`,
        { trang_thai: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Cập nhật trạng thái thành công!');
        fetchHoaDons();
        if (selectedHoaDon && selectedHoaDon.ma_hd === ma_hd) {
          setSelectedHoaDon({ ...selectedHoaDon, trang_thai: newStatus });
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Lỗi cập nhật trạng thái');
    }
  };

  const handleDelete = async (ma_hd) => {
    if (!confirm('Bạn có chắc muốn xóa hóa đơn này?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:5000/api/hoadon/${ma_hd}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        alert('Xóa hóa đơn thành công!');
        fetchHoaDons();
        setShowDetailModal(false);
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Lỗi xóa hóa đơn');
    }
  };

  // Statistics
  const stats = {
    total: hoaDons.length,
    pending: hoaDons.filter(hd => hd.trang_thai === 'Chờ xử lý').length,
    confirmed: hoaDons.filter(hd => hd.trang_thai === 'Đã xác nhận').length,
    completed: hoaDons.filter(hd => hd.trang_thai === 'Hoàn thành').length,
    revenue: hoaDons
      .filter(hd => ['Hoàn thành', 'Đã xác nhận'].includes(hd.trang_thai))
      .reduce((sum, hd) => sum + parseFloat(hd.tong_tien || 0), 0)
  };

  return (
    <div>
      {/* Notification - Đơn hàng mới */}
      {newOrders > 0 && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className="bg-green-500 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold">Có {newOrders} đơn hàng mới!</p>
              <p className="text-sm text-green-100">Danh sách đã được cập nhật</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quản lý Hóa đơn</h1>
            <p className="text-gray-600">Quản lý đơn hàng và hóa đơn bán hàng</p>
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
            <button
              onClick={fetchHoaDons}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Tổng đơn</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <ShoppingCart className="w-10 h-10 text-gray-400" />
            </div>
          </div>

          <div className="bg-yellow-50 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-700 text-sm">Chờ xử lý</p>
                <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
              </div>
              <Clock className="w-10 h-10 text-yellow-500" />
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-700 text-sm">Đã xác nhận</p>
                <p className="text-2xl font-bold text-blue-800">{stats.confirmed}</p>
              </div>
              <Check className="w-10 h-10 text-blue-500" />
            </div>
          </div>

          <div className="bg-green-50 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-700 text-sm">Hoàn thành</p>
                <p className="text-2xl font-bold text-green-800">{stats.completed}</p>
              </div>
              <Check className="w-10 h-10 text-green-500" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-700 text-sm">Doanh thu</p>
                <p className="text-xl font-bold text-orange-800">{formatPrice(stats.revenue)}</p>
              </div>
              <Package className="w-10 h-10 text-orange-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Tìm theo mã hóa đơn, tên khách hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="Chờ xử lý">Chờ xử lý</option>
              <option value="Đã xác nhận">Đã xác nhận</option>
              <option value="Đang giao">Đang giao</option>
              <option value="Hoàn thành">Hoàn thành</option>
              <option value="Đã hủy">Đã hủy</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        ) : filteredHoaDons.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Không tìm thấy hóa đơn nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Mã HD</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Khách hàng</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Loại</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Tổng tiền</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Trạng thái</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Ngày lập</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredHoaDons.map((hd) => (
                  <tr key={hd.ma_hd} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">{hd.ma_hd}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900">{hd.ten_hv || 'Khách vãng lai'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{hd.loai_hd}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-orange-600">{formatPrice(hd.tong_tien)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusColor(hd.trang_thai)}`}>
                        {hd.trang_thai}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{formatDate(hd.ngay_lap)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleViewDetail(hd)}
                        className="inline-flex items-center px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
                        title="Xem chi tiết"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedHoaDon && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8 my-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-800">Chi tiết hóa đơn</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Invoice Info */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-500">Mã hóa đơn</p>
                <p className="text-lg font-bold text-gray-900">{selectedHoaDon.ma_hd}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Khách hàng</p>
                <p className="text-lg font-medium text-gray-900">{selectedHoaDon.ten_hv || 'Khách vãng lai'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Ngày lập</p>
                <p className="text-lg font-medium text-gray-900">{formatDate(selectedHoaDon.ngay_lap)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Trạng thái</p>
                <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${getStatusColor(selectedHoaDon.trang_thai)}`}>
                  {selectedHoaDon.trang_thai}
                </span>
              </div>
            </div>

            {/* Products */}
            <div className="mb-6">
              <h4 className="text-lg font-bold text-gray-800 mb-4">Sản phẩm</h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600">Sản phẩm</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600">Số lượng</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Đơn giá</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {chiTiet.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3">
                            {item.hinh_anh ? (
                              <img src={item.hinh_anh} alt={item.ten_sp} className="w-12 h-12 object-cover rounded" />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                                <Package className="w-6 h-6 text-gray-400" />
                              </div>
                            )}
                            <span className="font-medium text-gray-900">{item.ten_sp}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-gray-900">{item.so_luong}</td>
                        <td className="px-4 py-3 text-right text-gray-600">{formatPrice(item.don_gia)}</td>
                        <td className="px-4 py-3 text-right font-bold text-orange-600">{formatPrice(item.thanh_tien)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan="3" className="px-4 py-3 text-right font-bold text-gray-900">Tổng cộng:</td>
                      <td className="px-4 py-3 text-right font-bold text-2xl text-orange-600">
                        {formatPrice(selectedHoaDon.tong_tien)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Ghi chú */}
            {selectedHoaDon.ghi_chu && (
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">Ghi chú</p>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedHoaDon.ghi_chu}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <button
                onClick={() => handleDelete(selectedHoaDon.ma_hd)}
                className="flex items-center space-x-2 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
                <span>Xóa hóa đơn</span>
              </button>

              <div className="flex items-center space-x-3">
                {selectedHoaDon.trang_thai === 'Chờ xử lý' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedHoaDon.ma_hd, 'Đã xác nhận')}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    <Check className="w-5 h-5" />
                    <span>Xác nhận</span>
                  </button>
                )}
                {selectedHoaDon.trang_thai === 'Đã xác nhận' && (
                  <button
                    onClick={() => handleUpdateStatus(selectedHoaDon.ma_hd, 'Hoàn thành')}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  >
                    <Check className="w-5 h-5" />
                    <span>Hoàn thành</span>
                  </button>
                )}
                {!['Hoàn thành', 'Đã hủy'].includes(selectedHoaDon.trang_thai) && (
                  <button
                    onClick={() => handleUpdateStatus(selectedHoaDon.ma_hd, 'Đã hủy')}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                    <span>Hủy đơn</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HoaDon;
