import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  CreditCard, Banknote, Building2, Check, ArrowLeft,
  Copy, CheckCircle, Clock, AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { showSuccess, showError, showLoading, closeLoading, showConfirm } from '../../utils/toast';

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [paymentMethod, setPaymentMethod] = useState('cash'); // cash, bank_transfer
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    // Lấy dữ liệu từ state (từ trang trước)
    if (location.state?.orderData) {
      setOrderData(location.state.orderData);
    } else {
      showError('Không tìm thấy thông tin đơn hàng');
      navigate(-1);
    }
  }, [location, navigate]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showSuccess('Đã sao chép!');
  };

  const handleConfirmPayment = async () => {
    const result = await showConfirm(
      'Xác nhận thanh toán',
      paymentMethod === 'cash' 
        ? 'Bạn sẽ thanh toán bằng tiền mặt tại quầy. Xác nhận đơn hàng?'
        : 'Bạn đã chuyển khoản thành công? Đơn hàng sẽ được xử lý sau khi xác nhận.',
      'Xác nhận',
      'Hủy'
    );

    if (!result.isConfirmed) return;

    setLoading(true);
    showLoading('Đang xử lý đơn hàng...');

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      let response;

      // Kiểm tra loại đơn hàng (gói tập hoặc sản phẩm)
      if (orderData.type === 'package') {
        // Đăng ký gói tập
        response = await axios.post(
          'http://localhost:5000/api/dangkigoi',
          {
            ...orderData.data,
            phuong_thuc_thanh_toan: paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản',
            trang_thai_thanh_toan: paymentMethod === 'cash' ? 'Chưa thanh toán' : 'Chờ xác nhận'
          },
          config
        );
      } else {
        // Đặt hàng sản phẩm
        console.log('Creating order with data:', orderData.data);
        response = await axios.post(
          'http://localhost:5000/api/hoadon/cart',
          orderData.data,
          config
        );
        console.log('Order created:', response.data);
      }

      closeLoading();

      if (response.data.success) {
        await showSuccess(
          paymentMethod === 'cash'
            ? '✅ Đặt hàng thành công! Vui lòng thanh toán tại quầy.'
            : '✅ Đơn hàng đã được ghi nhận! Chúng tôi sẽ xác nhận sau khi nhận được chuyển khoản.'
        );

        // Clear cart nếu là đơn hàng sản phẩm
        if (orderData.type === 'product') {
          localStorage.removeItem('cart');
        }

        // Chuyển đến trang đơn hàng
        navigate(orderData.type === 'package' ? '/my-packages' : '/my-orders');
      }
    } catch (error) {
      closeLoading();
      console.error('Error processing payment:', error);
      showError(error.response?.data?.message || 'Có lỗi xảy ra khi xử lý đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const bankInfo = {
    bankName: 'Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)',
    accountNumber: '1234567890',
    accountName: 'CONG TY TNHH GYM FITNESS',
    branch: 'Chi nhánh TP.HCM',
    transferContent: `GYMPRO ${orderData.type === 'package' ? 'GOI' : 'HD'} ${user.ma_hv || user.username}`
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Quay lại</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Thanh toán</h1>
          <p className="text-gray-600 mt-2">Chọn phương thức thanh toán phù hợp</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Methods */}
          <div className="lg:col-span-2 space-y-4">
            {/* Cash Payment */}
            <div
              onClick={() => setPaymentMethod('cash')}
              className={`bg-white rounded-xl shadow-lg p-6 cursor-pointer transition-all border-2 ${
                paymentMethod === 'cash'
                  ? 'border-orange-500 ring-2 ring-orange-200'
                  : 'border-gray-200 hover:border-orange-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${
                    paymentMethod === 'cash' ? 'bg-orange-100' : 'bg-gray-100'
                  }`}>
                    <Banknote className={`w-6 h-6 ${
                      paymentMethod === 'cash' ? 'text-orange-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      Tiền mặt
                    </h3>
                    <p className="text-sm text-gray-600">
                      Thanh toán trực tiếp tại quầy lễ tân
                    </p>
                    <div className="mt-3 flex items-center space-x-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-gray-700">Nhanh chóng, tiện lợi</span>
                    </div>
                  </div>
                </div>
                {paymentMethod === 'cash' && (
                  <Check className="w-6 h-6 text-orange-600" />
                )}
              </div>
            </div>

            {/* Bank Transfer */}
            <div
              onClick={() => setPaymentMethod('bank_transfer')}
              className={`bg-white rounded-xl shadow-lg p-6 cursor-pointer transition-all border-2 ${
                paymentMethod === 'bank_transfer'
                  ? 'border-blue-500 ring-2 ring-blue-200'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${
                    paymentMethod === 'bank_transfer' ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <Building2 className={`w-6 h-6 ${
                      paymentMethod === 'bank_transfer' ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      Chuyển khoản ngân hàng
                    </h3>
                    <p className="text-sm text-gray-600">
                      Chuyển khoản qua Internet Banking hoặc ứng dụng ngân hàng
                    </p>
                    <div className="mt-3 flex items-center space-x-2 text-sm">
                      <Clock className="w-4 h-4 text-blue-600" />
                      <span className="text-gray-700">Xác nhận trong 5-10 phút</span>
                    </div>
                  </div>
                </div>
                {paymentMethod === 'bank_transfer' && (
                  <Check className="w-6 h-6 text-blue-600" />
                )}
              </div>

              {/* Bank Details */}
              {paymentMethod === 'bank_transfer' && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                  <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Ngân hàng</p>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-800">{bankInfo.bankName}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Số tài khoản</p>
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-lg text-blue-600">{bankInfo.accountNumber}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(bankInfo.accountNumber);
                          }}
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          <Copy className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Chủ tài khoản</p>
                      <p className="font-semibold text-gray-800">{bankInfo.accountName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Chi nhánh</p>
                      <p className="font-medium text-gray-700">{bankInfo.branch}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Nội dung chuyển khoản</p>
                      <div className="flex items-center justify-between bg-white rounded-lg p-2">
                        <p className="font-bold text-orange-600">{bankInfo.transferContent}</p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(bankInfo.transferContent);
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-semibold mb-1">Lưu ý quan trọng:</p>
                        <ul className="list-disc list-inside space-y-1 text-xs">
                          <li>Vui lòng chuyển khoản ĐÚNG nội dung để được xác nhận nhanh</li>
                          <li>Đơn hàng sẽ được xử lý sau khi nhận được tiền</li>
                          <li>Liên hệ hotline nếu cần hỗ trợ</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Thông tin đơn hàng
              </h3>

              <div className="space-y-3 mb-4">
                {orderData.type === 'package' ? (
                  <>
                    <div>
                      <p className="text-sm text-gray-600">Gói tập</p>
                      <p className="font-semibold text-gray-800">{orderData.packageName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Thời hạn</p>
                      <p className="font-medium text-gray-800">{orderData.duration} ngày</p>
                    </div>
                  </>
                ) : (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Sản phẩm</p>
                    {orderData.items?.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{item.ten_sp} x{item.so_luong}</span>
                        <span className="font-medium">{formatPrice(item.gia * item.so_luong)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tạm tính</span>
                  <span className="font-medium">{formatPrice(orderData.subtotal || orderData.total)}</span>
                </div>
                {orderData.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Giảm giá</span>
                    <span className="font-medium text-green-600">-{formatPrice(orderData.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                  <span>Tổng cộng</span>
                  <span className="text-orange-600">{formatPrice(orderData.total)}</span>
                </div>
              </div>

              <button
                onClick={handleConfirmPayment}
                disabled={loading}
                className="w-full mt-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>Xác nhận thanh toán</span>
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Bằng việc xác nhận, bạn đồng ý với điều khoản sử dụng của chúng tôi
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
