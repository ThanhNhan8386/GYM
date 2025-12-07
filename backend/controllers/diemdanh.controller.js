const DiemDanhModel = require('../models/diemdanh.model');

class DiemDanhController {
  // Lấy tất cả điểm danh
  static async getAll(req, res, next) {
    try {
      const diemdanhs = await DiemDanhModel.getAll();
      res.json({
        success: true,
        data: diemdanhs,
        total: diemdanhs.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy điểm danh theo ngày
  static async getByDate(req, res, next) {
    try {
      const { date } = req.query;
      
      if (!date) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập ngày',
        });
      }

      const diemdanhs = await DiemDanhModel.getByDate(date);

      res.json({
        success: true,
        data: diemdanhs,
        total: diemdanhs.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy điểm danh theo học viên
  static async getByHocVien(req, res, next) {
    try {
      const { mahv } = req.params;
      const { start_date, end_date } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập ngày bắt đầu và kết thúc',
        });
      }

      const diemdanhs = await DiemDanhModel.getByHocVien(mahv, start_date, end_date);

      res.json({
        success: true,
        data: diemdanhs,
        total: diemdanhs.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Điểm danh bằng mã barcode
  static async checkInByBarcode(req, res, next) {
    try {
      const { ma_barcode } = req.body;

      if (!ma_barcode) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập mã barcode',
        });
      }

      const result = await DiemDanhModel.checkInByBarcode(ma_barcode);

      if (!result.success) {
        return res.status(400).json(result);
      }

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  // Tạo điểm danh thủ công
  static async create(req, res, next) {
    try {
      const { mahv, trangthai, ghi_chu } = req.body;

      if (!mahv) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng chọn học viên',
        });
      }

      const diemdanh = await DiemDanhModel.create({
        mahv,
        trangthai: trangthai || 'Hợp lệ',
        ghi_chu,
      });

      res.status(201).json({
        success: true,
        message: 'Điểm danh thành công',
        data: diemdanh,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa điểm danh
  static async delete(req, res, next) {
    try {
      const { madd } = req.params;

      const diemdanh = await DiemDanhModel.delete(madd);

      if (!diemdanh) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy bản ghi điểm danh',
        });
      }

      res.json({
        success: true,
        message: 'Xóa điểm danh thành công',
        data: diemdanh,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy danh sách học viên đang trong gym
  static async getCurrentInGym(req, res, next) {
    try {
      const members = await DiemDanhModel.getCurrentInGym();

      res.json({
        success: true,
        data: members,
        total: members.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê điểm danh
  static async getStatistics(req, res, next) {
    try {
      const { start_date, end_date } = req.query;

      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập ngày bắt đầu và kết thúc',
        });
      }

      const stats = await DiemDanhModel.getStatsByDate(start_date, end_date);
      const topMembers = await DiemDanhModel.getTopMembers(start_date, end_date, 10);

      res.json({
        success: true,
        data: {
          by_date: stats,
          top_members: topMembers,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DiemDanhController;
