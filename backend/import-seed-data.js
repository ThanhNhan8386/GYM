// Import seed data vào database gym1
require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function importSeedData() {
  try {
    console.log('📥 Importing seed data to database:', process.env.DB_NAME);
    console.log('');
    
    // Đọc file SQL
    const sqlFile = path.join(__dirname, '../database/gym_seed_data_standard.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Thực thi SQL
    await pool.query(sql);
    
    console.log('✅ Import seed data thành công!');
    console.log('');
    
    // Kiểm tra dữ liệu
    const checks = [
      { table: 'nhan_vien', name: 'Nhân viên' },
      { table: 'hoc_vien', name: 'Học viên' },
      { table: 'goi_tap', name: 'Gói tập' },
      { table: 'san_pham', name: 'Sản phẩm' },
      { table: 'tai_khoan', name: 'Tài khoản' },
      { table: 'dang_ky_goi', name: 'Đăng ký gói' },
      { table: 'hoa_don', name: 'Hóa đơn' },
      { table: 'diem_danh', name: 'Điểm danh' },
    ];
    
    console.log('📊 Kiểm tra dữ liệu:');
    for (const check of checks) {
      const result = await pool.query(`SELECT COUNT(*) FROM ${check.table}`);
      console.log(`   ${check.name}: ${result.rows[0].count} records`);
    }
    
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    console.error(error.stack);
    pool.end();
    process.exit(1);
  }
}

importSeedData();
