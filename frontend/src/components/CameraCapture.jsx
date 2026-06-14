import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, Check, X, AlertCircle, Loader2 } from 'lucide-react';

const CameraCapture = ({
  onCapture,
  onCancel,
  mode = 'document', // 'document' | 'selfie'
  title = 'Chụp ảnh',
  instructions = 'Đặt đối tượng vào khung hình',
  aspectRatio = '4:3',
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [capturedFile, setCapturedFile] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  // Start camera
  const startCamera = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Stop existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints = {
        video: {
          facingMode: mode === 'selfie' ? 'user' : 'environment',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsStreaming(true);
      }
    } catch (err) {
      console.error('Camera error:', err);
      if (err.name === 'NotAllowedError') {
        setError('Bạn cần cấp quyền truy cập camera để sử dụng tính năng này.');
      } else if (err.name === 'NotFoundError') {
        setError('Không tìm thấy camera trên thiết bị.');
      } else if (err.name === 'NotReadableError') {
        setError('Camera đang được sử dụng bởi ứng dụng khác.');
      } else {
        setError('Không thể mở camera. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  }, [mode]);

  // Initialize camera on mount
  useEffect(() => {
    startCamera();

    return () => {
      // Cleanup: stop camera when component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  // Capture photo
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    // Convert to data URL and File
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const byteString = atob(dataUrl.split(',')[1]);
    const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const file = new File([ab], `capture_${Date.now()}.jpg`, { type: mimeString });

    setCapturedImage(dataUrl);
    setCapturedFile(file);
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    setCapturedFile(null);
  };

  // Confirm and return
  const confirmPhoto = () => {
    if (capturedFile && onCapture) {
      onCapture(capturedFile, capturedImage);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (onCancel) {
      onCancel();
    }
  };

  // Aspect ratio class
  const aspectRatioClass = aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[4/3]';

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <button
            onClick={handleCancel}
            className="text-white hover:bg-white/20 rounded-full p-1 transition"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Instructions */}
        <p className="text-center text-gray-600 text-sm mb-4">{instructions}</p>

        {/* Camera/Preview Area */}
        <div className={`relative bg-black rounded-lg overflow-hidden ${aspectRatioClass} mb-4`}>
          {/* Loading State */}
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900">
              <Loader2 className="w-10 h-10 text-white animate-spin mb-2" />
              <p className="text-white text-sm">Đang mở camera...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 p-4">
              <AlertCircle className="w-12 h-12 text-red-400 mb-2" />
              <p className="text-white text-sm text-center mb-4">{error}</p>
              <button
                onClick={startCamera}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition"
              >
                <RefreshCw size={16} />
                Thử lại
              </button>
            </div>
          )}

          {/* Video Preview (when streaming) */}
          {!capturedImage && isStreaming && !loading && !error && (
            <>
              {/* Overlay Guide */}
              <div className="absolute inset-0 pointer-events-none">
                {mode === 'document' ? (
                  // Document guide - card shape
                  <div className="absolute inset-0 flex items-center justify-center p-8">
                    <div className="w-full max-w-sm aspect-[1.586/1] border-2 border-dashed border-white/50 rounded-lg relative">
                      <div className="absolute -top-1 -left-1 w-6 h-6 border-t-2 border-l-2 border-white/70 rounded-tl-lg" />
                      <div className="absolute -top-1 -right-1 w-6 h-6 border-t-2 border-r-2 border-white/70 rounded-tr-lg" />
                      <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-2 border-l-2 border-white/70 rounded-bl-lg" />
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-2 border-r-2 border-white/70 rounded-br-lg" />
                    </div>
                  </div>
                ) : (
                  // Face guide - circle
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-48 border-2 border-dashed border-white/50 rounded-full" />
                  </div>
                )}
              </div>

              {/* Hidden video element */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </>
          )}

          {/* Captured Image Preview */}
          {capturedImage && (
            <img
              src={capturedImage}
              alt="Captured"
              className="w-full h-full object-cover"
            />
          )}

          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {!capturedImage ? (
            // Capture mode
            <>
              <button
                onClick={handleCancel}
                className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-gray-600 transition"
              >
                <X size={24} />
              </button>
              <button
                onClick={capturePhoto}
                disabled={!isStreaming || loading}
                className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-full flex items-center justify-center text-white transition disabled:opacity-50 disabled:cursor-not-allowed ring-4 ring-white shadow-lg"
              >
                <Camera size={28} />
              </button>
              <button
                onClick={startCamera}
                disabled={loading}
                className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-gray-600 transition disabled:opacity-50"
              >
                <RefreshCw size={20} />
              </button>
            </>
          ) : (
            // Preview mode
            <>
              <button
                onClick={retakePhoto}
                className="w-14 h-14 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center text-gray-600 transition"
              >
                <RefreshCw size={24} />
              </button>
              <button
                onClick={confirmPhoto}
                className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-full flex items-center justify-center text-white transition shadow-lg ring-4 ring-white"
              >
                <Check size={28} />
              </button>
              <div className="w-14 h-14" /> {/* Spacer for centering */}
            </>
          )}
        </div>

        {/* Helper text */}
        {!capturedImage && (
          <p className="text-center text-gray-500 text-xs mt-3">
            {isStreaming ? 'Nhấn nút camera để chụp' : 'Đang kết nối camera...'}
          </p>
        )}
        {capturedImage && (
          <p className="text-center text-gray-500 text-xs mt-3">
            Nhấn ✓ để xác nhận hoặc ⟳ để chụp lại
          </p>
        )}
      </div>
    </div>
  );
};

export default CameraCapture;
