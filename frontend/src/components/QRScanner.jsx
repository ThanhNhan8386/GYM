import React, { useState, useRef, useEffect } from 'react';
import { Scan, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { showSuccess, showError, showWarning } from '../utils/toast';

const API_URL = 'http://localhost:5000/api';

const QRScanner = ({ onScanSuccess }) => {
  const [qrCode, setQrCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleQRScan = async (e) => {
    e.preventDefault();
    if (!qrCode.trim()) {
      showWarning('Vui lòng nhập mã QR');
      return;
    }

    // ✅ VALIDATION 1: Kiểm tra độ dài tổng thể
    if (qrCode.length > 500) {
      showError('Mã QR quá dài. Vui lòng kiểm tra lại.');
      return;
    }

    // ✅ VALIDATION 2: Validate và chuẩn hóa QR code
    let processedQrCode = qrCode.trim();
    
    try {
      // Nếu là JSON, validate cấu trúc
      if (processedQrCode.startsWith('{')) {
        const parsed = JSON.parse(processedQrCode);
        
        // Kiểm tra có ma_dang_ky không
        if (!parsed.ma_dang_ky) {
          showError('Mã QR không hợp lệ: thiếu mã đăng ký');
          return;
        }

        // ✅ VALIDATION 3: Kiểm tra độ dài ma_dang_ky (CHỈ kiểm tra field ma_dang_ky)
        const maDangKy = String(parsed.ma_dang_ky).trim();
        if (maDangKy.length > 10) {
          showError(`Mã đăng ký "${maDangKy}" quá dài (tối đa 10 ký tự)`);
          return;
        }

        // Chuẩn hóa: gửi toàn bộ JSON (backend sẽ parse)
        processedQrCode = qrCode.trim();
      } else {
        // Plain text: kiểm tra độ dài (CHỈ khi không phải JSON)
        if (processedQrCode.length > 10) {
          showError(`Mã đăng ký "${processedQrCode}" quá dài (tối đa 10 ký tự)`);
          return;
        }
      }
    } catch (parseError) {
      // Không phải JSON hợp lệ
      console.warn('QR code không phải JSON hợp lệ:', parseError.message);
      
      // Nếu là plain text, kiểm tra độ dài
      if (processedQrCode.length > 10) {
        showError(`Mã đăng ký "${processedQrCode.substring(0, 20)}..." quá dài (tối đa 10 ký tự)`);
        return;
      }
    }

    setScanning(true);
    try {
      const token = localStorage.getItem('token');
      
      console.log('📱 Scanning QR code:', {
        original: qrCode,
        processed: processedQrCode,
        length: processedQrCode.length,
      });
      console.log('Sending to:', `${API_URL}/qrcode/validate`);
      
      const response = await axios.post(
        `${API_URL}/qrcode/validate`,
        { qr_code: processedQrCode }, // ✅ Gửi QR đã được validate
        { 
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000, // 10s timeout
        }
      );

      console.log('✅ Scan response:', response.data);

      setLastScan(response.data);
      setQrCode('');
      
      if (response.data.success) {
        if (response.data.action === 'checkin') {
          showSuccess(`✅ ${response.data.message}`);
        } else if (response.data.action === 'checkout') {
          showSuccess(`✅ ${response.data.message}`);
        }
        
        if (onScanSuccess) {
          onScanSuccess(response.data);
        }
      } else {
        showError(response.data.message);
      }
    } catch (error) {
      console.error('❌ QR Scan error:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        code: error.code,
      });
      
      const errorData = error.response?.data;
      let errorMsg = 'Lỗi kết nối server';

      // Xử lý lỗi cụ thể
      if (error.response?.status === 400) {
        errorMsg = errorData?.message || 'Mã QR không hợp lệ';
      } else if (error.response?.status === 401) {
        errorMsg = 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.';
      } else if (error.code === 'ECONNABORTED') {
        errorMsg = 'Timeout: Server phản hồi quá lâu';
      } else if (error.code === 'ERR_NETWORK') {
        errorMsg = 'Không thể kết nối server. Vui lòng kiểm tra kết nối.';
      }
      
      setLastScan({
        success: false,
        message: errorMsg,
        data: errorData?.data,
      });
      
      showError(errorMsg);
    } finally {
      setScanning(false);
      setTimeout(() => {
        setLastScan(null);
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 5000);
    }
  };

  const formatDuration = (minutes) => {
    if (!minutes || minutes < 0) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h ${mins}ph` : `${mins}ph`;
  };

  const getStatusIcon = () => {
    if (!lastScan) return null;
    
    if (lastScan.success) {
      return <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />;
    }
    
    // Check if it's an expired package
    if (lastScan.message?.includes('quá hạn') || lastScan.message?.includes('hết hạn')) {
      return <AlertTriangle className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />;
    }
    
    return <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />;
  };

  const getStatusColor = () => {
    if (!lastScan) return '';
    
    if (lastScan.success) {
      return 'bg-green-50 border-green-500';
    }
    
    if (lastScan.message?.includes('quá hạn') || lastScan.message?.includes('hết hạn')) {
      return 'bg-orange-50 border-orange-500';
    }
    
    return 'bg-red-50 border-red-500';
  };

  const getMessageColor = () => {
    if (!lastScan) return '';
    
    if (lastScan.success) {
      return 'text-green-800';
    }
    
    if (lastScan.message?.includes('quá hạn') || lastScan.message?.includes('hết hạn')) {
      return 'text-orange-800';
    }
    
    return 'text-red-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center mb-6">
        <Scan className="w-20 h-20 mx-auto text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quét mã QR</h2>
        <p className="text-gray-600">Quét mã QR học viên để check-in/check-out</p>
      </div>

      <form onSubmit={handleQRScan} className="space-y-4">
        <div>
          <input
            ref={inputRef}
            type="text"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value)}
            placeholder="Quét mã QR hoặc nhập thủ công..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-center"
            disabled={scanning}
            autoComplete="off"
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1 text-center">
            Tối đa 500 ký tự • Mã đăng ký tối đa 10 ký tự
          </p>
        </div>

        <button
          type="submit"
          disabled={scanning || !qrCode.trim()}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold text-lg transition-colors"
        >
          {scanning ? 'Đang xử lý...' : 'Xác nhận'}
        </button>
      </form>

      {lastScan && (
        <div className={`mt-6 p-4 rounded-lg border-2 ${getStatusColor()}`}>
          <div className="flex items-start space-x-3">
            {getStatusIcon()}
            <div className="flex-1">
              <p className={`font-semibold ${getMessageColor()}`}>
                {lastScan.message}
              </p>
              {lastScan.data && (
                <div className="mt-2 text-sm text-gray-700 space-y-1">
                  {lastScan.data.ten_hv && (
                    <p><strong>Học viên:</strong> {lastScan.data.ten_hv}</p>
                  )}
                  {lastScan.data.ten_goi && (
                    <p><strong>Gói tập:</strong> {lastScan.data.ten_goi}</p>
                  )}
                  {lastScan.data.ngay_het_han && (
                    <p>
                      <strong>Hạn sử dụng:</strong>{' '}
                      {new Date(lastScan.data.ngay_het_han).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                  {lastScan.data.days_remaining !== undefined && (
                    <p className={lastScan.data.days_remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
                      <strong>
                        {lastScan.data.days_remaining >= 0 ? 'Còn lại:' : 'Quá hạn:'}
                      </strong>{' '}
                      {Math.abs(lastScan.data.days_remaining)} ngày
                    </p>
                  )}
                  {lastScan.data.phut_tap && (
                    <p><strong>Thời gian tập:</strong> {formatDuration(lastScan.data.phut_tap)}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 bg-blue-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-2">Hướng dẫn:</h3>
        <ul className="space-y-1 text-xs text-gray-600">
          <li>• Quét mã QR trên thẻ học viên</li>
          <li>• Lần quét đầu tiên trong ngày: Check-in</li>
          <li>• Lần quét thứ hai trong ngày: Check-out</li>
          <li>• Hệ thống tự động kiểm tra hạn gói tập</li>
          <li>• Nếu gói đã hết hạn, hệ thống sẽ cảnh báo</li>
        </ul>
      </div>
    </div>
  );
};

export default QRScanner;
