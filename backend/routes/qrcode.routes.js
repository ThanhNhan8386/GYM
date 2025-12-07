const express = require('express');
const router = express.Router();
const QRCodeController = require('../controllers/qrcode.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET /api/qrcode/:ma_dang_ky - Lấy thông tin QR code của gói đăng ký
router.get('/:ma_dang_ky', QRCodeController.getQRCode);

// POST /api/qrcode/generate/:ma_dang_ky - Tạo mã QR cho gói đăng ký (admin)
router.post('/generate/:ma_dang_ky', authenticateToken, QRCodeController.generateQRCode);

// POST /api/qrcode/validate - Xác thực QR code và điểm danh
router.post('/validate', authenticateToken, QRCodeController.validateAndCheckIn);

// GET /api/qrcode/my/:ma_hv - Lấy danh sách QR codes của học viên
router.get('/my/:ma_hv', QRCodeController.getMyQRCodes);

module.exports = router;
