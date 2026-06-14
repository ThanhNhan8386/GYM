const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/error.middleware');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/hocvien', require('./routes/hocvien.routes'));
app.use('/api/nhanvien', require('./routes/nhanvien.routes'));
app.use('/api/goitap', require('./routes/goitap.routes'));
app.use('/api/dangkigoi', require('./routes/dangkigoi.routes'));
app.use('/api/sanpham', require('./routes/sanpham.routes'));
app.use('/api/hoadon', require('./routes/hoadon.routes'));
app.use('/api/diemdanh', require('./routes/diemdanh.routes'));
app.use('/api/thongke', require('./routes/thongke.routes'));
app.use('/api/qrcode', require('./routes/qrcode.routes'));
app.use('/api/ekyc', require('./routes/ekyc.routes'));

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'GYM Management API is running',
    timestamp: new Date().toISOString(),
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to GYM Management System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      hocvien: '/api/hocvien',
      nhanvien: '/api/nhanvien',
      goitap: '/api/goitap',
      dangkigoi: '/api/dangkigoi',
      sanpham: '/api/sanpham',
      hoadon: '/api/hoadon',
      diemdanh: '/api/diemdanh',
      thongke: '/api/thongke',
    },
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🏋️  GYM MANAGEMENT SYSTEM - BACKEND API');
  console.log('='.repeat(50));
  console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`💾 Database: ${process.env.DB_NAME}`);
  console.log(`🌐 CORS Origin: ${process.env.CORS_ORIGIN}`);
  console.log('='.repeat(50));
  console.log('📝 API Endpoints:');
  console.log(`   - Auth:      http://localhost:${PORT}/api/auth`);
  console.log(`   - Học viên:  http://localhost:${PORT}/api/hocvien`);
  console.log(`   - Nhân viên: http://localhost:${PORT}/api/nhanvien`);
  console.log(`   - Gói tập:   http://localhost:${PORT}/api/goitap`);
  console.log(`   - Đăng ký:   http://localhost:${PORT}/api/dangkigoi`);
  console.log(`   - Sản phẩm:  http://localhost:${PORT}/api/sanpham`);
  console.log(`   - Hóa đơn:   http://localhost:${PORT}/api/hoadon`);
  console.log(`   - Điểm danh: http://localhost:${PORT}/api/diemdanh`);
  console.log(`   - Thống kê:  http://localhost:${PORT}/api/thongke`);
  console.log(`   - eKYC:      http://localhost:${PORT}/api/ekyc`);
  console.log('='.repeat(50));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});

module.exports = app;
