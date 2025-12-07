const DangKyGoiModel = require('../models/dangkigoi.model');
const GoiTapModel = require('../models/goitap.model');
const HoaDonModel = require('../models/hoadon.model');
const { generateDangKyGoiId, generateHoaDonId, generateChiTietHoaDonId } = require('../utils/generateId');
const { sendApprovalEmail, sendRejectionEmail } = require('../services/email.service');
const { query } = require('../config/db');

class DangKyGoiController {
  // Lấy tất cả đăng ký
  static async getAll(req, res, next) {
    try {
      const dangkys = await DangKyGoiModel.getAll();
      res.json({
        success: true,
        data: dangkys,
        total: dangkys.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy đăng ký theo mã
  static async getById(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;
      const dangky = await DangKyGoiModel.getById(ma_dang_ky);

      if (!dangky) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đăng ký',
        });
      }

      res.json({
        success: true,
        data: dangky,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy đăng ký theo học viên
  static async getByHocVien(req, res, next) {
    try {
      const { ma_hv } = req.params;
      const dangkys = await DangKyGoiModel.getByHocVien(ma_hv);

      res.json({
        success: true,
        data: dangkys,
        total: dangkys.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Đăng ký gói tập mới
  static async create(req, res, next) {
    try {
      const { ma_hv, ma_goi, ngay_bat_dau, ngay_ket_thuc, gia, trang_thai, ghi_chu } = req.body;

      // Validate
      if (!ma_hv || !ma_goi) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ thông tin',
        });
      }

      // Lấy thông tin gói tập
      const goitap = await GoiTapModel.getById(ma_goi);
      if (!goitap) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói tập',
        });
      }

      // Generate mã đăng ký
      const ma_dang_ky = await generateDangKyGoiId();

      // Tạo đăng ký
      const dangky = await DangKyGoiModel.create({
        ma_dang_ky,
        ma_hv,
        ma_goi,
        ngay_bat_dau: ngay_bat_dau || new Date().toISOString().split('T')[0],
        ngay_ket_thuc: ngay_ket_thuc,
        gia: gia || goitap.gia,
        trang_thai: trang_thai || 'Đang xử lý',
        loai_gd: 'Đăng ký mới',
        ghi_chu,
      });

      res.status(201).json({
        success: true,
        message: 'Đăng ký gói tập thành công! Yêu cầu của bạn đang được xử lý, chúng tôi sẽ gửi email thông báo sau khi admin duyệt.',
        data: dangky,
      });
    } catch (error) {
      next(error);
    }
  }

  // Duyệt đăng ký gói tập
  static async approve(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;
      const { ghi_chu } = req.body;

      // Lấy thông tin đăng ký
      const dangky = await DangKyGoiModel.getById(ma_dang_ky);
      if (!dangky) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đăng ký',
        });
      }

      // Cập nhật trạng thái thành "Đang hoạt động" sau khi duyệt
      const updated = await DangKyGoiModel.updateStatus(
        ma_dang_ky,
        'Đang hoạt động',
        ghi_chu || 'Đã được admin duyệt'
      );

      // Tự động sinh QR code sau khi duyệt
      try {
        const qrSql = `
          UPDATE dang_ky_goi 
          SET qr_code = public.generate_qr_data($1),
              qr_code_generated_at = CURRENT_TIMESTAMP
          WHERE ma_dang_ky = $1 AND qr_code IS NULL
        `;
        await query(qrSql, [ma_dang_ky]);
        console.log(`✅ QR Code đã được tạo cho ${ma_dang_ky}`);
      } catch (qrError) {
        console.error('Lỗi tạo QR code:', qrError);
        // Không throw error, vẫn tiếp tục
      }

      // Gửi email thông báo cho học viên
      if (dangky.email) {
        try {
          await sendApprovalEmail(dangky.email, dangky);
          console.log(`📧 Email duyệt đã gửi đến ${dangky.email}`);
        } catch (emailError) {
          console.error('Lỗi gửi email:', emailError);
          // Không throw error, vẫn trả về success
        }
      }

      res.json({
        success: true,
        message: 'Duyệt đăng ký thành công! Gói tập đã được kích hoạt và email thông báo đã được gửi đến học viên.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Từ chối đăng ký gói tập
  static async reject(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;
      const { ghi_chu } = req.body;

      // Lấy thông tin đăng ký
      const dangky = await DangKyGoiModel.getById(ma_dang_ky);
      if (!dangky) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đăng ký',
        });
      }

