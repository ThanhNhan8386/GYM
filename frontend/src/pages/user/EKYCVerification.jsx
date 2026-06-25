import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  CreditCard,
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  Loader2,
  Check
} from 'lucide-react';
import Swal from 'sweetalert2';
import ekycApi from '../../api/ekyc.api';
import CameraCapture from '../../components/CameraCapture';

const EKYCVerification = () => {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [ocrResult, setOcrResult] = useState(null);
  const [faceResult, setFaceResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [frontImage, setFrontImage] = useState(null);
  const [frontPreview, setFrontPreview] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const [selfieImage, setSelfieImage] = useState(null);
  const [selfiePreview, setSelfiePreview] = useState(null);

  const [showCamera, setShowCamera] = useState(false);
  const [cameraMode, setCameraMode] = useState('document');

  const steps = [
    { id: 0, name: 'Khởi tạo', icon: RefreshCw },
    { id: 1, name: 'Mặt trước', icon: CreditCard },
    { id: 2, name: 'Mặt sau', icon: CreditCard },
    { id: 3, name: 'Selfie', icon: Camera },
    { id: 4, name: 'Hoàn tất', icon: CheckCircle },
  ];

  useEffect(() => {
    initSession();
  }, []);

  const initSession = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await ekycApi.initSession();

      if (response.success) {
        setSessionId(response.data.sessionId);
        setCurrentStep(1);
        setIsDemoMode(false);
      } else if (response.alreadyCompleted) {
        Swal.fire({
          icon: 'info',
          title: 'Đã xác thực',
          text: 'Bạn đã hoàn tất xác thực eKYC trước đó.',
          confirmButtonText: 'Đóng'
        }).then(() => navigate('/profile'));
      } else {
        // Nếu không đăng nhập hoặc lỗi khác, vào demo mode
        setIsDemoMode(true);
        setCurrentStep(1);
        setError('');
      }
    } catch (err) {
      // Lỗi kết nối - vào demo mode
      setIsDemoMode(true);
      setCurrentStep(1);
      setError('');
    } finally {
      setLoading(false);
    }
  };

  const openCamera = (type) => {
    setCameraMode(type === 'selfie' ? 'selfie' : 'document');
    setShowCamera(true);
  };

  const closeCamera = () => {
    setShowCamera(false);
  };

  const handleCapture = (file, dataUrl, type) => {
    if (type === 'front') {
      setFrontImage(file);
      setFrontPreview(dataUrl);
      setShowCamera(false);
    } else if (type === 'back') {
      setBackImage(file);
      setBackPreview(dataUrl);
      setShowCamera(false);
      // Auto call OCR after capturing back CCCD
      setTimeout(() => performOCR(), 300);
    } else if (type === 'selfie') {
      setSelfieImage(file);
      setSelfiePreview(dataUrl);
      setShowCamera(false);
    }
  };

  const resetImage = (type) => {
    if (type === 'front') {
      setFrontImage(null);
      setFrontPreview(null);
    } else if (type === 'back') {
      setBackImage(null);
      setBackPreview(null);
    } else if (type === 'selfie') {
      setSelfieImage(null);
      setSelfiePreview(null);
    }
  };

  const performOCR = async () => {
    if (!frontImage || !backImage) {
      Swal.fire({
        icon: 'warning',
        title: 'Thiếu ảnh',
        text: 'Vui lòng chụp cả mặt trước và mặt sau CCCD'
      });
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await ekycApi.performOCR(sessionId, frontImage, backImage);

      if (response.success) {
        setOcrResult(response);

        if (response.validation?.isValid) {
          Swal.fire({
            icon: 'success',
            title: 'OCR thành công',
            html: `
              <div class="text-left">
                <p><strong>Số CCCD:</strong> ${response.normalizedFields?.idNumber || 'N/A'}</p>
                <p><strong>Họ tên:</strong> ${response.normalizedFields?.fullName || 'N/A'}</p>
                <p><strong>Ngày sinh:</strong> ${response.normalizedFields?.dob || 'N/A'}</p>
              </div>
            `,
            confirmButtonText: 'Tiếp tục'
          }).then(() => setCurrentStep(3));
        } else {
          const missing = response.validation?.missingFields?.join(', ') || 'các trường';
          Swal.fire({
            icon: 'warning',
            title: 'Thông tin không đầy đủ',
            text: `Thiếu: ${missing}. Vui lòng chụp lại ảnh.`,
            confirmButtonText: 'Thử lại'
          });
          setRetryCount(prev => prev + 1);
        }
      } else {
        setError(response.message || 'OCR thất bại');
        setRetryCount(prev => prev + 1);

        if (response.maxRetriesReached) {
          Swal.fire({
            icon: 'error',
            title: 'Đã hết lượt thử',
            text: 'Bạn đã thử quá nhiều lần.',
            confirmButtonText: 'Đóng'
          });
        }
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi xử lý OCR');
    } finally {
      setLoading(false);
    }
  };

  const performFaceLiveness = async () => {
    if (!selfieImage) {
      Swal.fire({
        icon: 'warning',
        title: 'Thiếu ảnh',
        text: 'Vui lòng chụp selfie'
      });
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await ekycApi.performFaceLiveness(sessionId, selfieImage);

      setFaceResult(response);

      if (response.success && response.isComplete) {
        setCurrentStep(4);
        Swal.fire({
          icon: 'success',
          title: 'Xác thực thành công!',
          html: `
            <div class="text-left">
              <p>Bạn đã hoàn tất xác thực eKYC.</p>
              <p><strong>Độ khớp khuôn mặt:</strong> ${response.faceMatch?.similarity || 'N/A'}%</p>
            </div>
          `,
          confirmButtonText: 'Tiếp tục'
        }).then(() => navigate('/profile'));
      } else {
        setError(response.message || 'Xác thực khuôn mặt thất bại');
        setRetryCount(prev => prev + 1);

        if (response.maxRetriesReached) {
          Swal.fire({
            icon: 'error',
            title: 'Đã hết lượt thử',
            text: 'Bạn đã thử quá nhiều lần.',
            confirmButtonText: 'Đóng'
          });
        }
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi xác thực khuôn mặt');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      setError('');
    }
  };

  const renderImagePreview = (type, preview, label) => (
    <div className="space-y-3">
      <div className="relative">
        <img
          src={preview}
          alt={label}
          className="w-full max-w-md mx-auto rounded-lg shadow-lg border-2 border-green-200"
        />
        <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
          <Check size={12} />
          Đã chụp
        </div>
      </div>
      <button
        onClick={() => resetImage(type)}
        className="w-full max-w-md mx-auto flex items-center justify-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition"
      >
        <RefreshCw size={16} />
        Chụp lại
      </button>
    </div>
  );

  const renderCameraButton = (type, label, description) => (
    <div className="space-y-4">
      <div
        onClick={() => openCamera(type)}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition"
      >
        <Camera className="w-16 h-16 text-gray-400 mx-auto mb-3" />
        <p className="text-lg font-medium text-gray-700">{label}</p>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
        <button className="mt-4 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-2 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition">
          Mở camera
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <User className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Xác thực eKYC</h1>
          <p className="text-white/80">Xác minh danh tính bằng CCCD và selfie</p>
          {isDemoMode && (
            <div className="mt-2 bg-yellow-400/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
              <p className="text-yellow-200 text-sm">Chế độ demo - Có thể test giao diện</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all ${
                      isCompleted
                        ? 'bg-green-500 text-white'
                        : isActive
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
                  </div>
                  <span className={`text-xs text-center ${isActive ? 'text-orange-500 font-medium' : 'text-gray-500'}`}>
                    {step.name}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-700 font-medium">Lỗi xảy ra</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
              {retryCount > 0 && <p className="text-red-500 text-xs mt-1">Số lần thử: {retryCount}/3</p>}
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-6">
          {currentStep === 0 && (
            <div className="text-center py-12">
              <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Đang khởi tạo xác thực...</p>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Chụp mặt trước CCCD</h2>
                <p className="text-gray-600">Đặt mặt trước CCCD vào khung hình và chụp</p>
              </div>

              {frontPreview
                ? renderImagePreview('front', frontPreview, 'Mặt trước CCCD')
                : renderCameraButton('front', 'Mặt trước CCCD', 'Hình ảnh phải rõ ràng, đầy đủ thông tin')}

              <button
                onClick={() => setCurrentStep(2)}
                disabled={!frontPreview}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold py-3 rounded-lg transition-all hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Tiếp tục
              </button>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Chụp mặt sau CCCD</h2>
                <p className="text-gray-600">Đặt mặt sau CCCD vào khung hình và chụp</p>
              </div>

              {backPreview
                ? renderImagePreview('back', backPreview, 'Mặt sau CCCD')
                : renderCameraButton('back', 'Mặt sau CCCD', 'Hình ảnh phải rõ ràng, đầy đủ thông tin')}

              <div className="flex gap-4">
                <button
                  onClick={handleBack}
                  className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-all hover:bg-gray-300"
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  Quay lại
                </button>
                <button
                  onClick={performOCR}
                  disabled={!backPreview || loading}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold py-3 rounded-lg transition-all hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    'Xác thực CCCD'
                  )}
                </button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold text-gray-800 mb-2">Chụp selfie</h2>
                <p className="text-gray-600">Nhìn thẳng vào camera để xác thực khuôn mặt</p>
              </div>

              {ocrResult && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                  <p className="text-green-700 font-medium mb-2">Thông tin từ CCCD:</p>
                  <div className="text-sm text-green-600 space-y-1">
                    <p><strong>Số CCCD:</strong> {ocrResult.normalizedFields?.idNumber}</p>
                    <p><strong>Họ tên:</strong> {ocrResult.normalizedFields?.fullName}</p>
                    <p><strong>Ngày sinh:</strong> {ocrResult.normalizedFields?.dob}</p>
                  </div>
                </div>
              )}

              {selfiePreview
                ? renderImagePreview('selfie', selfiePreview, 'Ảnh selfie')
                : renderCameraButton('selfie', 'Chụp selfie', 'Nhìn thẳng, không đeo kính, không đội mũ')}

              <div className="flex gap-4">
                <button
                  onClick={handleBack}
                  className="flex-1 bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-all hover:bg-gray-300"
                >
                  <ArrowLeft className="w-5 h-5 inline mr-2" />
                  Quay lại
                </button>
                <button
                  onClick={performFaceLiveness}
                  disabled={!selfiePreview || loading}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold py-3 rounded-lg transition-all hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang xác thực...
                    </>
                  ) : (
                    'Xác thực khuôn mặt'
                  )}
                </button>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Xác thực thành công!</h2>
              <p className="text-gray-600 mb-6">
                Bạn đã hoàn tất xác thực eKYC.
              </p>

              {faceResult && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 max-w-sm mx-auto">
                  <p className="text-green-700 font-medium mb-2">Kết quả:</p>
                  <div className="text-sm text-green-600 space-y-1">
                    <p><strong>Live check:</strong> {faceResult.liveness?.isLive ? 'Đạt' : 'Không đạt'}</p>
                    <p><strong>Face match:</strong> {faceResult.faceMatch?.isMatch ? 'Khớp' : 'Không khớp'}</p>
                    <p><strong>Similarity:</strong> {faceResult.faceMatch?.similarity}%</p>
                  </div>
                </div>
              )}

              <button
                onClick={() => navigate('/profile')}
                className="bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold py-3 px-8 rounded-lg transition-all hover:from-orange-600 hover:to-red-600"
              >
                Tiếp tục
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white text-sm">
          <p className="font-semibold mb-2">Lưu ý:</p>
          <ul className="list-disc list-inside space-y-1 text-white/90">
            <li>Đảm bảo ảnh rõ nét, đủ ánh sáng</li>
            <li>Chụp CCCD không bị mờ hoặc che khuất</li>
            <li>Selfie không đeo kính, không đội mũ</li>
          </ul>
        </div>
      </div>

      {showCamera && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <CameraCapture
            mode={cameraMode}
            title={cameraMode === 'selfie' ? 'Chụp selfie' : 'Chụp CCCD'}
            instructions={
              cameraMode === 'selfie'
                ? 'Nhìn thẳng vào camera, đặt khuôn mặt vào khung'
                : 'Đặt CCCD vào khung, đảm bảo đủ sáng và rõ nét'
            }
            onCapture={(file, dataUrl) => handleCapture(file, dataUrl, cameraMode === 'selfie' ? 'selfie' : (currentStep === 1 ? 'front' : 'back'))}
            onCancel={closeCamera}
          />
        </div>
      )}
    </div>
  );
};

export default EKYCVerification;
