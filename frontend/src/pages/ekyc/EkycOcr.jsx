// src/pages/ekyc/EkycOcr.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Camera, CheckCircle, RotateCcw, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import CccdCameraCapture from '../../components/ekyc/CccdCameraCapture';

const EkycOcr = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('front'); // 'front', 'back'
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ocrData, setOcrData] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa đăng nhập',
        text: 'Vui lòng đăng nhập để tiếp tục.'
      }).then(() => {
        navigate('/login');
      });
    }
  }, [navigate]);

  // Load OCR data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('ekyc_ocr_data');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setOcrData(parsed.ocrData);
    }
  }, []);

  const handleCaptureFront = (file, dataUrl) => {
    setFrontImage(file);
    setFrontPreview(dataUrl);
    setShowCamera(false);
  };

  const handleCaptureBack = (file, dataUrl) => {
    setBackImage(file);
    setBackPreview(dataUrl);
    setShowCamera(false);
  };

  const handleRetake = (side) => {
    if (side === 'front') {
      setFrontImage(null);
      setFrontPreview(null);
      setStep('front');
    } else {
      setBackImage(null);
      setBackPreview(null);
      setStep('back');
    }
  };

  const handleContinueToBack = () => {
    if (!frontImage) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa có ảnh',
        text: 'Vui lòng chụp ảnh mặt trước CCCD trước.'
      });
      return;
    }
    setStep('back');
  };

  const handleSubmit = async () => {
    if (!frontImage || !backImage) {
      Swal.fire({
        icon: 'warning',
        title: 'Chưa đủ ảnh',
        text: 'Vui lòng chụp cả mặt trước và mặt sau CCCD.'
      });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        Swal.fire({
          icon: 'error',
          title: 'Chưa đăng nhập',
          text: 'Vui lòng đăng nhập để tiếp tục.'
        });
        return;
      }

      // Initialize eKYC session first
      const initResponse = await fetch('http://localhost:5000/api/ekyc/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const initResult = await initResponse.json();

      if (!initResult.success) {
        Swal.fire({
          icon: 'error',
          title: 'Không thể khởi tạo eKYC',
          text: initResult.message || 'Đã xảy ra lỗi.'
        });
        return;
      }

      // Create FormData with images
      const formData = new FormData();
      formData.append('frontImage', frontImage, 'front.jpg');
      formData.append('backImage', backImage, 'back.jpg');

      // Call backend API for OCR
      const response = await fetch('http://localhost:5000/api/ekyc/ocr', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        // Store OCR data for next step
        const ekycData = {
          frontImage: frontPreview,
          backImage: backPreview,
          ocrData: result.normalizedFields || {},
          rawFields: result.rawFields || [],
          errorCode: result.errorCode,
        };
        
        localStorage.setItem('ekyc_ocr_data', JSON.stringify(ekycData));

        Swal.fire({
          icon: 'success',
          title: 'OCR thành công',
          text: 'Đang chuyển sang bước selfie...',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          navigate('/ekyc/face');
        });
      } else {
        // Show error from backend
        const errorMsg = result.userMessage || result.message || 'Không thể xử lý ảnh CCCD.';
        
        Swal.fire({
          icon: 'error',
          title: 'OCR thất bại',
          html: `<p>${errorMsg}</p><p class="text-sm text-gray-500 mt-2">Mã lỗi: ${result.errorCode || 'N/A'}</p>`
        });
      }
    } catch (error) {
      console.error('Lỗi OCR:', error);
      Swal.fire({
        icon: 'error',
        title: 'Lỗi kết nối',
        text: 'Không thể kết nối với máy chủ. Vui lòng thử lại.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate('/ekyc/start');
  };

  return (
    <>
      <div className="text-center">
        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {step === 'front' ? 'Chụp mặt trước CCCD' : 'Chụp mặt sau CCCD'}
        </h2>
        <p className="text-gray-600 mb-6">
          {step === 'front' 
            ? 'Đặt mặt trước CCCD vào khung và chụp ảnh'
            : 'Đặt mặt sau CCCD vào khung và chụp ảnh'}
        </p>

        {/* Progress indicator */}
        <div className="flex justify-center gap-4 mb-6">
          <div className={`flex items-center ${step === 'front' ? 'text-orange-500' : 'text-green-500'}`}>
            <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
              step === 'front' ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'
            }`}>
              1
            </span>
            <span className="font-medium">Mặt trước</span>
            {frontImage && <CheckCircle className="w-5 h-5 ml-2" />}
          </div>
          <div className={`flex items-center ${step === 'back' ? 'text-orange-500' : 'text-gray-400'}`}>
            <span className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 ${
              step === 'back' ? 'bg-orange-500 text-white' : 'bg-gray-300 text-gray-500'
            }`}>
              2
            </span>
            <span className="font-medium">Mặt sau</span>
            {backImage && <CheckCircle className="w-5 h-5 ml-2 text-green-500" />}
          </div>
        </div>

        {/* Front Image Preview */}
        {step === 'front' && frontPreview && (
          <div className="mb-6">
            <div className="relative inline-block">
              <img 
                src={frontPreview} 
                alt="Mặt trước CCCD" 
                className="max-w-xs mx-auto rounded-lg shadow-lg border-2 border-green-500"
              />
              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
            <button
              onClick={() => handleRetake('front')}
              className="mt-4 text-orange-500 hover:text-orange-600 font-medium flex items-center justify-center mx-auto"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Chụp lại
            </button>
          </div>
        )}

        {/* Back Image Preview */}
        {step === 'back' && backPreview && (
          <div className="mb-6">
            <div className="relative inline-block">
              <img 
                src={backPreview} 
                alt="Mặt sau CCCD" 
                className="max-w-xs mx-auto rounded-lg shadow-lg border-2 border-green-500"
              />
              <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-1">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
            <button
              onClick={() => handleRetake('back')}
              className="mt-4 text-orange-500 hover:text-orange-600 font-medium flex items-center justify-center mx-auto"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Chụp lại
            </button>
          </div>
        )}

        {/* Camera / Upload Area */}
        {step === 'front' && !frontPreview && (
          <div className="mb-6">
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition"
              onClick={() => setShowCamera(true)}
            >
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-3" />
              <p className="text-lg font-medium text-gray-700">Chụp ảnh CCCD</p>
              <p className="text-sm text-gray-500 mt-1">Nhấn để mở camera</p>
            </div>
          </div>
        )}

        {step === 'back' && !backPreview && (
          <div className="mb-6">
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition"
              onClick={() => setShowCamera(true)}
            >
              <Camera className="w-16 h-16 text-gray-400 mx-auto mb-3" />
              <p className="text-lg font-medium text-gray-700">Chụp ảnh CCCD</p>
              <p className="text-sm text-gray-500 mt-1">Nhấn để mở camera</p>
            </div>
          </div>
        )}

        {/* OCR Info Display */}
        {step === 'back' && frontPreview && (
          <OcrInfoDisplay />
        )}

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
          <button
            onClick={handleBack}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition"
          >
            Quay lại
          </button>
          
          {step === 'front' && !frontPreview && (
            <button
              onClick={() => setShowCamera(true)}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-8 rounded-lg transition"
            >
              Mở camera
            </button>
          )}
          
          {step === 'front' && frontPreview && (
            <button
              onClick={handleContinueToBack}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-8 rounded-lg transition"
            >
              Tiếp tục
            </button>
          )}
          
          {step === 'back' && (
            <>
              <button
                onClick={() => setStep('front')}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-6 rounded-lg transition"
              >
                Quay lại bước 1
              </button>
              <button
                onClick={handleSubmit}
                disabled={!backImage || loading}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-8 rounded-lg transition disabled:opacity-50"
              >
                {loading ? 'Đang xử lý...' : 'Tiếp tục selfie'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && (
        <CccdCameraCapture
          onCapture={step === 'front' ? handleCaptureFront : handleCaptureBack}
          onCancel={() => setShowCamera(false)}
        />
      )}
    </>
  );
};

// Component hiển thị thông tin OCR
const OcrInfoDisplay = () => {
  const [ocrData, setOcrData] = useState(null);

  useEffect(() => {
    const savedData = localStorage.getItem('ekyc_ocr_data');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setOcrData(parsed.ocrData);
    }
  }, []);

  if (!ocrData) {
    return (
      <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 mb-6 text-left max-w-md mx-auto">
        <p className="text-gray-500 text-sm">Đang tải thông tin...</p>
      </div>
    );
  }

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-left max-w-md mx-auto">
      <p className="text-green-700 font-semibold mb-2 flex items-center">
        <CheckCircle className="w-5 h-5 mr-2" />
        Thông tin từ mặt trước CCCD:
      </p>
      <div className="text-sm text-green-600 grid grid-cols-2 gap-2">
        <p><strong>Số CCCD:</strong> {ocrData.idNumber || 'N/A'}</p>
        <p><strong>Họ tên:</strong> {ocrData.fullName || 'N/A'}</p>
        <p><strong>Ngày sinh:</strong> {ocrData.dob || 'N/A'}</p>
        <p><strong>Giới tính:</strong> {ocrData.gender || 'N/A'}</p>
        <p><strong>Quốc tịch:</strong> {ocrData.nationality || 'N/A'}</p>
        <p><strong>Địa chỉ:</strong> {ocrData.address || 'N/A'}</p>
      </div>
    </div>
  );
};

export default EkycOcr;
