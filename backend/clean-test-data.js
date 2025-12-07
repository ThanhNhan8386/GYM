const { pool } = require('./config/db');

async function cleanTestData() {
  try {
    console.log('🧹 Cleaning test data...\n');
    
    // Delete test accounts
    await pool.query(`
      DELETE FROM tai_khoan 
      WHERE username LIKE 'testuser_%' 
         OR username LIKE 'test_%'
         OR username LIKE 'nhan%'
    `);
    console.log('✅ Deleted test tai_khoan');
    
    // Delete test hoc_vien
    await pool.query(`
      DELETE FROM hoc_vien 
      WHERE ten_hv LIKE 'Test%' 
         OR email LIKE 'test_%@%'
         OR ten_hv LIKE 'LAI%'
         OR ten_hv LIKE 'nhan%'
    `);
    console.log('✅ Deleted test hoc_vien');
    
    console.log('\n✅ Cleanup complete!');
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

cleanTestData();
