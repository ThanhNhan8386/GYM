// Tạo tài khoản admin với password đã hash
require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function createAdmin() {
  try {
    console.log('🔐 Tạo tài khoản admin...\n');
    
    // Hash password
    const password = '123456';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Xóa tài khoản admin cũ nếu có
    await pool.query(`DELETE FROM tai_khoan WHERE username = 'admin'`);
    console.log('✅ Đã xóa tài khoản admin cũ (nếu có)');
    
    // Tạo tài khoản admin mới
    const sql = `
      INSERT INTO tai_khoan (ma_tk, username, password, vai_tro, ma_nv, trang_thai)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING ma_tk, username, vai_tro, ma_nv, trang_thai
    `;
    
    const result = await pool.query(sql, [
      'TK00001',
      'admin',
      hashedPassword,
      'Quản lý',
      'NV00001',
      'Hoạt động'
    ]);
    
    console.log('✅ Tạo tài khoản admin thành công!');
    console.log('📝 Thông tin:');
    console.log('   - Username: admin');
    console.log('   - Password: 123456');
    console.log('   - Vai trò:', result.rows[0].vai_tro);
    console.log('   - Trạng thái:', result.rows[0].trang_thai);
    
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    pool.end();
    process.exit(1);
  }
}

createAdmin();
