const GoiTapModel = require('../models/goitap.model');
const { generateGoiTapId } = require('../utils/generateId');

class GoiTapController {
  // Lấy tất cả gói tập
  static async getAll(req, res, next) {
    try {
      const goitaps = await GoiTapModel.getAll();
      res.json({
        success: true,
        data: goitaps,
        total: goitaps.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy gói tập đang bán
  static async getActive(req, res, next) {
    try {
      const goitaps = await GoiTapModel.getActive();
      res.json({
        success: true,
        data: goitaps,
        total: goitaps.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy gói tập theo mã
  static async getById(req, res, next) {
    try {
      const { ma_goi } = req.params;
      const goitap = await GoiTapModel.getById(ma_goi);

      if (!goitap) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói tập',
        });
      }

      res.json({
        success: true,
        data: goitap,
      });
    } catch (error) {
      next(error);
    }
  }

  // Tìm kiếm gói tập
  static async search(req, res, next) {
    try {
      const { keyword } = req.query;
      
      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập từ khóa tìm kiếm',
        });
      }

      const goitaps = await GoiTapModel.search(keyword);
      
      res.json({
        success: true,
        data: goitaps,
        total: goitaps.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thêm gói tập mới
  static async create(req, res, next) {
    try {
      const data = req.body;

      // Validate
      if (!data.ten_goi || !data.thoi_han || !data.gia) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ thông tin bắt buộc',
        });
      }

      // Generate mã gói tập
      data.ma_goi = await generateGoiTapId();

      const goitap = await GoiTapModel.create(data);

      res.status(201).json({
        success: true,
        message: 'Thêm gói tập thành công',
        data: goitap,
      });
    } catch (error) {
      next(error);
    }
  }

  // Cập nhật gói tập
  static async update(req, res, next) {
    try {
      const { ma_goi } = req.params;
      const data = req.body;

      const goitap = await GoiTapModel.update(ma_goi, data);

      if (!goitap) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói tập',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật gói tập thành công',
        data: goitap,
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa gói tập
  static async delete(req, res, next) {
    try {
      const { ma_goi } = req.params;

      const goitap = await GoiTapModel.delete(ma_goi);

      if (!goitap) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy gói tập',
        });
      }

      res.json({
        success: true,
        message: 'Xóa gói tập thành công',
        data: goitap,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê gói tập
  static async getStatistics(req, res, next) {
    try {
      const stats = await GoiTapModel.getStatistics();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = GoiTapController;
