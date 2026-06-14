// src/pages/ekyc/EkycFace.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle, RotateCcw, AlertCircle, User } from 'lucide-react';
import Swal from 'sweetalert2';
import SelfieCameraCapture from '../../components/ekyc/SelfieCameraCapture';

const EkycFace = () => {
  const navigate = useNavigate();
  const [selfieImage, setSelfieImage] = useState(null);
  const [selfiePreview, setSelfiePreview] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCapture = (file, dataUrl) => {
    setSelfieImage(file);
    setSelfiePreview(dataUrl);
    setShowCamera(false);
  };

  const handleRetake = () => {
    setSelfieImage(null);
    setSelfiePreview(null);
  };

  const handleSubmit = async () => {
    if (!selfieImage) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa có ảnh',
        text: 'Vui lòng chụp ảnh selfie trước.'
      });
      return;
    }

    setLoading(true);

    try {
      // Lưu selfie vào localStorage
      const ekycData = JSON.parse(localStorage.getItem('ekyc_ocr_data') || '{}');
      ekycData.selfieImage = selfiePreview;
      localStorage.setItem('ekyc_ocr_data', JSON.stringify(ekycData));

      // Gọi API xác thực (mock trong demo)
      // Trong thực tế sẽ gọi FPT face-liveness API
      
      Swal.fire({
        icon: 'success',
        title: 'Xác thực thành công',
        text: 'Đang chuyển đến trang kết quả...',
        timer: 1500,
        showConfirmButton: false
      }).then(() => {
        navigate('/ekyc/result');
      });
    } catch (error) {
      console.error('Lỗi xác thực:', error);
      Swal.fire({
        icon: 'error',
        title: 'Lỗi',
        text: 'Không thể xác thực khuôn mặt. Vui lòng thử lại.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/ekyc/ocr');
  };

  return (
    <>
      <div className="text-center">
        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Chụp ảnh Selfie
        </h2>
        <p className="text-gray-600 mb-6">
          Nhìn thẳng vào camera và chụp ảnh khuôn mặt của bạn
        </p>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left max-w-md mx-auto">
          <p className="text-blue-700 font-semibold mb-2 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            Hướng dẫn:
          </p>
          <ul className="text-sm text-blue-600 space-y-1">
            <li>• Nhìn thẳng vào camera</li>
            <li>• Đảm bảo khuôn mặt rõ ràng, đủ ánh sáng</li>
            <li>• Không đeo kính, mũ, hoặc các vật che mặt</li>
            <li>• Giữ khuôn mặt trong khung hình</li>
          </ul>
        </div>

        {/* Selfie Preview */}
        {selfiePreview && (
          <div className="mb-6">
            <div className="relative inline-block">
              <img 
                src={selfiePreview} 
                alt="Selfie" 
                className="w-64 h-80 object-cover mx-auto rounded-lg shadow-lg border-2 border-green-500"
              />
              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
            <button
              onClick={handleRetake}
              className="mt-4 text-orange-500 hover:text-orange-600 font-medium flex items-center justify-center mx-auto"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Chụp lại
            </button>
          </div>
        )}

        {/* Camera / Capture Area */}
        {!selfiePreview && (
          <div className="mb-6">
            {/* Face Outline */}
            <div className="relative w-72 h-96 mx-auto bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center">
              <User className="w-24 h-24 text-gray-300 mb-4" />
              <p className="text-gray-500 text-center px-4">
                Đặt khuôn mặt vào khung
              </p>
              
              {/* Corner guides */}
              <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-orange-500 rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-orange-500 rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-orange-500 rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-orange-500 rounded-br-lg" />
            </div>
            
            <button
              onClick={() => setShowCamera(true)}
              className="mt-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-8 rounded-lg transition flex items-center justify-center mx-auto"
            >
              <Camera className="w-5 h-5 mr-2" />
              Mở camera
            </button>
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
          <button
            onClick={handleBack}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition"
          >
            Quay lại
          </button>
          
          <button
            onClick={handleSubmit}
            disabled={!selfieImage || loading}
            className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-8 rounded-lg transition disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                Đang xác thực...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                Xác thực
              </>
            )}
          </button>
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && (
        <SelfieCameraCapture
          onCapture={handleCapture}
          onCancel={() => setShowCamera(false)}
        />
      )}
    </>
  );
};

export default EkycFace;
