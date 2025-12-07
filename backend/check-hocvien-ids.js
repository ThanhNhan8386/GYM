const { pool } = require('./config/db');

async function checkIds() {
  try {
    const result = await pool.query(`
      SELECT ma_hv, ten_hv, email 
      FROM hoc_vien 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    
    console.log('📋 Last 10 HocVien IDs:\n');
    result.rows.forEach((row, i) => {
      console.log(`${i + 1}. ${row.ma_hv} - ${row.ten_hv} - ${row.email || 'no email'}`);
    });
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

checkIds();
