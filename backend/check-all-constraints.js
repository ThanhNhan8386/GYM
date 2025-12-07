const { pool } = require('./config/db');

async function checkAllConstraints() {
  try {
    console.log('🔍 Checking ALL constraints in database...\n');
    
    const result = await pool.query(`
      SELECT 
        tc.table_name,
        tc.constraint_name,
        tc.constraint_type,
        kcu.column_name,
        pg_get_constraintdef(pgc.oid) as definition
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu 
        ON tc.constraint_name = kcu.constraint_name
      JOIN pg_constraint pgc 
        ON pgc.conname = tc.constraint_name
      WHERE tc.table_schema = 'public'
        AND tc.constraint_type IN ('UNIQUE', 'PRIMARY KEY')
        AND tc.table_name IN ('hoc_vien', 'tai_khoan')
      ORDER BY tc.table_name, tc.constraint_name;
    `);
    
    console.log('📋 All UNIQUE and PRIMARY KEY Constraints:\n');
    result.rows.forEach(row => {
      console.log(`Table: ${row.table_name}`);
      console.log(`  Constraint: ${row.constraint_name}`);
      console.log(`  Type: ${row.constraint_type}`);
      console.log(`  Column: ${row.column_name}`);
      console.log(`  Definition: ${row.definition}`);
      console.log('');
    });
    
    await pool.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    await pool.end();
  }
}

checkAllConstraints();
