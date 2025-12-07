// Test kết nối database đơn giản
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'Gym',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function testConnection() {
  try {
    console.log('🔍 Đang kiểm tra kết nối database...');
    console.log('Database:', process.env.DB_NAME);
    
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Kết nối thành công!');
    console.log('Thời gian server:', result.rows[0].now);
    
    // Test query dữ liệu
    const hocvien = await pool.query('SELECT COUNT(*) FROM hocvien');
    console.log('📊 Số học viên:', hocvien.rows[0].count);
    
    const nhanvien = await pool.query('SELECT COUNT(*) FROM nhanvien');
    console.log('📊 Số nhân viên:', nhanvien.rows[0].count);
    
    const goitap = await pool.query('SELECT COUNT(*) FROM goitap');
    console.log('📊 Số gói tập:', goitap.rows[0].count);
    
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi kết nối:', error.message);
    process.exit(1);
  }
}

testConnection();
