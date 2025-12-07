const { Pool } = require('pg');
require('dotenv').config();

// Cấu hình kết nối PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'Gym',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20, // Số lượng kết nối tối đa
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test kết nối
pool.on('connect', () => {
  console.log('✅ Đã kết nối thành công đến PostgreSQL database: ' + process.env.DB_NAME);
});

pool.on('error', (err) => {
  console.error('❌ Lỗi kết nối database:', err);
  process.exit(-1);
});

// Hàm query chung
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

// Hàm lấy một bản ghi
const getOne = async (text, params) => {
  const result = await query(text, params);
  return result.rows[0];
};

// Hàm lấy nhiều bản ghi
const getMany = async (text, params) => {
  const result = await query(text, params);
  return result.rows;
};

module.exports = {
  pool,
  query,
  getOne,
  getMany,
};
