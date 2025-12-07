const express = require('express');
const router = express.Router();
const HocVienController = require('../controllers/hocvien.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication để test
// GET /api/hocvien - Lấy tất cả học viên
router.get('/', HocVienController.getAll);

// GET /api/hocvien/search?keyword=... - Tìm kiếm học viên
router.get('/search', HocVienController.search);

// GET /api/hocvien/statistics - Thống kê học viên
router.get('/statistics', HocVienController.getStatistics);

// GET /api/hocvien/:ma_hv - Lấy học viên theo mã
router.get('/:ma_hv', HocVienController.getById);

// GET /api/hocvien/:ma_hv/package - Lấy học viên với gói tập
router.get('/:ma_hv/package', HocVienController.getWithPackage);

// POST/PUT/DELETE routes - Yêu cầu authentication
// POST /api/hocvien - Thêm học viên mới
router.post('/', authenticateToken, HocVienController.create);

// PUT /api/hocvien/:ma_hv - Cập nhật học viên
router.put('/:ma_hv', authenticateToken, HocVienController.update);

// DELETE /api/hocvien/:ma_hv - Xóa học viên
router.delete('/:ma_hv', HocVienController.delete);

module.exports = router;
