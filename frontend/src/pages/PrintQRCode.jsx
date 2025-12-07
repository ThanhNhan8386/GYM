import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode.react';
import axios from 'axios';
import { Printer, Download, ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const PrintQRCode = () => {
  const { ma_dang_ky } = useParams();
  const navigate = useNavigate();
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQRCode();
  }, [ma_dang_ky]);

  const fetchQRCode = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${API_URL}/qrcode/${ma_dang_ky}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setQrData(response.data.data);
    } catch (error) {
      console.error('Error fetching QR code:', error);
      alert('Không thể tải QR code');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const canvas = document.getElementById('qr-code-canvas');
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `QR_${qrData.ma_dang_ky}_${qrData.ten_hv}.png`;
    link.href = url;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải QR code...</p>
        </div>
      </div>
    );
  }

  if (!qrData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 text-xl">Không tìm thấy QR code</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toolbar - Ẩn khi in */}
      <div className="print:hidden bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Quay lại
          </button>
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Tải xuống
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <Printer className="w-4 h-4 mr-2" />
              In QR Code
            </button>
          </div>
        </div>
      </div>

      {/* QR Code Card - Tối ưu cho in */}
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-lg p-8 print:shadow-none">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              PHÒNG TẬP GYM
            </h1>
            <p className="text-gray-600">Thẻ thành viên điện tử</p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-6">
            <div className="bg-white p-6 rounded-lg border-4 border-blue-600">
              <QRCode
                id="qr-code-canvas"
                value={qrData.qr_code || JSON.stringify({
                  type: 'gym_checkin',
                  ma_dang_ky: qrData.ma_dang_ky,
                  ma_hv: qrData.ma_hv,
                })}
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>
          </div>

          {/* Thông tin học viên */}
          <div className="border-t-2 border-gray-200 pt-6">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Họ và tên</p>
                <p className="text-lg font-semibold text-gray-800">{qrData.ten_hv}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mã học viên</p>
                <p className="text-lg font-semibold text-gray-800">{qrData.ma_hv}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Gói tập</p>
                <p className="text-lg font-semibold text-gray-800">{qrData.ten_goi}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Mã đăng ký</p>
                <p className="text-lg font-semibold text-gray-800">{qrData.ma_dang_ky}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Ngày bắt đầu</p>
                <p className="text-lg font-semibold text-gray-800">
                  {new Date(qrData.ngay_bat_dau).toLocaleDateString('vi-VN')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Ngày kết thúc</p>
                <p className="text-lg font-semibold text-gray-800">
                  {new Date(qrData.ngay_ket_thuc).toLocaleDateString('vi-VN')}
                </p>
              </div>
            </div>

            {/* Trạng thái */}
            <div className="mt-4 text-center">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                qrData.is_valid 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {qrData.trang_thai}
                {qrData.is_valid && qrData.days_remaining !== undefined && (
                  <span className="ml-2">
                    (Còn {qrData.days_remaining} ngày)
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Hướng dẫn sử dụng */}
          <div className="mt-6 bg-blue-50 rounded-lg p-4 print:bg-gray-50">
            <h3 className="font-semibold text-gray-800 mb-2">Hướng dẫn sử dụng:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Xuất trình QR code này khi đến phòng tập</li>
              <li>• Quét QR code tại máy điểm danh để check-in</li>
              <li>• Quét lần 2 trong ngày để check-out</li>
              <li>• Liên hệ lễ tân nếu QR code không hoạt động</li>
            </ul>
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-xs text-gray-500 print:mt-8">
            <p>Vui lòng giữ thẻ này cẩn thận và không chia sẻ cho người khác</p>
            <p className="mt-1">Hotline: 0123-456-789 | Email: support@gym.vn</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintQRCode;
