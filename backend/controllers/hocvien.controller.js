const HocVienModel = require('../models/hocvien.model');
const { generateHocVienId, generateBarcodeId } = require('../utils/generateId');

class HocVienController {
  // Lấy tất cả học viên
  static async getAll(req, res, next) {
    try {
      const hocviens = await HocVienModel.getAll();
      res.json({
        success: true,
        data: hocviens,
        total: hocviens.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy học viên theo mã
  static async getById(req, res, next) {
    try {
      const { ma_hv } = req.params;
      const hocvien = await HocVienModel.getById(ma_hv);

      if (!hocvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy học viên',
        });
      }

      res.json({
        success: true,
        data: hocvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy học viên với gói tập hiện tại
  static async getWithPackage(req, res, next) {
    try {
      const { ma_hv } = req.params;
      const hocvien = await HocVienModel.getWithCurrentPackage(ma_hv);

      if (!hocvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy học viên',
        });
      }

      res.json({
        success: true,
        data: hocvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Tìm kiếm học viên
  static async search(req, res, next) {
    try {
      const { keyword } = req.query;
      
      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập từ khóa tìm kiếm',
        });
      }

      const hocviens = await HocVienModel.search(keyword);
      
      res.json({
        success: true,
        data: hocviens,
        total: hocviens.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thêm học viên mới
  static async create(req, res, next) {
    try {
      const data = req.body;

      // Validate dữ liệu
      if (!data.ten_hv || !data.sdt) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ thông tin bắt buộc (tên, số điện thoại)',
        });
      }

      // Generate mã học viên và barcode
      data.ma_hv = await generateHocVienId();
      data.ma_barcode = await generateBarcodeId();

      const hocvien = await HocVienModel.create(data);

      res.status(201).json({
        success: true,
        message: 'Thêm học viên thành công',
        data: hocvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Cập nhật học viên
  static async update(req, res, next) {
    try {
      const { ma_hv } = req.params;
      const data = req.body;

      const hocvien = await HocVienModel.update(ma_hv, data);

      if (!hocvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy học viên',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật học viên thành công',
        data: hocvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa học viên (soft delete)
  static async delete(req, res, next) {
    try {
      const { ma_hv } = req.params;

      // Kiểm tra xem học viên có dữ liệu liên quan không
      const hasRelatedData = await HocVienModel.hasRelatedData(ma_hv);

      if (hasRelatedData) {
        // Soft delete - chỉ đổi trạng thái
        const hocvien = await HocVienModel.softDelete(ma_hv);
        
        if (!hocvien) {
          return res.status(404).json({
            success: false,
            message: 'Không tìm thấy học viên',
          });
        }

        return res.json({
          success: true,
          message: 'Đã vô hiệu hóa học viên (có dữ liệu đăng ký/hóa đơn liên quan)',
          data: hocvien,
        });
      }

      // Hard delete - xóa thật nếu không có dữ liệu liên quan
      const hocvien = await HocVienModel.delete(ma_hv);

      if (!hocvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy học viên',
        });
      }

      res.json({
        success: true,
        message: 'Xóa học viên thành công',
        data: hocvien,
      });
    } catch (error) {
      // Xử lý lỗi foreign key constraint
      if (error.code === '23503') {
        return res.status(400).json({
          success: false,
          message: 'Không thể xóa học viên vì có dữ liệu đăng ký gói hoặc hóa đơn liên quan. Học viên đã được chuyển sang trạng thái "Đã xóa".',
        });
      }
      next(error);
    }
  }

  // Thống kê học viên
  static async getStatistics(req, res, next) {
    try {
      const stats = await HocVienModel.countByStatus();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = HocVienController;
