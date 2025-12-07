const { query, getOne, getMany } = require('../config/db');

class DangKyGoiModel {
  // Lấy tất cả đăng ký
  static async getAll() {
    const sql = `
      SELECT dk.*, hv.ten_hv, hv.sdt, gt.ten_goi, gt.gia
      FROM dang_ky_goi dk
      JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      ORDER BY dk.created_at DESC
    `;
    return await getMany(sql);
  }

  // Lấy đăng ký theo mã
  static async getById(ma_dang_ky) {
    const sql = `
      SELECT dk.*, hv.ten_hv, hv.sdt, hv.email, gt.ten_goi, gt.gia
      FROM dang_ky_goi dk
      JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dk.ma_dang_ky = $1
    `;
    return await getOne(sql, [ma_dang_ky]);
  }

  // Lấy đăng ký theo học viên
  static async getByHocVien(ma_hv) {
    const sql = `
      SELECT dk.*, gt.ten_goi, gt.gia, gt.thoi_han
      FROM dang_ky_goi dk
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dk.ma_hv = $1
      ORDER BY dk.ngay_bat_dau DESC
    `;
    return await getMany(sql, [ma_hv]);
  }

  // Lấy gói đang hoạt động của học viên
  static async getActiveByHocVien(ma_hv) {
    const sql = `
      SELECT dk.*, gt.ten_goi, gt.gia, gt.thoi_han
      FROM dang_ky_goi dk
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dk.ma_hv = $1 
        AND dk.trang_thai = 'Đang hoạt động'
        AND dk.ngay_ket_thuc >= CURRENT_DATE
      ORDER BY dk.ngay_bat_dau DESC
      LIMIT 1
    `;
    return await getOne(sql, [ma_hv]);
  }

  // Thêm đăng ký mới
  static async create(data) {
    const sql = `
      INSERT INTO dang_ky_goi (
        ma_dang_ky, ma_hv, ma_goi, ngay_bat_dau, 
        ngay_ket_thuc, gia, trang_thai, loai_gd, ghi_chu
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const values = [
      data.ma_dang_ky,
      data.ma_hv,
      data.ma_goi,
      data.ngay_bat_dau,
      data.ngay_ket_thuc,
      data.gia,
      data.trang_thai || 'Đang hoạt động',
      data.loai_gd || 'Đăng ký mới',
      data.ghi_chu,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật trạng thái đăng ký
  static async updateStatus(ma_dang_ky, trang_thai, ghi_chu) {
    const sql = `
      UPDATE dang_ky_goi SET
        trang_thai = $1,
        ghi_chu = $2
      WHERE ma_dang_ky = $3
      RETURNING *
    `;
    const result = await query(sql, [trang_thai, ghi_chu, ma_dang_ky]);
    return result.rows[0];
  }

  // Gia hạn gói (tạo đăng ký mới)
  static async extend(data) {
    return await this.create(data);
  }

  // Hủy gói
  static async cancel(ma_dang_ky, ghi_chu) {
    return await this.updateStatus(ma_dang_ky, 'Đã hủy', ghi_chu);
  }

  // Lấy danh sách gói sắp hết hạn (trong vòng N ngày)
  static async getExpiringSoon(days = 7) {
    const sql = `
      SELECT dk.*, hv.ten_hv, hv.sdt, hv.email, gt.ten_goi
      FROM dang_ky_goi dk
      JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dk.trang_thai = 'Đang hoạt động'
        AND dk.ngay_ket_thuc BETWEEN CURRENT_DATE AND CURRENT_DATE + $1
      ORDER BY dk.ngay_ket_thuc ASC
    `;
    return await getMany(sql, [days]);
  }

  // Lấy danh sách gói đã hết hạn
  static async getExpired() {
    const sql = `
      SELECT dk.*, hv.ten_hv, hv.sdt, gt.ten_goi
      FROM dang_ky_goi dk
      JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
      JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dk.trang_thai = 'Đang hoạt động'
        AND dk.ngay_ket_thuc < CURRENT_DATE
      ORDER BY dk.ngay_ket_thuc DESC
    `;
    return await getMany(sql);
  }

  // Xóa đăng ký
  static async delete(ma_dang_ky) {
    const sql = `DELETE FROM dang_ky_goi WHERE ma_dang_ky = $1 RETURNING *`;
    const result = await query(sql, [ma_dang_ky]);
    return result.rows[0];
  }
}

module.exports = DangKyGoiModel;
