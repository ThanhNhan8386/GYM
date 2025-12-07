const express = require('express');
const router = express.Router();
const NhanVienController = require('../controllers/nhanvien.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication
// GET /api/nhanvien - Lấy tất cả nhân viên
router.get('/', NhanVienController.getAll);

// GET /api/nhanvien/search?keyword=... - Tìm kiếm nhân viên
router.get('/search', NhanVienController.search);

// GET /api/nhanvien/statistics - Thống kê nhân viên
router.get('/statistics', NhanVienController.getStatistics);

// GET /api/nhanvien/:ma_nv - Lấy nhân viên theo mã
router.get('/:ma_nv', NhanVienController.getById);

// POST/PUT/DELETE routes - Yêu cầu authentication
// POST /api/nhanvien - Thêm nhân viên mới
router.post('/', authenticateToken, NhanVienController.create);

// PUT /api/nhanvien/:ma_nv - Cập nhật nhân viên
router.put('/:ma_nv', authenticateToken, NhanVienController.update);

// DELETE /api/nhanvien/:ma_nv - Xóa nhân viên
router.delete('/:ma_nv', authenticateToken, NhanVienController.delete);

module.exports = router;
