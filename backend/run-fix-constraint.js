const { pool } = require('./config/db');
const fs = require('fs');

async function fixConstraint() {
  try {
    console.log('🔧 Fixing ma_barcode constraint...\n');
    
    const sql = fs.readFileSync('./fix-barcode-constraint.sql', 'utf8');
    
    await pool.query(sql);
    
    console.log('✅ Constraint fixed successfully!');
    console.log('✅ Now ma_barcode can have multiple NULL values');
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

fixConstraint();
