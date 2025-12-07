const NhanVienModel = require('../models/nhanvien.model');
const { generateNhanVienId } = require('../utils/generateId');

class NhanVienController {
  // Lấy tất cả nhân viên
  static async getAll(req, res, next) {
    try {
      const nhanviens = await NhanVienModel.getAll();
      res.json({
        success: true,
        data: nhanviens,
        total: nhanviens.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy nhân viên theo mã
  static async getById(req, res, next) {
    try {
      const { ma_nv } = req.params;
      const nhanvien = await NhanVienModel.getById(ma_nv);

      if (!nhanvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên',
        });
      }

      res.json({
        success: true,
        data: nhanvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Tìm kiếm nhân viên
  static async search(req, res, next) {
    try {
      const { keyword } = req.query;
      
      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập từ khóa tìm kiếm',
        });
      }

      const nhanviens = await NhanVienModel.search(keyword);
      
      res.json({
        success: true,
        data: nhanviens,
        total: nhanviens.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thêm nhân viên mới
  static async create(req, res, next) {
    try {
      const data = req.body;

      // Validate
      if (!data.ten_nv || !data.chuc_vu) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ thông tin bắt buộc',
        });
      }

      // Generate mã nhân viên
      data.ma_nv = await generateNhanVienId();

      const nhanvien = await NhanVienModel.create(data);

      res.status(201).json({
        success: true,
        message: 'Thêm nhân viên thành công',
        data: nhanvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Cập nhật nhân viên
  static async update(req, res, next) {
    try {
      const { ma_nv } = req.params;
      const data = req.body;

      const nhanvien = await NhanVienModel.update(ma_nv, data);

      if (!nhanvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật nhân viên thành công',
        data: nhanvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa nhân viên
  static async delete(req, res, next) {
    try {
      const { ma_nv } = req.params;

      const nhanvien = await NhanVienModel.delete(ma_nv);

      if (!nhanvien) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy nhân viên',
        });
      }

      res.json({
        success: true,
        message: 'Xóa nhân viên thành công',
        data: nhanvien,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê nhân viên theo chức vụ
  static async getStatistics(req, res, next) {
    try {
      const stats = await NhanVienModel.countByPosition();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = NhanVienController;
