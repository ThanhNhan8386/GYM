const { pool } = require('./config/db');
const fs = require('fs');

async function addVerificationColumns() {
  try {
    console.log('🔧 Adding verification columns to tai_khoan table...\n');
    
    const sql = fs.readFileSync('./add-verification-columns.sql', 'utf8');
    
    await pool.query(sql);
    
    console.log('✅ Verification columns added successfully!');
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

addVerificationColumns();
