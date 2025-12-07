const { query, getOne, getMany } = require('../config/db');

class HoaDonModel {
  // Lấy tất cả hóa đơn
  static async getAll() {
    const sql = `
      SELECT hd.*, hv.ten_hv, nv.ten_nv
      FROM hoa_don hd
      LEFT JOIN hoc_vien hv ON hd.ma_hv = hv.ma_hv
      LEFT JOIN nhan_vien nv ON hd.ma_nv = nv.ma_nv
      ORDER BY hd.ngay_lap DESC
    `;
    return await getMany(sql);
  }

  // Lấy hóa đơn theo mã
  static async getById(ma_hd) {
    const sql = `
      SELECT hd.*, hv.ten_hv, hv.sdt, nv.ten_nv
      FROM hoa_don hd
      LEFT JOIN hoc_vien hv ON hd.ma_hv = hv.ma_hv
      LEFT JOIN nhan_vien nv ON hd.ma_nv = nv.ma_nv
      WHERE hd.ma_hd = $1
    `;
    return await getOne(sql, [ma_hd]);
  }

  // Lấy chi tiết hóa đơn
  static async getDetails(ma_hd) {
    const sql = `
      SELECT ct.*, sp.ten_sp, sp.hinh_anh
      FROM chi_tiet_hoa_don ct
      LEFT JOIN san_pham sp ON ct.ma_sp = sp.ma_sp
      WHERE ct.ma_hd = $1
    `;
    return await getMany(sql, [ma_hd]);
  }

  // Lấy hóa đơn theo học viên
  static async getByHocVien(ma_hv) {
    const sql = `
      SELECT hd.*, nv.ten_nv
      FROM hoa_don hd
      LEFT JOIN nhan_vien nv ON hd.ma_nv = nv.ma_nv
      WHERE hd.ma_hv = $1
      ORDER BY hd.ngay_lap DESC
    `;
    return await getMany(sql, [ma_hv]);
  }

  // Tạo hóa đơn mới
  static async create(data) {
    const sql = `
      INSERT INTO hoa_don (
        ma_hd, ma_hv, ma_nv, ngay_lap, tong_tien, 
        loai_hd, trang_thai, ghi_chu
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const values = [
      data.ma_hd,
      data.ma_hv,
      data.ma_nv,
      data.ngay_lap || new Date(),
      data.tong_tien,
      data.loai_hd,
      data.trang_thai || 'Chờ xử lý',
      data.ghi_chu,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Thêm chi tiết hóa đơn
  static async addDetail(data) {
    const sql = `
      INSERT INTO chi_tiet_hoa_don (
        ma_ct, ma_hd, ma_sp, so_luong, don_gia, thanh_tien
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [
      data.ma_ct,
      data.ma_hd,
      data.ma_sp,
      data.so_luong,
      data.don_gia,
      data.thanh_tien,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Cập nhật trạng thái hóa đơn
  static async updateStatus(ma_hd, trang_thai) {
    const sql = `
      UPDATE hoa_don SET trang_thai = $1, updated_at = CURRENT_TIMESTAMP
      WHERE ma_hd = $2
      RETURNING *
    `;
    const result = await query(sql, [trang_thai, ma_hd]);
    return result.rows[0];
  }

  // Xóa hóa đơn
  static async delete(ma_hd) {
    const sql = `DELETE FROM hoa_don WHERE ma_hd = $1 RETURNING *`;
    const result = await query(sql, [ma_hd]);
    return result.rows[0];
  }

  // Tạo hóa đơn từ giỏ hàng
  static async createFromCart(ma_hv, cartItems) {
    try {
      // Tính tổng tiền
      const tong_tien = cartItems.reduce((sum, item) => sum + (item.gia * item.quantity), 0);

      // Tạo mã hóa đơn
      const countResult = await query('SELECT COUNT(*) as count FROM hoa_don');
      const count = parseInt(countResult.rows[0].count) + 1;
      const ma_hd = 'HD' + String(count).padStart(4, '0');

      // Tạo hóa đơn
      const hoaDon = await this.create({
        ma_hd,
        ma_hv,
        ma_nv: null,
        tong_tien,
        loai_hd: 'Mua hàng',
        trang_thai: 'Chờ xử lý',
        ghi_chu: `Đặt hàng online - ${cartItems.length} sản phẩm`
      });

      // Thêm chi tiết
      let ctIndex = 1;
      for (const item of cartItems) {
        const ma_ct = ma_hd + '-' + String(ctIndex).padStart(2, '0');
        await this.addDetail({
          ma_ct,
          ma_hd,
          ma_sp: item.ma_sp,
          so_luong: item.quantity,
          don_gia: item.gia,
          thanh_tien: item.gia * item.quantity
        });
        ctIndex++;
      }

      return hoaDon;
    } catch (error) {
      throw error;
    }
  }

  // Thống kê doanh thu theo ngày
  static async getRevenueByDate(start_date, end_date) {
    const sql = `
      SELECT ngay_lap, loai_hd, 
             COUNT(*) as so_hoa_don,
             SUM(tong_tien) as doanh_thu
      FROM hoa_don
      WHERE ngay_lap BETWEEN $1 AND $2
        AND trang_thai IN ('Đã xác nhận', 'Hoàn thành')
      GROUP BY ngay_lap, loai_hd
      ORDER BY ngay_lap DESC
    `;
    return await getMany(sql, [start_date, end_date]);
  }

  // Thống kê doanh thu theo tháng
  static async getRevenueByMonth(year) {
    const sql = `
      SELECT 
        EXTRACT(MONTH FROM ngay_lap) as thang,
        loai_hd,
        COUNT(*) as so_hoa_don,
        SUM(tong_tien) as doanh_thu
      FROM hoa_don
      WHERE EXTRACT(YEAR FROM ngay_lap) = $1
        AND trang_thai IN ('Đã xác nhận', 'Hoàn thành')
      GROUP BY EXTRACT(MONTH FROM ngay_lap), loai_hd
      ORDER BY thang
    `;
    return await getMany(sql, [year]);
  }

  // Tổng doanh thu
  static async getTotalRevenue(start_date, end_date) {
    const sql = `
      SELECT 
        COUNT(*) as tong_hoa_don,
        SUM(tong_tien) as tong_doanh_thu,
        AVG(tong_tien) as trung_binh
      FROM hoa_don
      WHERE ngay_lap BETWEEN $1 AND $2
        AND trang_thai IN ('Đã xác nhận', 'Hoàn thành')
    `;
    return await getOne(sql, [start_date, end_date]);
  }
}

module.exports = HoaDonModel;
