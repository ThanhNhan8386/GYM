const { pool } = require('./config/db');

async function checkConstraints() {
  try {
    console.log('🔍 Checking database constraints...\n');
    
    // Check hoc_vien constraints
    const hocvienConstraints = await pool.query(`
      SELECT conname, contype, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'hoc_vien'::regclass
      ORDER BY conname;
    `);
    
    console.log('📋 HOC_VIEN Constraints:');
    hocvienConstraints.rows.forEach(row => {
      console.log(`  - ${row.conname} (${row.contype}): ${row.definition}`);
    });
    
    console.log('\n');
    
    // Check tai_khoan constraints
    const taikhoanConstraints = await pool.query(`
      SELECT conname, contype, pg_get_constraintdef(oid) as definition
      FROM pg_constraint
      WHERE conrelid = 'tai_khoan'::regclass
      ORDER BY conname;
    `);
    
    console.log('📋 TAI_KHOAN Constraints:');
    taikhoanConstraints.rows.forEach(row => {
      console.log(`  - ${row.conname} (${row.contype}): ${row.definition}`);
    });
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

checkConstraints();
