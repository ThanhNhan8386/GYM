const express = require('express');
const router = express.Router();
const DangKyGoiController = require('../controllers/dangkigoi.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication

// GET /api/dangkigoi - Lấy tất cả đăng ký
router.get('/', DangKyGoiController.getAll);

// GET /api/dangkigoi/expiring-soon?days=7 - Lấy gói sắp hết hạn
router.get('/expiring-soon', DangKyGoiController.getExpiringSoon);

// GET /api/dangkigoi/expired - Lấy gói đã hết hạn
router.get('/expired', DangKyGoiController.getExpired);

// GET /api/dangkigoi/:ma_dang_ky - Lấy đăng ký theo mã
router.get('/:ma_dang_ky', DangKyGoiController.getById);

// GET /api/dangkigoi/hocvien/:ma_hv - Lấy đăng ký theo học viên
router.get('/hocvien/:ma_hv', DangKyGoiController.getByHocVien);

// POST/PUT routes - Yêu cầu authentication
// POST /api/dangkigoi - Đăng ký gói tập mới
router.post('/', authenticateToken, DangKyGoiController.create);

// POST /api/dangkigoi/extend - Gia hạn gói tập
router.post('/extend', authenticateToken, DangKyGoiController.extend);

// PUT /api/dangkigoi/:ma_dang_ky/cancel - Hủy gói tập
router.put('/:ma_dang_ky/cancel', authenticateToken, DangKyGoiController.cancel);

// PUT /api/dangkigoi/:ma_dang_ky/approve - Duyệt đăng ký
router.put('/:ma_dang_ky/approve', authenticateToken, DangKyGoiController.approve);

// PUT /api/dangkigoi/:ma_dang_ky/reject - Từ chối đăng ký
router.put('/:ma_dang_ky/reject', authenticateToken, DangKyGoiController.reject);

module.exports = router;
