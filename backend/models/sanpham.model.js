const { query, getOne, getMany } = require('../config/db');

class SanPhamModel {
  // Lấy tất cả sản phẩm
  static async getAll() {
    const sql = `SELECT * FROM san_pham ORDER BY created_at DESC`;
    return await getMany(sql);
  }

  // Lấy sản phẩm còn hàng
  static async getAvailable() {
    const sql = `SELECT * FROM san_pham WHERE so_luong_ton > 0 AND trang_thai = 'Còn hàng' ORDER BY ten_sp`;
    return await getMany(sql);
  }

  // Lấy sản phẩm theo mã
  static async getById(ma_sp) {
    const sql = `SELECT * FROM san_pham WHERE ma_sp = $1`;
    return await getOne(sql, [ma_sp]);
  }

  // Tìm kiếm sản phẩm
  static async search(keyword) {
    const sql = `
      SELECT * FROM san_pham 
      WHERE ten_sp ILIKE $1 OR mo_ta ILIKE $1
      ORDER BY ten_sp
    `;
    return await getMany(sql, [`%${keyword}%`]);
  }

  // Thêm sản phẩm mới
  static async create(data) {
    const sql = `
      INSERT INTO san_pham (
        ma_sp, ten_sp, don_gia, so_luong_ton, mo_ta, trang_thai, hinh_anh
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      data.ma_sp,
      data.ten_sp,
      data.gia,
      data.ton_kho || 0,
      data.mo_ta,
      data.trang_thai || 'Còn hàng',
      data.hinh_anh || null,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật sản phẩm
  static async update(ma_sp, data) {
    const sql = `
      UPDATE san_pham SET
        ten_sp = $1,
        don_gia = $2,
        so_luong_ton = $3,
        mo_ta = $4,
        trang_thai = $5,
        hinh_anh = $6
      WHERE ma_sp = $7
      RETURNING *
    `;
    const values = [
      data.ten_sp,
      data.gia,
      data.ton_kho,
      data.mo_ta,
      data.trang_thai,
      data.hinh_anh,
      ma_sp,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật tồn kho
  static async updateStock(ma_sp, quantity) {
    const sql = `
      UPDATE san_pham SET
        so_luong_ton = so_luong_ton + $1,
        trang_thai = CASE 
          WHEN so_luong_ton + $1 <= 0 THEN 'Hết hàng'
          ELSE 'Còn hàng'
        END
      WHERE ma_sp = $2
      RETURNING *
    `;
    const result = await query(sql, [quantity, ma_sp]);
    return result.rows[0];
  }

  // Giảm tồn kho khi bán
  static async decreaseStock(ma_sp, quantity) {
    return await this.updateStock(ma_sp, -quantity);
  }

  // Tăng tồn kho khi nhập
  static async increaseStock(ma_sp, quantity) {
    return await this.updateStock(ma_sp, quantity);
  }

  // Xóa sản phẩm
  static async delete(ma_sp) {
    const sql = `DELETE FROM san_pham WHERE ma_sp = $1 RETURNING *`;
    const result = await query(sql, [ma_sp]);
    return result.rows[0];
  }

  // Lấy sản phẩm sắp hết hàng
  static async getLowStock(threshold = 10) {
    const sql = `
      SELECT * FROM san_pham 
      WHERE so_luong_ton <= $1 AND so_luong_ton > 0
      ORDER BY so_luong_ton ASC
    `;
    return await getMany(sql, [threshold]);
  }

  // Thống kê sản phẩm bán chạy
  static async getBestSellers(limit = 10) {
    const sql = `
      SELECT sp.*, 
             COUNT(ct.ma_ct) as so_lan_ban,
             SUM(ct.so_luong) as tong_so_luong,
             SUM(ct.thanh_tien) as doanh_thu
      FROM san_pham sp
      LEFT JOIN chi_tiet_hoa_don ct ON sp.ma_sp = ct.ma_sp
      GROUP BY sp.ma_sp
      ORDER BY tong_so_luong DESC
      LIMIT $1
    `;
    return await getMany(sql, [limit]);
  }
}

module.exports = SanPhamModel;
