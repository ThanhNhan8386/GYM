const express = require('express');
const router = express.Router();
const SanPhamController = require('../controllers/sanpham.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication
// GET /api/sanpham - Lấy tất cả sản phẩm
router.get('/', SanPhamController.getAll);

// GET /api/sanpham/available - Lấy sản phẩm còn hàng
router.get('/available', SanPhamController.getAvailable);

// GET /api/sanpham/search?keyword=... - Tìm kiếm sản phẩm
router.get('/search', SanPhamController.search);

// GET /api/sanpham/low-stock?threshold=10 - Sản phẩm sắp hết hàng
router.get('/low-stock', SanPhamController.getLowStock);

// GET /api/sanpham/best-sellers?limit=10 - Sản phẩm bán chạy
router.get('/best-sellers', SanPhamController.getBestSellers);

// GET /api/sanpham/:ma_sp - Lấy sản phẩm theo mã
router.get('/:ma_sp', SanPhamController.getById);

// POST/PUT/DELETE routes - Yêu cầu authentication
// POST /api/sanpham - Thêm sản phẩm mới
router.post('/', authenticateToken, SanPhamController.create);

// PUT /api/sanpham/:ma_sp - Cập nhật sản phẩm
router.put('/:ma_sp', authenticateToken, SanPhamController.update);

// DELETE /api/sanpham/:ma_sp - Xóa sản phẩm
router.delete('/:ma_sp', authenticateToken, SanPhamController.delete);

module.exports = router;
