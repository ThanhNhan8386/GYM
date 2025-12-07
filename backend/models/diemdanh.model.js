const { query, getOne, getMany } = require('../config/db');
const HocVienModel = require('./hocvien.model');
const DangKyGoiModel = require('./dangkigoi.model');

class DiemDanhModel {
  // Lấy tất cả điểm danh
  static async getAll() {
    const sql = `
      SELECT 
        dd.madd,
        dd.mahv,
        hv.hoten,
        hv.sdt,
        hv.ma_barcode,
        dd.thoigianvao,
        dd.thoigianra,
        dd.trangthai,
        dd.ghi_chu,
        dk.madk,
        gt.tengoi,
        dk.ngayketthuc
      FROM diemdanh dd
      JOIN hocvien hv ON dd.mahv = hv.mahv
      LEFT JOIN dangkigoi dk ON dd.mahv = dk.mahv 
        AND dk.tinhtrang = 'Còn hạn'
      LEFT JOIN goitap gt ON dk.magoi = gt.magoi
      ORDER BY dd.thoigianvao DESC
    `;
    return await getMany(sql);
  }

  // Lấy điểm danh theo mã
  static async getById(madd) {
    const sql = `
      SELECT 
        dd.*,
        hv.hoten,
        hv.sdt,
        gt.tengoi,
        dk.ngayketthuc
      FROM diemdanh dd
      JOIN hocvien hv ON dd.mahv = hv.mahv
      LEFT JOIN dangkigoi dk ON dd.mahv = dk.mahv
      LEFT JOIN goitap gt ON dk.magoi = gt.magoi
      WHERE dd.madd = $1
    `;
    return await getOne(sql, [madd]);
  }

  // Lấy điểm danh theo học viên
  static async getByHocVien(mahv, startDate, endDate) {
    const sql = `
      SELECT 
        dd.*,
        hv.hoten,
        gt.tengoi,
        EXTRACT(EPOCH FROM (dd.thoigianra - dd.thoigianvao))/60 as phut_tap
      FROM diemdanh dd
      JOIN hocvien hv ON dd.mahv = hv.mahv
      LEFT JOIN dangkigoi dk ON dd.mahv = dk.mahv
      LEFT JOIN goitap gt ON dk.magoi = gt.magoi
      WHERE dd.mahv = $1
        AND dd.thoigianvao::date BETWEEN $2 AND $3
      ORDER BY dd.thoigianvao DESC
    `;
    return await getMany(sql, [mahv, startDate, endDate]);
  }

  // Lấy điểm danh theo ngày
  static async getByDate(date) {
    const sql = `
      SELECT 
        dd.*,
        hv.hoten,
        hv.sdt,
        gt.tengoi,
        EXTRACT(EPOCH FROM (dd.thoigianra - dd.thoigianvao))/60 as phut_tap
      FROM diemdanh dd
      JOIN hocvien hv ON dd.mahv = hv.mahv
      LEFT JOIN dangkigoi dk ON dd.mahv = dk.mahv
      LEFT JOIN goitap gt ON dk.magoi = gt.magoi
      WHERE dd.thoigianvao::date = $1
      ORDER BY dd.thoigianvao DESC
    `;
    return await getMany(sql, [date]);
  }

  // Lấy học viên đang trong gym (đã check-in nhưng chưa check-out)
  static async getCurrentInGym() {
    const sql = `
      SELECT 
        dd.ma_hv as mahv,
        hv.ten_hv as hoten,
        hv.sdt,
        dd.thoi_gian_vao as thoigianvao,
        gt.ten_goi as tengoi,
        dk.ngay_ket_thuc as ngayketthuc,
        EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - dd.thoi_gian_vao))/60 as phut_da_tap,
        dd.ma_diemdanh as madd,
        dk.ma_dang_ky
      FROM diem_danh dd
      JOIN hoc_vien hv ON dd.ma_hv = hv.ma_hv
      LEFT JOIN dang_ky_goi dk ON dd.ma_hv = dk.ma_hv 
        AND dk.trang_thai = 'Đang hoạt động'
      LEFT JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
      WHERE dd.thoi_gian_ra IS NULL
        AND dd.thoi_gian_vao::date = CURRENT_DATE
      ORDER BY dd.thoi_gian_vao DESC
    `;
    return await getMany(sql);
  }

  // Kiểm tra học viên đã check-in hôm nay chưa
  static async getTodayCheckIn(ma_hv) {
    const sql = `
      SELECT 
        ma_diemdanh as madd,
        ma_hv as mahv,
        thoi_gian_vao as thoigianvao,
        thoi_gian_ra as thoigianra,
        trang_thai as trangthai,
        ghi_chu
      FROM diem_danh
      WHERE ma_hv = $1
        AND thoi_gian_vao::date = CURRENT_DATE
        AND thoi_gian_ra IS NULL
      ORDER BY thoi_gian_vao DESC
      LIMIT 1
    `;
    return await getOne(sql, [ma_hv]);
  }

