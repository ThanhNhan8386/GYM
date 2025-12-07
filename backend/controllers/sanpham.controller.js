const SanPhamModel = require('../models/sanpham.model');
const { generateSanPhamId } = require('../utils/generateId');

// Helper function để map tên cột từ database sang frontend
const mapSanPhamData = (sp) => {
  if (!sp) return null;
  return {
    ...sp,
    gia: sp.don_gia || sp.gia,
    ton_kho: sp.so_luong_ton !== undefined ? sp.so_luong_ton : sp.ton_kho,
  };
};

class SanPhamController {
  // Lấy tất cả sản phẩm
  static async getAll(req, res, next) {
    try {
      const sanphams = await SanPhamModel.getAll();
      const mappedData = sanphams.map(mapSanPhamData);
      res.json({
        success: true,
        data: mappedData,
        total: mappedData.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy sản phẩm còn hàng
  static async getAvailable(req, res, next) {
    try {
      const sanphams = await SanPhamModel.getAvailable();
      const mappedData = sanphams.map(mapSanPhamData);
      res.json({
        success: true,
        data: mappedData,
        total: mappedData.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy sản phẩm theo mã
  static async getById(req, res, next) {
    try {
      const { ma_sp } = req.params;
      const sanpham = await SanPhamModel.getById(ma_sp);

      if (!sanpham) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy sản phẩm',
        });
      }

      res.json({
        success: true,
        data: mapSanPhamData(sanpham),
      });
    } catch (error) {
      next(error);
    }
  }

  // Tìm kiếm sản phẩm
  static async search(req, res, next) {
    try {
      const { keyword } = req.query;
      
      if (!keyword) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập từ khóa tìm kiếm',
        });
      }

      const sanphams = await SanPhamModel.search(keyword);
      const mappedData = sanphams.map(mapSanPhamData);
      
      res.json({
        success: true,
        data: mappedData,
        total: mappedData.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thêm sản phẩm mới
  static async create(req, res, next) {
    try {
      const data = req.body;

      // Validate
      if (!data.ten_sp || !data.gia) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ thông tin bắt buộc',
        });
      }

      // Generate mã sản phẩm
      data.ma_sp = await generateSanPhamId();

      const sanpham = await SanPhamModel.create(data);

      res.status(201).json({
        success: true,
        message: 'Thêm sản phẩm thành công',
        data: mapSanPhamData(sanpham),
      });
    } catch (error) {
      next(error);
    }
  }

  // Cập nhật sản phẩm
  static async update(req, res, next) {
    try {
      const { ma_sp } = req.params;
      const data = req.body;

      const sanpham = await SanPhamModel.update(ma_sp, data);

      if (!sanpham) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy sản phẩm',
        });
      }

      res.json({
        success: true,
        message: 'Cập nhật sản phẩm thành công',
        data: mapSanPhamData(sanpham),
      });
    } catch (error) {
      next(error);
    }
  }

  // Xóa sản phẩm
  static async delete(req, res, next) {
    try {
      const { ma_sp } = req.params;

      const sanpham = await SanPhamModel.delete(ma_sp);

      if (!sanpham) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy sản phẩm',
        });
      }

      res.json({
        success: true,
        message: 'Xóa sản phẩm thành công',
        data: mapSanPhamData(sanpham),
      });
    } catch (error) {
      next(error);
    }
  }

  // Lấy sản phẩm sắp hết hàng
  static async getLowStock(req, res, next) {
    try {
      const { threshold = 10 } = req.query;
      const sanphams = await SanPhamModel.getLowStock(parseInt(threshold));
      const mappedData = sanphams.map(mapSanPhamData);

      res.json({
        success: true,
        data: mappedData,
        total: mappedData.length,
      });
    } catch (error) {
      next(error);
    }
  }

  // Thống kê sản phẩm bán chạy
  static async getBestSellers(req, res, next) {
    try {
      const { limit = 10 } = req.query;
      const sanphams = await SanPhamModel.getBestSellers(parseInt(limit));
      const mappedData = sanphams.map(mapSanPhamData);

      res.json({
        success: true,
        data: mappedData,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SanPhamController;
