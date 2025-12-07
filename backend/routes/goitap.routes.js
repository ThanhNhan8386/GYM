const express = require('express');
const router = express.Router();
const GoiTapController = require('../controllers/goitap.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication
// GET /api/goitap - Lấy tất cả gói tập
router.get('/', GoiTapController.getAll);

// GET /api/goitap/active - Lấy gói tập đang bán
router.get('/active', GoiTapController.getActive);

// GET /api/goitap/search?keyword=... - Tìm kiếm gói tập
router.get('/search', GoiTapController.search);

// GET /api/goitap/statistics - Thống kê gói tập
router.get('/statistics', GoiTapController.getStatistics);

// GET /api/goitap/:ma_goi - Lấy gói tập theo mã
router.get('/:ma_goi', GoiTapController.getById);

// POST/PUT/DELETE routes - Yêu cầu authentication
// POST /api/goitap - Thêm gói tập mới
router.post('/', authenticateToken, GoiTapController.create);

// PUT /api/goitap/:ma_goi - Cập nhật gói tập
router.put('/:ma_goi', authenticateToken, GoiTapController.update);

// DELETE /api/goitap/:ma_goi - Xóa gói tập
router.delete('/:ma_goi', authenticateToken, GoiTapController.delete);

module.exports = router;
