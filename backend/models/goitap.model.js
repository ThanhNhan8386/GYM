const { query, getOne, getMany } = require('../config/db');

class GoiTapModel {
  // Lấy tất cả gói tập
  static async getAll() {
    const sql = `SELECT * FROM goi_tap ORDER BY gia ASC`;
    return await getMany(sql);
  }

  // Lấy gói tập đang bán
  static async getActive() {
    const sql = `SELECT * FROM goi_tap WHERE trang_thai = 'Đang bán' ORDER BY gia ASC`;
    return await getMany(sql);
  }

  // Lấy gói tập theo mã
  static async getById(ma_goi) {
    const sql = `SELECT * FROM goi_tap WHERE ma_goi = $1`;
    return await getOne(sql, [ma_goi]);
  }

  // Tìm kiếm gói tập
  static async search(keyword) {
    const sql = `
      SELECT * FROM goi_tap 
      WHERE ten_goi ILIKE $1 OR mo_ta ILIKE $1
      ORDER BY gia ASC
    `;
    return await getMany(sql, [`%${keyword}%`]);
  }

  // Thêm gói tập mới
  static async create(data) {
    const sql = `
      INSERT INTO goi_tap (
        ma_goi, ten_goi, thoi_han, gia, mo_ta, uu_dai, trang_thai
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const values = [
      data.ma_goi,
      data.ten_goi,
      data.thoi_han,
      data.gia,
      data.mo_ta,
      data.uu_dai,
      data.trang_thai || 'Đang bán',
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật gói tập
  static async update(ma_goi, data) {
    const sql = `
      UPDATE goi_tap SET
        ten_goi = $1,
        thoi_han = $2,
        gia = $3,
        mo_ta = $4,
        uu_dai = $5,
        trang_thai = $6
      WHERE ma_goi = $7
      RETURNING *
    `;
    const values = [
      data.ten_goi,
      data.thoi_han,
      data.gia,
      data.mo_ta,
      data.uu_dai,
      data.trang_thai,
      ma_goi,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Xóa gói tập
  static async delete(ma_goi) {
    const sql = `DELETE FROM goi_tap WHERE ma_goi = $1 RETURNING *`;
    const result = await query(sql, [ma_goi]);
    return result.rows[0];
  }

  // Thống kê số lượng đăng ký theo gói
  static async getStatistics() {
    const sql = `
      SELECT g.ma_goi, g.ten_goi, g.gia, 
             COUNT(dk.ma_dang_ky) as so_luong_dang_ky,
             SUM(g.gia) as doanh_thu
      FROM goi_tap g
      LEFT JOIN dang_ky_goi dk ON g.ma_goi = dk.ma_goi
      GROUP BY g.ma_goi, g.ten_goi, g.gia
      ORDER BY so_luong_dang_ky DESC
    `;
    return await getMany(sql);
  }
}

module.exports = GoiTapModel;
