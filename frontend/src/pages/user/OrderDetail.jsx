import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { 
  Dumbbell, LogOut, User, Package, Receipt, ArrowLeft, 
  ShoppingBag, Calendar, Clock, MapPin, Phone, Mail,
  Truck, CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { showError, showLoading, closeLoading } from '../../utils/toast';

const OrderDetail = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    fetchOrderDetails();
  }, [orderId, user, navigate]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      
      console.log('Fetching order details for:', orderId);
      
      const response = await axios.get(
        `http://localhost:5000/api/hoadon/${orderId}`,
        config
      );
      
      console.log('Order details response:', response.data);
      
      if (response.data.success) {
        setOrder(response.data.data);
      } else {
        const errorMsg = 'Không thể tải thông tin đơn hàng';
        setError(errorMsg);
        showError(errorMsg);
      }
    } catch (err) {
      console.error('Error fetching order details:', err);
      const errorMsg = err.response?.data?.message || 'Đã xảy ra lỗi khi tải thông tin đơn hàng';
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Chờ xử lý':
        return <AlertCircle className="h-6 w-6 text-yellow-500" />;
      case 'Đang giao':
        return <Truck className="h-6 w-6 text-blue-500" />;
      case 'Hoàn thành':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'Đã hủy':
        return <XCircle className="h-6 w-6 text-red-500" />;
      default:
        return <AlertCircle className="h-6 w-6 text-gray-500" />;
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <Link to="/orders" className="text-gray-500 hover:text-gray-700">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Chi Tiết Đơn Hàng</h1>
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
        {loading ? (
          <div className="text-center py-10">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-gray-300 border-t-orange-500"></div>
            <p className="mt-2 text-gray-500">Đang tải thông tin đơn hàng...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <p className="text-red-700">{error}</p>
            <button 
              onClick={() => navigate('/orders')}
              className="mt-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Quay lại
            </button>
          </div>
        ) : !order ? (
          <div className="text-center py-10">
            <Receipt className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Không tìm thấy đơn hàng</h3>
            <p className="mt-1 text-sm text-gray-500">
              Đơn hàng này không tồn tại hoặc bạn không có quyền xem.
            </p>
            <div className="mt-6">
              <button
                onClick={() => navigate('/orders')}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
              >
                Quay lại danh sách đơn hàng
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            {/* Order Header */}
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                    <Receipt className="mr-2 h-5 w-5 text-gray-500" />
                    Đơn hàng #{order.ma_hd}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500 flex items-center">
                    <Calendar className="mr-1 h-4 w-4" />
                    Ngày đặt: {formatDate(order.ngay_lap)}
                  </p>
                </div>
                <div className="flex flex-col items-end">
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.trang_thai)}`}>
                    {order.trang_thai}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{order.loai_hd}</p>
                </div>
              </div>
            </div>

            {/* Order Status */}
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center">
                {getStatusIcon(order.trang_thai)}
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-gray-900">Trạng thái đơn hàng</h4>
                  <p className="text-sm text-gray-500">
                    {order.trang_thai === 'Chờ xử lý' && 'Đơn hàng của bạn đang chờ xử lý'}
                    {order.trang_thai === 'Đang giao' && 'Đơn hàng của bạn đang được giao'}
                    {order.trang_thai === 'Hoàn thành' && 'Đơn hàng của bạn đã hoàn thành'}
                    {order.trang_thai === 'Đã hủy' && 'Đơn hàng của bạn đã bị hủy'}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-4">Sản phẩm</h4>
              <ul className="divide-y divide-gray-200">
                {order.chi_tiet && order.chi_tiet.map((item) => (
                  <li key={item.ma_ct} className="py-4 flex">
                    <div className="flex-shrink-0 w-16 h-16 border border-gray-200 rounded-md overflow-hidden">
                      {item.hinh_anh ? (
                        <img
                          src={item.hinh_anh}
                          alt={item.ten_sp}
                          className="w-full h-full object-center object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <ShoppingBag className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="ml-4 flex-1 flex flex-col">
                      <div>
                        <div className="flex justify-between text-sm font-medium text-gray-900">
                          <h5>{item.ten_sp}</h5>
                          <p>{formatCurrency(item.thanh_tien)}</p>
                        </div>
                        <p className="mt-1 text-sm text-gray-500">
                          {formatCurrency(item.don_gia)} x {item.so_luong}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Order Summary */}
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-4">Tổng cộng</h4>
              <div className="flex justify-between py-2">
                <p className="text-sm text-gray-500">Tổng tiền sản phẩm</p>
                <p className="text-sm font-medium text-gray-900">{formatCurrency(order.tong_tien)}</p>
              </div>
              <div className="flex justify-between py-2">
                <p className="text-sm text-gray-500">Phí vận chuyển</p>
                <p className="text-sm font-medium text-gray-900">Miễn phí</p>
              </div>
              <div className="flex justify-between py-2 border-t border-gray-200">
                <p className="text-base font-medium text-gray-900">Tổng thanh toán</p>
                <p className="text-base font-medium text-orange-600">{formatCurrency(order.tong_tien)}</p>
              </div>
            </div>

            {/* Customer Information */}
            <div className="px-4 py-5 sm:px-6">
              <h4 className="text-sm font-medium text-gray-900 mb-4">Thông tin khách hàng</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start">
                  <User className="flex-shrink-0 h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Họ tên</p>
                    <p className="text-sm text-gray-500">{order.ten_hv}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Phone className="flex-shrink-0 h-5 w-5 text-gray-400 mt-0.5" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Số điện thoại</p>
                    <p className="text-sm text-gray-500">{order.sdt || 'Không có'}</p>
                  </div>
                </div>
                {order.ghi_chu && (
                  <div className="flex items-start sm:col-span-2">
                    <AlertCircle className="flex-shrink-0 h-5 w-5 text-gray-400 mt-0.5" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">Ghi chú</p>
                      <p className="text-sm text-gray-500">{order.ghi_chu}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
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

export default OrderDetail;