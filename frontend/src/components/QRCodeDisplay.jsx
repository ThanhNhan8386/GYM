import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, X, Calendar, AlertCircle, CheckCircle } from 'lucide-react';

const QRCodeDisplay = ({ qrData, packageInfo, onClose }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (qrData && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      }, (error) => {
        if (error) console.error('Error generating QR code:', error);
      });
    }
  }, [qrData]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `qrcode_${packageInfo?.ma_dang_ky || 'gym'}.png`;
      link.href = url;
      link.click();
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'width=600,height=700');
    const qrDataUrl = canvasRef.current?.toDataURL('image/png');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Mã QR - ${packageInfo?.ten_hv || 'Học viên'}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              background: #f5f5f5;
            }
            .card {
              background: white;
              border: 3px solid #2563eb;
              padding: 30px;
              text-align: center;
              border-radius: 15px;
              box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              max-width: 400px;
            }
            .header {
              color: #2563eb;
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .member-name {
              font-size: 20px;
              font-weight: bold;
              margin: 10px 0;
            }
            .package-name {
              color: #059669;
              font-size: 16px;
              margin: 5px 0;
            }
            .info {
              margin: 15px 0;
              font-size: 14px;
              color: #666;
            }
            .qr-container {
              margin: 20px 0;
              padding: 15px;
              background: #f9fafb;
              border-radius: 10px;
            }
            .qr-image {
              max-width: 100%;
              height: auto;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              color: #999;
              border-top: 1px solid #e5e7eb;
              padding-top: 15px;
            }
            .status {
              display: inline-block;
              padding: 5px 15px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
              margin: 10px 0;
            }
            .status.active {
              background: #d1fae5;
              color: #065f46;
            }
            .status.expired {
              background: #fee2e2;
              color: #991b1b;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">🏋️ GYM FITNESS CENTER</div>
            <div class="member-name">${packageInfo?.ten_hv || ''}</div>
            <div class="package-name">${packageInfo?.ten_goi || ''}</div>
            
            ${packageInfo?.is_valid ? 
              `<div class="status active">✓ Đang hoạt động</div>` : 
              `<div class="status expired">✗ Đã hết hạn</div>`
            }
            
            <div class="info">
              <div><strong>Mã đăng ký:</strong> ${packageInfo?.ma_dang_ky || ''}</div>
              <div><strong>Từ ngày:</strong> ${new Date(packageInfo?.ngay_bat_dau).toLocaleDateString('vi-VN')}</div>
              <div><strong>Đến ngày:</strong> ${new Date(packageInfo?.ngay_ket_thuc).toLocaleDateString('vi-VN')}</div>
              ${packageInfo?.days_remaining >= 0 ? 
                `<div style="color: #059669;"><strong>Còn lại:</strong> ${packageInfo.days_remaining} ngày</div>` :
                `<div style="color: #dc2626;"><strong>Quá hạn:</strong> ${Math.abs(packageInfo.days_remaining)} ngày</div>`
              }
            </div>
            
            <div class="qr-container">
              <img src="${qrDataUrl}" alt="QR Code" class="qr-image" />
            </div>
            
            <div class="footer">
              <p><strong>Hướng dẫn sử dụng:</strong></p>
              <p>Xuất trình mã QR này tại quầy lễ tân để check-in/check-out</p>
              <p style="margin-top: 10px;">In lúc: ${new Date().toLocaleString('vi-VN')}</p>
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const isExpired = packageInfo?.ngay_ket_thuc && new Date(packageInfo.ngay_ket_thuc) < new Date();
  const daysRemaining = packageInfo?.days_remaining;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">Mã QR ra vào</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Member Info */}
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-800">{packageInfo?.ten_hv}</h3>
            <p className="text-blue-600 font-medium">{packageInfo?.ten_goi}</p>
          </div>

          {/* Status Badge */}
          <div className="flex justify-center">
            {isExpired ? (
              <div className="flex items-center space-x-2 px-4 py-2 bg-red-100 text-red-800 rounded-full">
                <AlertCircle className="w-4 h-4" />
                <span className="font-semibold">Đã hết hạn</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 rounded-full">
                <CheckCircle className="w-4 h-4" />
                <span className="font-semibold">Đang hoạt động</span>
              </div>
            )}
          </div>

          {/* Package Details */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Mã đăng ký:</span>
              <span className="font-semibold">{packageInfo?.ma_dang_ky}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Từ ngày:</span>
              <span className="font-semibold">
                {packageInfo?.ngay_bat_dau && new Date(packageInfo.ngay_bat_dau).toLocaleDateString('vi-VN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Đến ngày:</span>
              <span className="font-semibold">
                {packageInfo?.ngay_ket_thuc && new Date(packageInfo.ngay_ket_thuc).toLocaleDateString('vi-VN')}
              </span>
            </div>
            {daysRemaining !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-600">
                  {daysRemaining >= 0 ? 'Còn lại:' : 'Quá hạn:'}
                </span>
                <span className={`font-semibold ${daysRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {Math.abs(daysRemaining)} ngày
                </span>
              </div>
            )}
          </div>

          {/* QR Code */}
          <div className="flex justify-center bg-gray-50 rounded-lg p-6">
            <canvas ref={canvasRef} className="border-4 border-blue-500 rounded-lg"></canvas>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-700 text-center">
              <strong>Hướng dẫn:</strong> Xuất trình mã QR này tại quầy lễ tân để check-in/check-out
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Printer className="w-5 h-5" />
              <span>In mã QR</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <Download className="w-5 h-5" />
              <span>Tải xuống</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
