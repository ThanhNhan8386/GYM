const express = require('express');
const router = express.Router();
const DiemDanhController = require('../controllers/diemdanh.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication

// GET /api/diemdanh - Lấy tất cả điểm danh
router.get('/', DiemDanhController.getAll);

// GET /api/diemdanh/by-date?date=... - Lấy điểm danh theo ngày
router.get('/by-date', DiemDanhController.getByDate);

// GET /api/diemdanh/statistics?start_date=...&end_date=... - Thống kê điểm danh
router.get('/statistics', DiemDanhController.getStatistics);

// GET /api/diemdanh/hocvien/:mahv?start_date=...&end_date=... - Lấy điểm danh theo học viên
router.get('/hocvien/:mahv', DiemDanhController.getByHocVien);

// GET /api/diemdanh/current-in-gym - Lấy danh sách học viên đang trong gym
router.get('/current-in-gym', DiemDanhController.getCurrentInGym);

// POST/DELETE routes - Yêu cầu authentication
// POST /api/diemdanh/checkin - Điểm danh bằng mã barcode
router.post('/checkin', authenticateToken, DiemDanhController.checkInByBarcode);

// POST /api/diemdanh - Tạo điểm danh thủ công
router.post('/', authenticateToken, DiemDanhController.create);

// DELETE /api/diemdanh/:madd - Xóa điểm danh
router.delete('/:madd', authenticateToken, DiemDanhController.delete);

module.exports = router;
