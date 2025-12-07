/**
 * Middleware xử lý lỗi chung cho toàn bộ ứng dụng
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Lỗi validation
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu không hợp lệ',
      errors: err.errors,
    });
  }

  // Lỗi JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token không hợp lệ',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token đã hết hạn',
    });
  }

  // Lỗi database PostgreSQL
  if (err.code === '22001') {
    // String data right truncation (value too long)
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu quá dài. Vui lòng kiểm tra lại mã QR.',
      error: {
        code: err.code,
        detail: err.detail,
        hint: 'Mã QR có thể bị sai định dạng hoặc quá dài',
      },
    });
  }

  if (err.code === '23505') {
    // Unique constraint violation
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu đã tồn tại trong hệ thống',
    });
  }

  if (err.code === '23503') {
    // Foreign key constraint violation
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu tham chiếu không tồn tại',
    });
  }

  // Các lỗi database khác
  if (err.code) {
    return res.status(500).json({
      success: false,
      message: 'Lỗi cơ sở dữ liệu',
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  // Lỗi mặc định
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Lỗi server',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Middleware xử lý route không tồn tại
 */
const notFound = (req, res, next) => {
  // Bỏ qua các request không quan trọng từ browser
  const ignorePaths = ['/favicon.ico', '/.well-known/', '/apple-touch-icon'];
  if (ignorePaths.some(path => req.originalUrl.includes(path))) {
    return res.status(204).end(); // No content
  }
  
  const error = new Error(`Route không tồn tại - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

module.exports = {
  errorHandler,
  notFound,
};
