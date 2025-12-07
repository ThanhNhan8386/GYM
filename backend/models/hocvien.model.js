const { query, getOne, getMany } = require('../config/db');

class HocVienModel {
  // Lấy tất cả học viên
  static async getAll() {
    const sql = `SELECT * FROM hoc_vien ORDER BY created_at DESC`;
    return await getMany(sql);
  }

  // Lấy học viên theo mã
  static async getById(ma_hv) {
    const sql = `SELECT * FROM hoc_vien WHERE ma_hv = $1`;
    return await getOne(sql, [ma_hv]);
  }

  // Lấy học viên theo mã barcode
  static async getByBarcode(ma_barcode) {
    const sql = `SELECT * FROM hoc_vien WHERE ma_barcode = $1`;
    return await getOne(sql, [ma_barcode]);
  }

  // Lấy học viên theo email
  static async getByEmail(email) {
    const sql = `SELECT * FROM hoc_vien WHERE email = $1`;
    return await getOne(sql, [email]);
  }

  // Tìm kiếm học viên
  static async search(keyword) {
    const sql = `
      SELECT * FROM hoc_vien 
      WHERE ten_hv ILIKE $1 
         OR sdt ILIKE $1 
         OR email ILIKE $1 
         OR ma_hv ILIKE $1
      ORDER BY created_at DESC
    `;
    return await getMany(sql, [`%${keyword}%`]);
  }

  // Thêm học viên mới
  static async create(data) {
    // Chỉ insert ma_barcode nếu có giá trị
    const fields = ['ma_hv', 'ten_hv', 'ngay_sinh', 'gioi_tinh', 'sdt', 'email', 'dia_chi', 'ngay_dang_ky', 'trang_thai'];
    const values = [
      data.ma_hv,
      data.ten_hv,
      data.ngay_sinh,
      data.gioi_tinh,
      data.sdt,
      data.email,
      data.dia_chi,
      data.ngay_dang_ky || new Date(),
      data.trang_thai || 'Hoạt động',
    ];
    
    // Thêm ma_barcode nếu có
    if (data.ma_barcode) {
      fields.push('ma_barcode');
      values.push(data.ma_barcode);
    }
    
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const sql = `
      INSERT INTO hoc_vien (${fields.join(', ')})
      VALUES (${placeholders})
      RETURNING *
    `;
    
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật học viên
  static async update(ma_hv, data) {
    const sql = `
      UPDATE hoc_vien SET
        ten_hv = $1,
        ngay_sinh = $2,
        gioi_tinh = $3,
        sdt = $4,
        email = $5,
        dia_chi = $6,
        trang_thai = $7
      WHERE ma_hv = $8
      RETURNING *
    `;
    const values = [
      data.ten_hv,
      data.ngay_sinh,
      data.gioi_tinh,
      data.sdt,
      data.email,
      data.dia_chi,
      data.trang_thai,
      ma_hv,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Kiểm tra học viên có dữ liệu liên quan không
  static async hasRelatedData(ma_hv) {
    const sql = `
      SELECT 
        (SELECT COUNT(*) FROM dang_ky_goi WHERE ma_hv = $1) as dang_ky_count,
        (SELECT COUNT(*) FROM hoa_don WHERE ma_hv = $1) as hoa_don_count
    `;
    const result = await query(sql, [ma_hv]);
    const { dang_ky_count, hoa_don_count } = result.rows[0];
    return parseInt(dang_ky_count) > 0 || parseInt(hoa_don_count) > 0;
  }

  // Soft delete - chỉ đổi trạng thái
  static async softDelete(ma_hv) {
    const sql = `
      UPDATE hoc_vien 
      SET trang_thai = 'Đã xóa'
      WHERE ma_hv = $1
      RETURNING *
    `;
    const result = await query(sql, [ma_hv]);
    return result.rows[0];
  }

  // Hard delete - xóa thật
  static async delete(ma_hv) {
    const sql = `DELETE FROM hoc_vien WHERE ma_hv = $1 RETURNING *`;
    const result = await query(sql, [ma_hv]);
    return result.rows[0];
  }

  // Lấy học viên với thông tin gói tập hiện tại
  static async getWithCurrentPackage(ma_hv) {
    const sql = `
      SELECT hv.*, dk.ma_dang_ky, dk.ngay_bat_dau, dk.ngay_ket_thuc, 
             dk.trang_thai as trang_thai_goi, gt.ten_goi, gt.gia
      FROM hoc_vien hv
      LEFT JOIN dang_ky_goi dk ON hv.ma_hv = dk.ma_hv 
        AND dk.trang_thai = 'Đang hoạt động'
        AND dk.ngay_ket_thuc >= CURRENT_DATE
      LEFT JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE hv.ma_hv = $1
      ORDER BY dk.ngay_bat_dau DESC
      LIMIT 1
    `;
    return await getOne(sql, [ma_hv]);
  }

  // Thống kê học viên theo trạng thái
  static async countByStatus() {
    const sql = `
      SELECT trang_thai, COUNT(*) as so_luong
      FROM hoc_vien
      GROUP BY trang_thai
    `;
    return await getMany(sql);
  }
}

module.exports = HocVienModel;
