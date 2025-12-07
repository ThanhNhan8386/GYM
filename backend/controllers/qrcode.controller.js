const { query, getOne } = require('../config/db');
const DiemDanhModel = require('../models/diemdanh.model');

class QRCodeController {
  // Tạo mã QR cho gói đăng ký
  static async generateQRCode(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;

      const sql = `SELECT public.generate_qr_data($1) as qr_data`;
      const result = await query(sql, [ma_dang_ky]);

      if (!result.rows[0].qr_data) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói đăng ký',
        });
      }

      res.json({
        success: true,
        message: 'Tạo mã QR thành công',
        data: {
          qr_data: result.rows[0].qr_data,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy thông tin QR code của gói đăng ký
  static async getQRCode(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;

      const sql = `
        SELECT 
          dk.ma_dang_ky,
          dk.ma_hv,
          hv.ten_hv,
          hv.sdt,
          gt.ten_goi,
          dk.ngay_bat_dau,
          dk.ngay_ket_thuc,
          dk.trang_thai,
          dk.qr_code,
          dk.qr_code_generated_at,
          CASE 
            WHEN dk.ngay_ket_thuc >= CURRENT_DATE THEN TRUE
            ELSE FALSE
          END as is_valid,
          (dk.ngay_ket_thuc - CURRENT_DATE) as days_remaining
        FROM dang_ky_goi dk
        JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
        JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
        WHERE dk.ma_dang_ky = $1
      `;

      const result = await getOne(sql, [ma_dang_ky]);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói đăng ký',
        });
      }

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xác thực QR code và thực hiện điểm danh
  static async validateAndCheckIn(req, res, next) {
    try {
      const { qr_code } = req.body;

      if (!qr_code) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp mã QR',
        });
      }

      // Validate QR code
      const validateSql = `SELECT * FROM public.validate_qr_checkin($1)`;
      const validateResult = await query(validateSql, [qr_code]);
      const validation = validateResult.rows[0];

      if (!validation.is_valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
          data: {
            ma_hv: validation.ma_hv,
            ten_hv: validation.ten_hv,
            ten_goi: validation.ten_goi,
            ngay_het_han: validation.ngay_het_han,
            days_remaining: validation.days_remaining,
          },
        });
      }

      // Check if already checked in today
      const todayCheckIn = await DiemDanhModel.getTodayCheckIn(validation.ma_hv);

      if (todayCheckIn) {
        // Already checked in - perform checkout (Rời phòng)
        const checkout = await DiemDanhModel.checkOut(todayCheckIn.madd);
        const phutTap = Math.round(
          (new Date(checkout.thoigianra) - new Date(checkout.thoigianvao)) / 60000
        );

        return res.json({
          success: true,
          action: 'checkout',
          trang_thai: 'Rời phòng',
          message: `${validation.ten_hv} đã rời phòng! Thời gian tập: ${phutTap} phút`,
          data: {
            ...checkout,
            ten_hv: validation.ten_hv,
            ten_goi: validation.ten_goi,
            phut_tap: phutTap,
            ma_dang_ky: validation.ma_dang_ky,
            trang_thai_hien_tai: 'Rời phòng',
          },
        });
      } else {
        // Not checked in yet - perform checkin (Đang tập)
        const checkin = await DiemDanhModel.create({
          mahv: validation.ma_hv,
          trangthai: 'Hợp lệ',
          ghi_chu: `QR: ${validation.ma_dang_ky} - ${validation.ten_goi} - Còn ${validation.days_remaining} ngày`,
        });

        return res.json({
          success: true,
          action: 'checkin',
          trang_thai: 'Đang tập',
          message: `Chào mừng ${validation.ten_hv}! Đang tập`,
          data: {
            ...checkin,
            ten_hv: validation.ten_hv,
            ten_goi: validation.ten_goi,
            ngay_het_han: validation.ngay_het_han,
            days_remaining: validation.days_remaining,
            ma_dang_ky: validation.ma_dang_ky,
            trang_thai_hien_tai: 'Đang tập',
          },
        });
      }
    } catch (error) {
      console.error('Error in validateAndCheckIn:', error);
      next(error);
    }
  }

  // Lấy danh sách gói tập có QR code của học viên
  static async getMyQRCodes(req, res, next) {
    try {
      const { ma_hv } = req.params;

      const sql = `
        SELECT 
          dk.ma_dang_ky,
          gt.ten_goi,
          dk.ngay_bat_dau,
          dk.ngay_ket_thuc,
          dk.trang_thai,
          dk.qr_code,
          dk.qr_code_generated_at,
          CASE 
            WHEN dk.ngay_ket_thuc >= CURRENT_DATE THEN TRUE
            ELSE FALSE
          END as is_valid,
          (dk.ngay_ket_thuc - CURRENT_DATE) as days_remaining
        FROM dang_ky_goi dk
        JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
        WHERE dk.ma_hv = $1
          AND dk.qr_code IS NOT NULL
        ORDER BY dk.ngay_bat_dau DESC
      `;

      const result = await query(sql, [ma_hv]);

      res.json({
        success: true,
        data: result.rows,
        total: result.rows.length,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = QRCodeController;
