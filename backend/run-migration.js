const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'gymdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function runMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Bắt đầu migration eKYC tables...');
    
    // Đọc file SQL
    const sqlPath = path.join(__dirname, 'database', 'migrations', '002_create_ekyc_tables.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Thực thi SQL
    await client.query(sql);
    
    console.log('✅ Migration hoàn tất!');
    console.log('📋 Các bảng đã được tạo:');
    console.log('   - ekyc_sessions');
    console.log('   - ekyc_ocr_results');
    console.log('   - ekyc_ocr_fields');
    console.log('   - ekyc_face_results');
    console.log('   - ekyc_error_logs');
    
  } catch (error) {
    console.error('❌ Migration thất bại:', error.message);
    
    // Kiểm tra nếu bảng đã tồn tại
    if (error.code === '42P07' || error.message.includes('already exists')) {
      console.log('ℹ️  Các bảng đã tồn tại từ trước. Không cần tạo lại.');
    }
    
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
