// src/components/ekyc/CccdCameraCapture.jsx
import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, RotateCcw, Check, Upload } from 'lucide-react';

const CccdCameraCapture = ({ onCapture, onCancel }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoCapture, setAutoCapture] = useState(false);

  // Start camera on mount
  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Attach stream to video
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const startCamera = async () => {
    try {
      setLoading(true);
      setError(null);

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment'
        }
      });

      setStream(mediaStream);
      setLoading(false);
    } catch (err) {
      console.error('Camera error:', err);
      setError('Không thể truy cập camera');
      setLoading(false);
    }
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Camera chưa sẵn sàng. Vui lòng thử lại.');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        setCapturedImage(dataUrl);

        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    }, 'image/jpeg', 0.95);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn file ảnh.');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File quá lớn. Vui lòng chọn ảnh nhỏ hơn 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      setCapturedImage(dataUrl);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
    reader.readAsDataURL(file);
  };

  const openFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setError(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedImage) {
      const arr = capturedImage.split(',');
      const mime = arr[0].match(/:(.*?);/)[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      const file = new File([blob], 'cccd.jpg', { type: mime });
      onCapture(file, capturedImage);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      {/* Modal container - Card */}
      <div className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-900 to-orange-900 p-4 text-center relative">
          <h3 className="text-white text-lg font-semibold">
            {capturedImage ? 'Xem lại ảnh' : 'Chụp mặt trước CCCD'}
          </h3>
          <p className="text-white/70 text-sm mt-1">
            {capturedImage ? 'Kiểm tra ảnh đã chụp' : 'Đặt mặt trước CCCD vào khung và chụp ảnh'}
          </p>
          <button
            onClick={onCancel}
            className="absolute top-3 right-3 p-1.5 hover:bg-white/20 rounded-full transition"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Camera / Preview Area */}
        <div className="p-6 bg-gray-800">
          {/* Loading */}
          {loading && (
            <div className="aspect-[4/3] flex items-center justify-center bg-gray-900 rounded-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-2 border-white border-t-transparent mx-auto mb-2"></div>
                <p className="text-white/70 text-sm">Đang khởi động camera...</p>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="aspect-[4/3] flex items-center justify-center bg-gray-900 rounded-lg">
              <div className="text-center p-4">
                <p className="text-red-400 mb-3 text-sm">{error}</p>
                <button
                  onClick={startCamera}
                  className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm"
                >
                  Thử lại
                </button>
              </div>
            </div>
          )}

          {/* Video - show when stream is ready and not captured */}
          {stream && !capturedImage && !loading && (
            <div className="relative aspect-[4/3] bg-gray-900 rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Overlay Frame - CCCD card frame */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-4">
                <div className="relative w-full h-full border-2 border-orange-500 rounded-lg">
                  {/* Corner guides */}
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-orange-500 rounded-tl-lg" />
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-orange-500 rounded-tr-lg" />
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-orange-500 rounded-bl-lg" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-orange-500 rounded-br-lg" />

                  {/* Camera icon center */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera className="w-12 h-12 text-white/30 mb-2" />
                    <p className="text-white/50 text-sm">Chụp ảnh CCCD</p>
                  </div>
                </div>
              </div>

              {/* Place CCCD hint */}
              <div className="absolute bottom-3 left-0 right-0 text-center">
                <p className="text-white/90 text-xs bg-black/60 inline-block px-3 py-1.5 rounded">
                  Đặt CCCD vào khung
                </p>
              </div>
            </div>
          )}

          {/* Captured Image Preview */}
          {capturedImage && (
            <div className="relative aspect-[4/3] bg-gray-900 rounded-lg overflow-hidden">
              <img
                src={capturedImage}
                alt="Đã chụp"
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </div>

        {/* Hidden elements */}
        <canvas ref={canvasRef} className="hidden" />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Controls */}
        <div className="px-6 py-4 bg-gray-800 flex-shrink-0">
          {/* Captured state - buttons */}
          {capturedImage && (
            <div className="flex justify-center gap-3">
              <button
                onClick={handleRetake}
                className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 rounded-full font-medium transition flex items-center text-sm"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Chụp lại
              </button>
              <button
                onClick={handleConfirm}
                className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-full font-medium transition flex items-center text-sm"
              >
                <Check className="w-4 h-4 mr-2" />
                Xác nhận
              </button>
            </div>
          )}

          {/* Camera state - buttons */}
          {!capturedImage && !loading && !error && (
            <div className="flex flex-col items-center gap-3">
              {/* Camera and Upload buttons row */}
              <div className="flex items-center justify-center gap-6">
                {/* Upload from phone */}
                <button
                  onClick={openFilePicker}
                  className="w-14 h-14 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center transition"
                  title="Tải ảnh từ điện thoại"
                >
                  <Upload className="w-6 h-6 text-white" />
                </button>

                {/* Capture Button */}
                <button
                  onClick={handleCapture}
                  className="w-16 h-16 bg-gradient-to-br from-orange-400 to-red-500 hover:from-orange-500 hover:to-red-600 rounded-full flex items-center justify-center transition transform hover:scale-105 active:scale-95 shadow-lg shadow-orange-500/50"
                >
                  <Camera className="w-8 h-8 text-white" />
                </button>

                {/* Cancel */}
                <button
                  onClick={onCancel}
                  className="w-14 h-14 bg-gray-600 hover:bg-gray-700 rounded-full flex items-center justify-center transition"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Hint text */}
              <p className="text-white/50 text-xs text-center">
                Nhấn <strong>📷</strong> để chụp hoặc <strong>⬆️</strong> để tải ảnh từ điện thoại
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CccdCameraCapture;
