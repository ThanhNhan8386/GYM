import React, { useState, useRef, useEffect } from 'react';
import { QrCode, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const BarcodeScanner = ({ onScanSuccess }) => {
  const [barcode, setBarcode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState(null);
  const barcodeInputRef = useRef(null);

  useEffect(() => {
    if (barcodeInputRef.current) {
      barcodeInputRef.current.focus();
    }
  }, []);

  const handleBarcodeScan = async (e) => {
    e.preventDefault();
    if (!barcode.trim()) return;

    setScanning(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/diemdanh/checkin`,
        { ma_barcode: barcode },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLastScan(response.data);
      setBarcode('');
      
      if (response.data.success && onScanSuccess) {
        onScanSuccess(response.data);
      }
    } catch (error) {
      setLastScan({
        success: false,
        message: error.response?.data?.message || 'Lỗi kết nối server',
      });
    } finally {
      setScanning(false);
      setTimeout(() => {
        setLastScan(null);
        if (barcodeInputRef.current) {
          barcodeInputRef.current.focus();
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

  return (
    <div className="bg-white rounded-lg shadow-lg p-8">
      <div className="text-center mb-6">
        <QrCode className="w-20 h-20 mx-auto text-blue-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quét mã barcode</h2>
        <p className="text-gray-600">Quét thẻ học viên để check-in/check-out</p>
      </div>

      <form onSubmit={handleBarcodeScan} className="space-y-4">
        <div>
          <input
            ref={barcodeInputRef}
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Nhập hoặc quét mã barcode..."
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg text-center"
            disabled={scanning}
            autoComplete="off"
          />
        </div>

        <button
          type="submit"
          disabled={scanning || !barcode.trim()}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold text-lg transition-colors"
        >
          {scanning ? 'Đang xử lý...' : 'Xác nhận'}
        </button>
      </form>

      {lastScan && (
        <div
          className={`mt-6 p-4 rounded-lg border-2 ${
            lastScan.success
              ? 'bg-green-50 border-green-500'
              : 'bg-red-50 border-red-500'
          }`}
        >
          <div className="flex items-start space-x-3">
            {lastScan.success ? (
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className={`font-semibold ${
                lastScan.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {lastScan.message}
              </p>
              {lastScan.data && (
                <div className="mt-2 text-sm text-gray-700 space-y-1">
                  <p><strong>Học viên:</strong> {lastScan.data.hoten}</p>
                  {lastScan.data.tengoi && (
                    <p><strong>Gói tập:</strong> {lastScan.data.tengoi}</p>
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
          <li>• Quét thẻ học viên bằng máy quét barcode</li>
          <li>• Lần quét đầu tiên trong ngày: Check-in</li>
          <li>• Lần quét thứ hai trong ngày: Check-out</li>
          <li>• Hệ thống tự động kiểm tra gói tập</li>
        </ul>
      </div>
    </div>
  );
};

export default BarcodeScanner;
