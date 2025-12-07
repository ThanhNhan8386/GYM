import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Dumbbell, LogOut, User, Package, Receipt, Clock, 
  ChevronRight, ShoppingBag, Calendar, ArrowLeft, Search,
  Filter, Eye
} from 'lucide-react';
import axios from 'axios';
import { showSuccess, showError, showLoading, closeLoading } from '../../utils/toast';

const MyOrders = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (user?.ma_hv) {
      fetchOrders();
    } else {
      navigate('/');
    }
  }, [user, navigate]);
  
  // Thêm useEffect để cập nhật lại dữ liệu khi vào trang
  useEffect(() => {
    const refreshData = () => {
      if (user?.ma_hv) {
        fetchOrders();
      }
    };
    
    refreshData();
    
    // Đăng ký sự kiện focus để cập nhật dữ liệu khi quay lại trang
    window.addEventListener('focus', refreshData);
    
    return () => {
      window.removeEventListener('focus', refreshData);
    };
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      
      console.log('Fetching orders for ma_hv:', user.ma_hv);
      
      const response = await axios.get(
        `http://localhost:5000/api/hoadon/hocvien/${user.ma_hv}`,
        config
      );
      
      console.log('Orders response:', response.data);
      
      if (response.data.success) {
        setOrders(response.data.data || []);
        if (response.data.data && response.data.data.length > 0) {
          showSuccess(`Đã tải ${response.data.data.length} đơn hàng`);
        }
      } else {
        setError('Không thể tải đơn hàng');
        showError('Không thể tải đơn hàng');
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      const errorMsg = err.response?.data?.message || 'Đã xảy ra lỗi khi tải đơn hàng';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Chờ xử lý':
        return 'bg-yellow-100 text-yellow-800';
      case 'Đang giao':
        return 'bg-blue-100 text-blue-800';
      case 'Hoàn thành':
        return 'bg-green-100 text-green-800';
      case 'Đã hủy':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders = orders
    .filter(order => {
      if (filterStatus === 'all') return true;
      return order.trang_thai === filterStatus;
    })
    .filter(order => {
      if (!searchTerm) return true;
      return (
        order.ma_hd.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.loai_hd.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.ghi_chu && order.ghi_chu.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Link to="/profile" className="text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Đơn Hàng Của Tôi</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/profile" className="text-gray-600 hover:text-gray-900">
              <User className="w-5 h-5" />
            </Link>
            <button 
              onClick={onLogout}
              className="text-gray-600 hover:text-gray-900"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search and Filter */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="Tìm kiếm đơn hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <select
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Tất cả</option>
                <option value="Chờ xử lý">Chờ xử lý</option>
                <option value="Đang giao">Đang giao</option>
                <option value="Hoàn thành">Hoàn thành</option>
                <option value="Đã hủy">Đã hủy</option>
              </select>
            </div>
          </div>
          <button
            onClick={fetchOrders}
            className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
          >
            Làm mới
          </button>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-orange-500"></div>
            <p className="mt-2 text-gray-500">Đang tải đơn hàng...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <p className="text-red-700">{error}</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-10">
            <ShoppingBag className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Không có đơn hàng</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' 
                ? 'Không tìm thấy đơn hàng phù hợp với bộ lọc của bạn.' 
                : 'Bạn chưa có đơn hàng nào.'}
            </p>
            <div className="mt-6">
              <Link
                to="/products"
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                <ShoppingBag className="-ml-1 mr-2 h-5 w-5" />
                Mua sắm ngay
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <li key={order.ma_hd}>
                  <Link 
                    to={`/orders/${order.ma_hd}`} 
                    className="block hover:bg-gray-50"
                  >
                    <div className="px-4 py-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Receipt className="flex-shrink-0 h-5 w-5 text-gray-400" />
                          <p className="ml-2 text-sm font-medium text-orange-600">{order.ma_hd}</p>
                        </div>
                        <div className="ml-2 flex-shrink-0 flex">
                          <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.trang_thai)}`}>
                            {order.trang_thai}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 sm:flex sm:justify-between">
                        <div className="sm:flex">
                          <p className="flex items-center text-sm text-gray-500">
                            <ShoppingBag className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                            {order.loai_hd}
                          </p>
                          <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                            <Calendar className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                            {formatDate(order.ngay_lap)}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                          <p className="font-medium text-gray-900">{formatCurrency(order.tong_tien)}</p>
                          <ChevronRight className="flex-shrink-0 ml-1 h-5 w-5 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      {/* Footer Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-3">
        <div className="max-w-md mx-auto px-4 flex justify-around">
          <Link to="/profile" className="flex flex-col items-center text-gray-500 hover:text-orange-500">
            <User className="h-6 w-6" />
            <span className="text-xs mt-1">Hồ sơ</span>
          </Link>
          <Link to="/packages" className="flex flex-col items-center text-gray-500 hover:text-orange-500">
            <Package className="h-6 w-6" />
            <span className="text-xs mt-1">Gói tập</span>
          </Link>
          <Link to="/products" className="flex flex-col items-center text-gray-500 hover:text-orange-500">
            <ShoppingBag className="h-6 w-6" />
            <span className="text-xs mt-1">Sản phẩm</span>
          </Link>
          <Link to="/orders" className="flex flex-col items-center text-orange-500">
            <Receipt className="h-6 w-6" />
            <span className="text-xs mt-1">Đơn hàng</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MyOrders;