      // Cập nhật trạng thái
      const updated = await DangKyGoiModel.updateStatus(
        ma_dang_ky,
        'Đã từ chối',
        ghi_chu || 'Đã bị admin từ chối'
      );

      // Gửi email thông báo cho học viên
      if (dangky.email) {
        try {
          await sendRejectionEmail(dangky.email, dangky, ghi_chu || 'Không đáp ứng yêu cầu');
          console.log(`📧 Email từ chối đã gửi đến ${dangky.email}`);
        } catch (emailError) {
          console.error('Lỗi gửi email:', emailError);
          // Không throw error, vẫn trả về success
        }
      }

      res.json({
        success: true,
        message: 'Từ chối đăng ký thành công và đã gửi email thông báo',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Gia hạn gói tập
  static async extend(req, res, next) {
    try {
      const { ma_hv, ma_goi, ma_nv, ghi_chu } = req.body;

      // Lấy gói hiện tại
      const currentPackage = await DangKyGoiModel.getActiveByHocVien(ma_hv);
      
      // Lấy thông tin gói tập
      const goitap = await GoiTapModel.getById(ma_goi);
      if (!goitap) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói tập',
        });
      }

      // Tính ngày bắt đầu và kết thúc
      let ngay_bat_dau = new Date();
      
      // Nếu còn gói cũ, bắt đầu từ ngày kết thúc gói cũ
      if (currentPackage && new Date(currentPackage.ngay_ket_thuc) > new Date()) {
        ngay_bat_dau = new Date(currentPackage.ngay_ket_thuc);
        ngay_bat_dau.setDate(ngay_bat_dau.getDate() + 1);
      }

      const ngay_ket_thuc = new Date(ngay_bat_dau);
      ngay_ket_thuc.setDate(ngay_ket_thuc.getDate() + goitap.thoi_han);

      // Generate mã đăng ký
      const ma_dang_ky = await generateDangKyGoiId();

      // Tạo đăng ký mới
      const dangky = await DangKyGoiModel.create({
        ma_dang_ky,
        ma_hv,
        ma_goi,
        ngay_bat_dau: ngay_bat_dau.toISOString().split('T')[0],
        ngay_ket_thuc: ngay_ket_thuc.toISOString().split('T')[0],
        trang_thai: 'Đang hoạt động',
        ghi_chu: ghi_chu || 'Gia hạn gói tập',
      });

      // Tạo hóa đơn
      const ma_hd = await generateHoaDonId();
      const hoadon = await HoaDonModel.create({
        ma_hd,
        ma_hv,
        ma_nv,
        ngay_lap: new Date().toISOString().split('T')[0],
        tong_tien: goitap.gia,
        loai_hd: 'Gói tập',
        trang_thai: 'Đã thanh toán',
        ghi_chu: `Gia hạn ${goitap.ten_goi}`,
      });

      // Tạo chi tiết hóa đơn
      const ma_ct = await generateChiTietHoaDonId();
      await HoaDonModel.addDetail({
        ma_ct,
        ma_hd,
        ma_sp: null,
        ma_goi,
        so_luong: 1,
        don_gia: goitap.gia,
        thanh_tien: goitap.gia,
      });

      res.status(201).json({
        success: true,
        message: 'Gia hạn gói tập thành công',
        data: {
          dangky,
          hoadon,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Hủy gói tập
  static async cancel(req, res, next) {
    try {
      const { ma_dang_ky } = req.params;
      const { ghi_chu } = req.body;

      const dangky = await DangKyGoiModel.cancel(ma_dang_ky, ghi_chu || 'Hủy gói tập');

      if (!dangky) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy đăng ký',
        });
      }

      res.json({
        success: true,
        message: 'Hủy gói tập thành công',
        data: dangky,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy danh sách gói sắp hết hạn
  static async getExpiringSoon(req, res, next) {
    try {
      const { days = 7 } = req.query;
      const dangkys = await DangKyGoiModel.getExpiringSoon(parseInt(days));

      res.json({
        success: true,
        data: dangkys,
        total: dangkys.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy danh sách gói đã hết hạn
  static async getExpired(req, res, next) {
    try {
      const dangkys = await DangKyGoiModel.getExpired();

      res.json({
        success: true,
        data: dangkys,
        total: dangkys.length,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DangKyGoiController;
