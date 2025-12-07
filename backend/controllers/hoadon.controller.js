const HoaDonModel = require('../models/hoadon.model');
const SanPhamModel = require('../models/sanpham.model');
const { generateHoaDonId, generateChiTietHoaDonId } = require('../utils/generateId');

class HoaDonController {
  // Lấy tất cả hóa đơn
  static async getAll(req, res, next) {
    try {
      const hoadons = await HoaDonModel.getAll();
      res.json({
        success: true,
        data: hoadons,
        total: hoadons.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy hóa đơn theo mã
  static async getById(req, res, next) {
    try {
      const { ma_hd } = req.params;
      const hoadon = await HoaDonModel.getById(ma_hd);

      if (!hoadon) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy hóa đơn',
        });
      }

      // Lấy chi tiết hóa đơn
      const details = await HoaDonModel.getDetails(ma_hd);

      res.json({
        success: true,
        data: {
          ...hoadon,
          chi_tiet: details,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy hóa đơn theo học viên
  static async getByHocVien(req, res, next) {
    try {
      const { ma_hv } = req.params;
      const hoadons = await HoaDonModel.getByHocVien(ma_hv);

      res.json({
        success: true,
        data: hoadons,
        total: hoadons.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Tạo hóa đơn bán sản phẩm
  static async createProductInvoice(req, res, next) {
    try {
      const { ma_hv, ma_nv, san_pham, ghi_chu } = req.body;

      // Validate
      if (!san_pham || san_pham.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng chọn sản phẩm',
        });
      }

      // Tính tổng tiền và kiểm tra tồn kho
      let tong_tien = 0;
      for (const item of san_pham) {
        const sanpham = await SanPhamModel.getById(item.ma_sp);
        
        if (!sanpham) {
          return res.status(404).json({
            success: false,
            message: `Không tìm thấy sản phẩm ${item.ma_sp}`,
          });
        }

        if (sanpham.ton_kho < item.so_luong) {
          return res.status(400).json({
            success: false,
            message: `Sản phẩm ${sanpham.ten_sp} không đủ số lượng trong kho`,
          });
        }

        tong_tien += sanpham.gia * item.so_luong;
      }

      // Tạo hóa đơn
      const ma_hd = await generateHoaDonId();
      const hoadon = await HoaDonModel.create({
        ma_hd,
        ma_hv,
        ma_nv,
        ngay_lap: new Date().toISOString().split('T')[0],
        tong_tien,
        loai_hd: 'Sản phẩm',
        trang_thai: 'Đã thanh toán',
        ghi_chu,
      });

      // Tạo chi tiết hóa đơn và giảm tồn kho
      const chi_tiet = [];
      for (const item of san_pham) {
        const sanpham = await SanPhamModel.getById(item.ma_sp);
        const ma_ct = await generateChiTietHoaDonId();
        
        const detail = await HoaDonModel.addDetail({
          ma_ct,
          ma_hd,
          ma_sp: item.ma_sp,
          ma_goi: null,
          so_luong: item.so_luong,
          don_gia: sanpham.gia,
          thanh_tien: sanpham.gia * item.so_luong,
        });

        chi_tiet.push(detail);

        // Giảm tồn kho
        await SanPhamModel.decreaseStock(item.ma_sp, item.so_luong);
      }

      res.status(201).json({
        success: true,
        message: 'Tạo hóa đơn thành công',
        data: {
          ...hoadon,
          chi_tiet,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê doanh thu
  static async getRevenue(req, res, next) {
    try {
      const { start_date, end_date, type = 'date' } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập ngày bắt đầu và kết thúc',
        });
      }

      let revenue;
      if (type === 'month') {
        const year = new Date(start_date).getFullYear();
        revenue = await HoaDonModel.getRevenueByMonth(year);
      } else {
        revenue = await HoaDonModel.getRevenueByDate(start_date, end_date);
      }

      const total = await HoaDonModel.getTotalRevenue(start_date, end_date);

      res.json({
        success: true,
        data: {
          details: revenue,
          summary: total,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Cập nhật trạng thái hóa đơn
  static async updateStatus(req, res, next) {
    try {
      const { ma_hd } = req.params;
      const { trang_thai } = req.body;

      if (!trang_thai) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập trạng thái',
        });
      }

      const hoadon = await HoaDonModel.updateStatus(ma_hd, trang_thai);

      if (!hoadon) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy hóa đơn',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật trạng thái thành công',
        data: hoadon,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa hóa đơn
  static async delete(req, res, next) {
    try {
      const { ma_hd } = req.params;
      const hoadon = await HoaDonModel.delete(ma_hd);

      if (!hoadon) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy hóa đơn',
        });
      }

      res.json({
        success: true,
        message: 'Xóa hóa đơn thành công',
        data: hoadon,
      });
    } catch (error) {
      next(error);
    }
  }

  // Tạo hóa đơn từ giỏ hàng (User đặt hàng online)
  static async createFromCart(req, res, next) {
    try {
      const { ma_hv, cart } = req.body;

      // Validate
      if (!cart || cart.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Giỏ hàng trống',
        });
      }

      if (!ma_hv) {
        return res.status(400).json({
          success: false,
          message: 'Thiếu thông tin học viên',
        });
      }

      // Kiểm tra tồn kho
      for (const item of cart) {
        const sanpham = await SanPhamModel.getById(item.ma_sp);
        
        if (!sanpham) {
          return res.status(404).json({
            success: false,
            message: `Không tìm thấy sản phẩm ${item.ma_sp}`,
          });
        }

        if (sanpham.ton_kho < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Sản phẩm "${sanpham.ten_sp}" không đủ số lượng (Còn: ${sanpham.ton_kho})`,
          });
        }
      }

      // Tạo hóa đơn
      const hoadon = await HoaDonModel.createFromCart(ma_hv, cart);

      // Giảm tồn kho
      for (const item of cart) {
        await SanPhamModel.decreaseStock(item.ma_sp, item.quantity);
      }

      // Lấy chi tiết
      const details = await HoaDonModel.getDetails(hoadon.ma_hd);

      res.status(201).json({
        success: true,
        message: 'Đặt hàng thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất.',
        data: {
          ...hoadon,
          chi_tiet: details,
        },
      });
    } catch (error) {
      console.error('Error creating order from cart:', error);
      next(error);
    }
  }
}

module.exports = HoaDonController;
