const { query, getOne, getMany } = require('../config/db');

class NhanVienModel {
  // Lấy tất cả nhân viên
  static async getAll() {
    const sql = `SELECT * FROM nhan_vien ORDER BY created_at DESC`;
    return await getMany(sql);
  }

  // Lấy nhân viên theo mã
  static async getById(ma_nv) {
    const sql = `SELECT * FROM nhan_vien WHERE ma_nv = $1`;
    return await getOne(sql, [ma_nv]);
  }

  // Tìm kiếm nhân viên
  static async search(keyword) {
    const sql = `
      SELECT * FROM nhan_vien 
      WHERE ten_nv ILIKE $1 
         OR sdt ILIKE $1 
         OR email ILIKE $1 
         OR chuc_vu ILIKE $1
      ORDER BY created_at DESC
    `;
    return await getMany(sql, [`%${keyword}%`]);
  }

  // Lấy nhân viên theo chức vụ
  static async getByPosition(chuc_vu) {
    const sql = `SELECT * FROM nhan_vien WHERE chuc_vu = $1 ORDER BY ten_nv`;
    return await getMany(sql, [chuc_vu]);
  }

  // Thêm nhân viên mới
  static async create(data) {
    const sql = `
      INSERT INTO nhan_vien (
        ma_nv, ten_nv, chuc_vu, ngay_sinh, gioi_tinh, sdt, email, 
        dia_chi, luong, trang_thai
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;
    const values = [
      data.ma_nv,
      data.ten_nv,
      data.chuc_vu,
      data.ngay_sinh,
      data.gioi_tinh,
      data.sdt,
      data.email,
      data.dia_chi,
      data.luong,
      data.trang_thai || 'Đang làm',
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật nhân viên
  static async update(ma_nv, data) {
    const sql = `
      UPDATE nhan_vien SET
        ten_nv = $1,
        chuc_vu = $2,
        ngay_sinh = $3,
        gioi_tinh = $4,
        sdt = $5,
        email = $6,
        dia_chi = $7,
        luong = $8,
        trang_thai = $9
      WHERE ma_nv = $10
      RETURNING *
    `;
    const values = [
      data.ten_nv,
      data.chuc_vu,
      data.ngay_sinh,
      data.gioi_tinh,
      data.sdt,
      data.email,
      data.dia_chi,
      data.luong,
      data.trang_thai,
      ma_nv,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Xóa nhân viên
  static async delete(ma_nv) {
    const sql = `DELETE FROM nhan_vien WHERE ma_nv = $1 RETURNING *`;
    const result = await query(sql, [ma_nv]);
    return result.rows[0];
  }

  // Lấy lịch làm việc của nhân viên
  static async getSchedule(ma_nv, start_date, end_date) {
    const sql = `
      SELECT * FROM lich_lam_viec 
      WHERE ma_nv = $1 
        AND ngay_lam BETWEEN $2 AND $3
      ORDER BY ngay_lam, gio_bat_dau
    `;
    return await getMany(sql, [ma_nv, start_date, end_date]);
  }

  // Thống kê nhân viên theo chức vụ
  static async countByPosition() {
    const sql = `
      SELECT chuc_vu, COUNT(*) as so_luong
      FROM nhan_vien
      WHERE trang_thai = 'Đang làm'
      GROUP BY chuc_vu
    `;
    return await getMany(sql);
  }
}

module.exports = NhanVienModel;
