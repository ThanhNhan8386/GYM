import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Dumbbell, Mail, Shield, ArrowLeft, RefreshCw } from 'lucide-react';
import axios from 'axios';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    // Lấy email từ localStorage
    const pendingEmail = localStorage.getItem('pendingVerificationEmail');
    const pendingUsername = localStorage.getItem('pendingVerificationUsername');
    
    if (!pendingEmail) {
      alert('Không tìm thấy thông tin đăng ký. Vui lòng đăng ký lại.');
      navigate('/register');
      return;
    }
    
    setEmail(pendingEmail);
    setUsername(pendingUsername || '');
  }, [navigate]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (value.length > 1) {
      value = value[0];
    }

    if (!/^\d*$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    // Auto focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (!/^\d+$/.test(pastedData)) {
      return;
    }

    const newOtp = pastedData.split('');
    while (newOtp.length < 6) {
      newOtp.push('');
    }
    setOtp(newOtp);
    
    // Focus last filled input
    const lastIndex = Math.min(pastedData.length, 5);
    document.getElementById(`otp-${lastIndex}`).focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      setError('Vui lòng nhập đầy đủ 6 số');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/verify-email', {
        email: email,
        verificationCode: otpCode
      });
      
      if (response.data.success) {
        alert('✅ Xác thực thành công! Bạn có thể đăng nhập ngay.');
        // Xóa thông tin tạm
        localStorage.removeItem('pendingVerificationEmail');
        localStorage.removeItem('pendingVerificationUsername');
        navigate('/login');
      }
    } catch (err) {
      console.error('Lỗi xác thực:', err);
      setError(err.response?.data?.message || 'Mã xác thực không đúng hoặc đã hết hạn');
      // Clear OTP on error
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0').focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;

    setResending(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/resend-verification', {
        email: email
      });
      
      if (response.data.success) {
        alert('✅ Mã xác thực mới đã được gửi đến email của bạn!');
        setCountdown(60); // 60 seconds cooldown
        setOtp(['', '', '', '', '', '']);
        document.getElementById('otp-0').focus();
      }
    } catch (err) {
      console.error('Lỗi gửi lại mã:', err);
      setError(err.response?.data?.message || 'Không thể gửi lại mã. Vui lòng thử lại sau.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4">
            <Shield className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Xác Thực Email
          </h1>
          <p className="text-white/80">Nhập mã OTP đã được gửi đến email của bạn</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {/* Email Info */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5 text-orange-500" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">Mã đã được gửi đến:</p>
                <p className="font-semibold text-gray-800">{email}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                {error}
              </div>
            )}

            {/* OTP Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                Nhập mã xác thực 6 số
              </label>
              <div className="flex justify-center space-x-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                    required
                  />
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || otp.join('').length !== 6}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Đang xác thực...' : 'Xác thực'}
            </button>
          </form>

          {/* Resend Code */}
          <div className="mt-6 text-center">
            <p className="text-gray-600 text-sm mb-2">
              Không nhận được mã?
            </p>
            <button
              onClick={handleResendCode}
              disabled={resending || countdown > 0}
              className="inline-flex items-center space-x-2 text-orange-500 hover:text-orange-600 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
              <span>
                {countdown > 0 
                  ? `Gửi lại sau ${countdown}s` 
                  : resending 
                    ? 'Đang gửi...' 
                    : 'Gửi lại mã'}
              </span>
            </button>
          </div>

          {/* Back to Register */}
          <div className="mt-6 text-center">
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại đăng ký</span>
            </Link>
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>💡 Lưu ý:</strong> Mã xác thực có hiệu lực trong 10 phút. 
              Vui lòng kiểm tra cả thư mục spam nếu không thấy email.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
