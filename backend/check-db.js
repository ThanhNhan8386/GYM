// Kiểm tra database và bảng
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function checkDatabase() {
  try {
    console.log('🔍 Kiểm tra database...\n');
    console.log('Database:', process.env.DB_NAME);
    
    // Test kết nối
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Kết nối thành công!');
    console.log('Thời gian:', result.rows[0].now);
    
    console.log('\n📋 Danh sách bảng trong database:');
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    if (tables.rows.length === 0) {
      console.log('❌ KHÔNG CÓ BẢNG NÀO! Database trống.');
      console.log('\n💡 Bạn cần import schema:');
      console.log('   psql -U postgres -d gym1 -f gym_schema_standard.sql');
      console.log('   psql -U postgres -d gym1 -f gym_seed_data_standard.sql');
    } else {
      console.log(`✅ Có ${tables.rows.length} bảng:`);
      tables.rows.forEach((row, index) => {
        console.log(`   ${index + 1}. ${row.table_name}`);
      });
      
      // Kiểm tra bảng taikhoan
      console.log('\n🔍 Kiểm tra bảng taikhoan:');
      const hasTaiKhoan = tables.rows.some(r => r.table_name === 'taikhoan' || r.table_name === 'tai_khoan');
      
      if (hasTaiKhoan) {
        const tableName = tables.rows.find(r => r.table_name === 'taikhoan' || r.table_name === 'tai_khoan').table_name;
        console.log(`✅ Tìm thấy bảng: ${tableName}`);
        
        // Đếm số tài khoản
        const count = await pool.query(`SELECT COUNT(*) FROM ${tableName}`);
        console.log(`   Số tài khoản: ${count.rows[0].count}`);
        
        // Xem cấu trúc bảng
        const columns = await pool.query(`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = '${tableName}'
          ORDER BY ordinal_position
        `);
        console.log(`   Các cột:`);
        columns.rows.forEach(col => {
          console.log(`      - ${col.column_name} (${col.data_type})`);
        });
      } else {
        console.log('❌ KHÔNG tìm thấy bảng taikhoan hoặc tai_khoan!');
      }
    }
    
    pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    pool.end();
    process.exit(1);
  }
}

checkDatabase();
