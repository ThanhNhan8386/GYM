const express = require('express');
const router = express.Router();
const ThongKeController = require('../controllers/thongke.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// GET routes - Không cần authentication (để test)

// GET /api/thongke/dashboard - Dashboard tổng quan
router.get('/dashboard', ThongKeController.getDashboard);

// GET /api/thongke/revenue-by-month?year=2024 - Doanh thu theo tháng
router.get('/revenue-by-month', ThongKeController.getRevenueByMonth);

// GET /api/thongke/new-members-by-month?year=2024 - Học viên mới theo tháng
router.get('/new-members-by-month', ThongKeController.getNewMembersByMonth);

// GET /api/thongke/checkins-by-month?year=2024 - Điểm danh theo tháng
router.get('/checkins-by-month', ThongKeController.getCheckInsByMonth);

// GET /api/thongke/top-products?limit=10 - Top sản phẩm bán chạy
router.get('/top-products', ThongKeController.getTopProducts);

// GET /api/thongke/report?start_date=...&end_date=... - Báo cáo tổng hợp
router.get('/report', ThongKeController.getComprehensiveReport);

module.exports = router;
