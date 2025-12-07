const express = require('express');
const router = express.Router();
const HoaDonController = require('../controllers/hoadon.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication

// GET /api/hoadon - Lấy tất cả hóa đơn
router.get('/', HoaDonController.getAll);

// GET /api/hoadon/revenue?start_date=...&end_date=...&type=date - Thống kê doanh thu
router.get('/revenue', HoaDonController.getRevenue);

// GET /api/hoadon/:ma_hd - Lấy hóa đơn theo mã
router.get('/:ma_hd', HoaDonController.getById);

// GET /api/hoadon/hocvien/:ma_hv - Lấy hóa đơn theo học viên
router.get('/hocvien/:ma_hv', HoaDonController.getByHocVien);

// POST routes - Yêu cầu authentication
// POST /api/hoadon/product - Tạo hóa đơn bán sản phẩm
router.post('/product', authenticateToken, HoaDonController.createProductInvoice);

// POST /api/hoadon/cart - Tạo hóa đơn từ giỏ hàng (User đặt hàng)
router.post('/cart', authenticateToken, HoaDonController.createFromCart);

// PUT /api/hoadon/:ma_hd/status - Cập nhật trạng thái
router.put('/:ma_hd/status', authenticateToken, HoaDonController.updateStatus);

// DELETE /api/hoadon/:ma_hd - Xóa hóa đơn
router.delete('/:ma_hd', authenticateToken, HoaDonController.delete);

module.exports = router;