  // Tạo điểm danh mới (check-in)
  static async create(data) {
    const sql = `
      INSERT INTO diem_danh (
        ma_diemdanh,
        ma_hv, 
        thoi_gian_vao, 
        trang_thai, 
        trang_thai_hien_tai,
        ghi_chu
      ) VALUES (
        generate_ma_diemdanh(),
        $1, 
        CURRENT_TIMESTAMP, 
        $2, 
        'Đang tập',
        $3
      )
      RETURNING 
        ma_diemdanh as madd,
        ma_hv as mahv,
        thoi_gian_vao as thoigianvao,
        thoi_gian_ra as thoigianra,
        trang_thai as trangthai,
        trang_thai_hien_tai,
        ghi_chu
    `;
    const values = [
      data.mahv,
      data.trangthai || 'Hợp lệ',
      data.ghi_chu || null,
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Check-out (cập nhật thời gian ra)
  static async checkOut(madd) {
    const sql = `
      UPDATE diem_danh SET
        thoi_gian_ra = CURRENT_TIMESTAMP,
        trang_thai_hien_tai = 'Rời phòng'
      WHERE ma_diemdanh = $1
      RETURNING 
        ma_diemdanh as madd,
        ma_hv as mahv,
        thoi_gian_vao as thoigianvao,
        thoi_gian_ra as thoigianra,
        trang_thai as trangthai,
        trang_thai_hien_tai,
        ghi_chu
    `;
    const result = await query(sql, [madd]);
    return result.rows[0];
  }

  // Xóa điểm danh
  static async delete(madd) {
    const sql = `DELETE FROM diemdanh WHERE madd = $1 RETURNING *`;
    const result = await query(sql, [madd]);
    return result.rows[0];
  }

  // Điểm danh bằng mã barcode (check-in hoặc check-out)
  static async checkInByBarcode(ma_barcode) {
    try {
      // 1. Tìm học viên theo mã barcode
      const hocvien = await HocVienModel.getByBarcode(ma_barcode);
      if (!hocvien) {
        return {
          success: false,
          message: 'Không tìm thấy học viên với mã barcode này',
        };
      }

      // 2. Kiểm tra gói tập còn hạn
      const activePackage = await DangKyGoiModel.getActiveByHocVien(hocvien.mahv);
      if (!activePackage) {
        return {
          success: false,
          message: 'Học viên chưa đăng ký gói tập hoặc gói tập đã hết hạn',
          hocvien: {
            mahv: hocvien.mahv,
            hoten: hocvien.hoten,
            sdt: hocvien.sdt,
          },
        };
      }

      // 3. Kiểm tra đã check-in hôm nay chưa
      const todayCheckIn = await this.getTodayCheckIn(hocvien.mahv);

      if (todayCheckIn) {
        // Đã check-in rồi -> Thực hiện check-out
        const checkout = await this.checkOut(todayCheckIn.madd);
        const phutTap = Math.round(
          (new Date(checkout.thoigianra) - new Date(checkout.thoigianvao)) / 60000
        );

        return {
          success: true,
          action: 'checkout',
          message: `Check-out thành công! Thời gian tập: ${phutTap} phút`,
          data: {
            ...checkout,
            hoten: hocvien.hoten,
            tengoi: activePackage.ten_goi,
            phut_tap: phutTap,
          },
        };
      } else {
        // Chưa check-in -> Thực hiện check-in
        const checkin = await this.create({
          mahv: hocvien.mahv,
          trangthai: 'Hợp lệ',
          ghi_chu: `Check-in bằng barcode - Gói: ${activePackage.ten_goi}`,
        });

        return {
          success: true,
          action: 'checkin',
          message: `Chào mừng ${hocvien.hoten}! Check-in thành công`,
          data: {
            ...checkin,
            hoten: hocvien.hoten,
            sdt: hocvien.sdt,
            tengoi: activePackage.ten_goi,
            ngay_het_han: activePackage.ngay_ket_thuc,
          },
        };
      }
    } catch (error) {
      console.error('Error in checkInByBarcode:', error);
      return {
        success: false,
        message: 'Lỗi hệ thống khi điểm danh',
        error: error.message,
      };
    }
  }

  // Thống kê điểm danh theo khoảng thời gian
  static async getStatsByDate(startDate, endDate) {
    const sql = `
      SELECT 
        DATE(thoigianvao) as ngay,
        COUNT(*) as so_luot_checkin,
        COUNT(DISTINCT mahv) as so_hocvien
      FROM diemdanh
      WHERE thoigianvao::date BETWEEN $1 AND $2
      GROUP BY DATE(thoigianvao)
      ORDER BY ngay DESC
    `;
    return await getMany(sql, [startDate, endDate]);
  }

  // Top học viên tập nhiều nhất
  static async getTopMembers(startDate, endDate, limit = 10) {
    const sql = `
      SELECT 
        dd.mahv,
        hv.hoten,
        hv.sdt,
        COUNT(*) as so_lan_tap,
        SUM(EXTRACT(EPOCH FROM (dd.thoigianra - dd.thoigianvao))/60) as tong_phut_tap
      FROM diemdanh dd
      JOIN hocvien hv ON dd.mahv = hv.mahv
      WHERE dd.thoigianvao::date BETWEEN $1 AND $2
        AND dd.thoigianra IS NOT NULL
      GROUP BY dd.mahv, hv.hoten, hv.sdt
      ORDER BY so_lan_tap DESC, tong_phut_tap DESC
      LIMIT $3
    `;
    return await getMany(sql, [startDate, endDate, limit]);
  }

  // Phân tích giờ cao điểm
  static async getPeakHours(startDate, endDate) {
    const sql = `
      SELECT 
        EXTRACT(HOUR FROM thoigianvao) as gio,
        COUNT(*) as so_luot_checkin
      FROM diemdanh
      WHERE thoigianvao::date BETWEEN $1 AND $2
      GROUP BY EXTRACT(HOUR FROM thoigianvao)
      ORDER BY gio
    `;
    return await getMany(sql, [startDate, endDate]);
  }
}

module.exports = DiemDanhModel;
