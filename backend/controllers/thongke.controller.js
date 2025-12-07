const { query, getOne, getMany } = require('../config/db');

class ThongKeController {
  // Dashboard tổng quan
  static async getDashboard(req, res, next) {
    try {
      // Tổng số học viên
      const totalMembers = await getOne(`SELECT COUNT(*) as total FROM HOCVIEN`);
      
      // Học viên đang tập
      const activeMembers = await getOne(`
        SELECT COUNT(DISTINCT hv.ma_hv) as total 
        FROM HOCVIEN hv
        JOIN DANGKIGOI dk ON hv.ma_hv = dk.ma_hv
        WHERE dk.trang_thai = 'Đang hoạt động'
          AND dk.ngay_ket_thuc >= CURRENT_DATE
      `);

      // Học viên sắp hết hạn (7 ngày)
      const expiringSoon = await getOne(`
        SELECT COUNT(*) as total 
        FROM DANGKIGOI
        WHERE trang_thai = 'Đang hoạt động'
          AND ngay_ket_thuc BETWEEN CURRENT_DATE AND CURRENT_DATE + 7
      `);

      // Doanh thu tháng này
      const currentMonthRevenue = await getOne(`
        SELECT COALESCE(SUM(tong_tien), 0) as total
        FROM HOADON
        WHERE EXTRACT(MONTH FROM ngay_lap) = EXTRACT(MONTH FROM CURRENT_DATE)
          AND EXTRACT(YEAR FROM ngay_lap) = EXTRACT(YEAR FROM CURRENT_DATE)
          AND trang_thai = 'Đã thanh toán'
      `);

      // Doanh thu hôm nay
      const todayRevenue = await getOne(`
        SELECT COALESCE(SUM(tong_tien), 0) as total
        FROM HOADON
        WHERE ngay_lap = CURRENT_DATE
          AND trang_thai = 'Đã thanh toán'
      `);

      // Số lượt tập hôm nay
      const todayCheckIns = await getOne(`
        SELECT COUNT(*) as total
        FROM DIEMDANH
        WHERE ngay_diemdanh = CURRENT_DATE
      `);

      // Sản phẩm sắp hết hàng
      const lowStockProducts = await getMany(`
        SELECT ma_sp, ten_sp, so_luong_ton as ton_kho
        FROM san_pham
        WHERE so_luong_ton <= 10 AND so_luong_ton > 0
        ORDER BY so_luong_ton ASC
        LIMIT 5
      `);

      // Gói tập phổ biến
      const popularPackages = await getMany(`
        SELECT gt.ten_goi, COUNT(dk.ma_dang_ky) as so_luong
        FROM GOITAP gt
        LEFT JOIN DANGKIGOI dk ON gt.ma_goi = dk.ma_goi
        GROUP BY gt.ma_goi, gt.ten_goi
        ORDER BY so_luong DESC
        LIMIT 5
      `);

      res.json({
        success: true,
        data: {
          members: {
            total: parseInt(totalMembers.total),
            active: parseInt(activeMembers.total),
            expiring_soon: parseInt(expiringSoon.total),
          },
          revenue: {
            today: parseFloat(todayRevenue.total),
            this_month: parseFloat(currentMonthRevenue.total),
          },
          check_ins: {
            today: parseInt(todayCheckIns.total),
          },
          low_stock_products: lowStockProducts,
          popular_packages: popularPackages,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê doanh thu theo tháng
  static async getRevenueByMonth(req, res, next) {
    try {
      const { year } = req.query;
      const targetYear = year || new Date().getFullYear();

      const revenue = await getMany(`
        SELECT 
          EXTRACT(MONTH FROM ngay_lap) as thang,
          loai_hd,
          COALESCE(SUM(tong_tien), 0) as doanh_thu,
          COUNT(*) as so_hoa_don
        FROM HOADON
        WHERE EXTRACT(YEAR FROM ngay_lap) = $1
          AND trang_thai = 'Đã thanh toán'
        GROUP BY EXTRACT(MONTH FROM ngay_lap), loai_hd
        ORDER BY thang
      `, [targetYear]);

      res.json({
        success: true,
        data: revenue,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê học viên mới theo tháng
  static async getNewMembersByMonth(req, res, next) {
    try {
      const { year } = req.query;
      const targetYear = year || new Date().getFullYear();

      const members = await getMany(`
        SELECT 
          EXTRACT(MONTH FROM ngay_dang_ky) as thang,
          COUNT(*) as so_luong
        FROM HOCVIEN
        WHERE EXTRACT(YEAR FROM ngay_dang_ky) = $1
        GROUP BY EXTRACT(MONTH FROM ngay_dang_ky)
        ORDER BY thang
      `, [targetYear]);

      res.json({
        success: true,
        data: members,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê điểm danh theo tháng
  static async getCheckInsByMonth(req, res, next) {
    try {
      const { year } = req.query;
      const targetYear = year || new Date().getFullYear();

      const checkIns = await getMany(`
        SELECT 
          EXTRACT(MONTH FROM ngay_diemdanh) as thang,
          COUNT(*) as so_luot_tap,
          COUNT(DISTINCT ma_hv) as so_hoc_vien
        FROM DIEMDANH
        WHERE EXTRACT(YEAR FROM ngay_diemdanh) = $1
        GROUP BY EXTRACT(MONTH FROM ngay_diemdanh)
        ORDER BY thang
      `, [targetYear]);

      res.json({
        success: true,
        data: checkIns,
      });
    } catch (error) {
      next(error);
    }
  }

  // Top sản phẩm bán chạy
  static async getTopProducts(req, res, next) {
    try {
      const { limit = 10 } = req.query;

      const products = await getMany(`
        SELECT 
          sp.ma_sp,
          sp.ten_sp,
          sp.don_gia as gia,
          COALESCE(SUM(ct.so_luong), 0) as tong_ban,
          COALESCE(SUM(ct.thanh_tien), 0) as doanh_thu
        FROM san_pham sp
        LEFT JOIN chi_tiet_hoa_don ct ON sp.ma_sp = ct.ma_sp
        GROUP BY sp.ma_sp, sp.ten_sp, sp.don_gia
        ORDER BY tong_ban DESC
        LIMIT $1
      `, [limit]);

      res.json({
        success: true,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  }

  // Báo cáo tổng hợp
  static async getComprehensiveReport(req, res, next) {
    try {
      const { start_date, end_date } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập ngày bắt đầu và kết thúc',
        });
      }

      // Doanh thu
      const revenue = await getOne(`
        SELECT 
          COUNT(*) as tong_hoa_don,
          COALESCE(SUM(tong_tien), 0) as tong_doanh_thu
        FROM HOADON
        WHERE ngay_lap BETWEEN $1 AND $2
          AND trang_thai = 'Đã thanh toán'
      `, [start_date, end_date]);

      // Học viên mới
      const newMembers = await getOne(`
        SELECT COUNT(*) as total
        FROM HOCVIEN
        WHERE ngay_dang_ky BETWEEN $1 AND $2
      `, [start_date, end_date]);

      // Đăng ký gói mới
      const newRegistrations = await getOne(`
        SELECT COUNT(*) as total
        FROM DANGKIGOI
        WHERE ngay_bat_dau BETWEEN $1 AND $2
      `, [start_date, end_date]);

      // Lượt tập
      const checkIns = await getOne(`
        SELECT 
          COUNT(*) as tong_luot_tap,
          COUNT(DISTINCT ma_hv) as so_hoc_vien
        FROM DIEMDANH
        WHERE ngay_diemdanh BETWEEN $1 AND $2
      `, [start_date, end_date]);

      res.json({
        success: true,
        data: {
          period: { start_date, end_date },
          revenue: {
            total_invoices: parseInt(revenue.tong_hoa_don),
            total_revenue: parseFloat(revenue.tong_doanh_thu),
          },
          members: {
            new_members: parseInt(newMembers.total),
            new_registrations: parseInt(newRegistrations.total),
          },
          check_ins: {
            total_check_ins: parseInt(checkIns.tong_luot_tap),
            unique_members: parseInt(checkIns.so_hoc_vien),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ThongKeController;
