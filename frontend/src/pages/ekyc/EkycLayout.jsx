// src/pages/ekyc/EkycLayout.jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Shield, User, Camera, CheckCircle } from 'lucide-react';

const steps = [
  { id: 'start', name: 'Bắt đầu', icon: Shield },
  { id: 'ocr', name: 'CCCD', icon: User },
  { id: 'face', name: 'Selfie', icon: Camera },
  { id: 'result', name: 'Kết quả', icon: CheckCircle },
];

const stepOrder = ['start', 'ocr', 'face', 'result'];

const EkycLayout = () => {
  const location = useLocation();

  // Kiểm tra đăng nhập - nếu không có token thì redirect về login
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Get current step from URL
  const currentPath = location.pathname.split('/').pop();
  const currentStepIndex = stepOrder.indexOf(currentPath);

  // Redirect to /ekyc/start if no step is selected
  if (currentStepIndex === -1 && currentPath !== 'ekyc') {
    return <Navigate to="/ekyc/start" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <Shield className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Xác thực eKYC</h1>
          <p className="text-white/80">Xác minh danh tính bằng CCCD và khuôn mặt</p>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;

              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center flex-1">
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
                    <span className={`text-xs text-center ${
                      isActive ? 'text-orange-500 font-medium' : 'text-gray-500'
                    }`}>
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-1 mx-2 rounded ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <Outlet />
        </div>

        {/* Notes */}
        <div className="mt-6 bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white text-sm">
          <p className="font-semibold mb-2">Lưu ý:</p>
          <ul className="list-disc list-inside space-y-1 text-white/90">
            <li>Đảm bảo ảnh rõ nét, đủ ánh sáng</li>
            <li>Chụp CCCD không bị mờ hoặc che khuất</li>
            <li>Selfie không đeo kính, không đội mũ</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EkycLayout;
