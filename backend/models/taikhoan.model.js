const { query, getOne, getMany } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hashPassword');

class TaiKhoanModel {
  // Lấy tất cả tài khoản
  static async getAll() {
    const sql = `
      SELECT tk.ma_tk, tk.username, tk.vai_tro, tk.ma_nv, tk.ma_hv, tk.trang_thai,
             nv.ten_nv, nv.chuc_vu,
             hv.ten_hv
      FROM tai_khoan tk
      LEFT JOIN nhan_vien nv ON tk.ma_nv = nv.ma_nv
      LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
      ORDER BY tk.username
    `;
    return await getMany(sql);
  }

  // Lấy tài khoản theo username
  static async getByUsername(username) {
    const sql = `
      SELECT tk.*, 
             nv.ten_nv, nv.chuc_vu,
             hv.ma_hv, hv.ten_hv, hv.email, hv.sdt, hv.ngay_dang_ky
      FROM tai_khoan tk
      LEFT JOIN nhan_vien nv ON tk.ma_nv = nv.ma_nv
      LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
      WHERE tk.username = $1
    `;
    return await getOne(sql, [username]);
  }

  // Tạo tài khoản mới
  static async create(data) {
    // Hash password
    const hashedPassword = await hashPassword(data.password);

    const sql = `
      INSERT INTO tai_khoan (
        ma_tk, username, password, vai_tro, ma_nv, ma_hv, trang_thai
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING ma_tk, username, vai_tro, ma_nv, ma_hv, trang_thai
    `;
    const values = [
      data.ma_tk,
      data.username,
      hashedPassword,
      data.vai_tro || 'Nhân viên',
      data.ma_nv,
      data.ma_hv || null,
      'Hoạt động',
    ];
    const result = await query(sql, values);
    return result.rows[0];
  }

  // Đăng nhập
  static async login(username, password) {
    const account = await this.getByUsername(username);

    if (!account) {
      return {
        success: false,
        message: 'Tên đăng nhập không tồn tại',
      };
    }

    const isMatch = await comparePassword(password, account.password);

    if (!isMatch) {
      return {
        success: false,
        message: 'Mật khẩu không chính xác',
      };
    }

    // Không trả về password
    delete account.password;

    return {
      success: true,
      message: 'Đăng nhập thành công',
      user: account,
    };
  }

  // Đổi mật khẩu
  static async changePassword(ma_tk, oldPassword, newPassword) {
    // Lấy tài khoản
    const sql = `SELECT * FROM tai_khoan WHERE ma_tk = $1`;
    const result = await query(sql, [ma_tk]);
    const account = result.rows[0];

    if (!account) {
      return {
        success: false,
        message: 'Tài khoản không tồn tại',
      };
    }

    // Kiểm tra mật khẩu cũ
    const isMatch = await comparePassword(oldPassword, account.password);

    if (!isMatch) {
      return {
        success: false,
        message: 'Mật khẩu cũ không chính xác',
      };
    }

    // Hash mật khẩu mới
    const hashedPassword = await hashPassword(newPassword);

    // Cập nhật mật khẩu
    const updateSql = `
      UPDATE tai_khoan SET password = $1
      WHERE ma_tk = $2
      RETURNING ma_tk, username, vai_tro
    `;
    const updateResult = await query(updateSql, [hashedPassword, ma_tk]);

    return {
      success: true,
      message: 'Đổi mật khẩu thành công',
      user: updateResult.rows[0],
    };
  }

  // Xóa tài khoản
  static async delete(ma_tk) {
    const sql = `DELETE FROM tai_khoan WHERE ma_tk = $1 RETURNING ma_tk, username`;
    const result = await query(sql, [ma_tk]);
    return result.rows[0];
  }

  // Lưu mã xác thực
  static async saveVerificationCode(ma_tk, code, expiresAt) {
    const sql = `
      UPDATE tai_khoan 
      SET verification_code = $1, 
          verification_expires = $2,
          is_verified = FALSE
      WHERE ma_tk = $3
      RETURNING ma_tk
    `;
    const result = await query(sql, [code, expiresAt, ma_tk]);
    return result.rows[0];
  }

  // Xác thực email bằng code
  static async verifyEmail(email, code) {
    const sql = `
      SELECT tk.*, hv.email 
      FROM tai_khoan tk
      LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
      WHERE hv.email = $1 
        AND tk.verification_code = $2
        AND tk.verification_expires > NOW()
        AND tk.is_verified = FALSE
    `;
    const result = await query(sql, [email, code]);
    
    if (result.rows.length === 0) {
      return {
        success: false,
        message: 'Mã xác thực không đúng hoặc đã hết hạn'
      };
    }

    // Cập nhật trạng thái đã xác thực
    const updateSql = `
      UPDATE tai_khoan 
      SET is_verified = TRUE,
          verification_code = NULL,
          verification_expires = NULL
      WHERE ma_tk = $1
      RETURNING ma_tk, username
    `;
    const updateResult = await query(updateSql, [result.rows[0].ma_tk]);

    return {
      success: true,
      message: 'Xác thực email thành công',
      user: updateResult.rows[0]
    };
  }

  // Gửi lại mã xác thực
  static async resendVerificationCode(email) {
    const sql = `
      SELECT tk.ma_tk, tk.username, hv.email 
      FROM tai_khoan tk
      LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
      WHERE hv.email = $1 AND tk.is_verified = FALSE
    `;
    const result = await query(sql, [email]);
    
    if (result.rows.length === 0) {
      return {
        success: false,
        message: 'Email không tồn tại hoặc đã được xác thực'
      };
    }

    return {
      success: true,
      data: result.rows[0]
    };
  }
}

module.exports = TaiKhoanModel;
