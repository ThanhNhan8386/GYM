const { generateHocVienId, generateTaiKhoanId } = require('./utils/generateId');

async function testGenerateId() {
  try {
    console.log('🧪 Testing ID generation...\n');
    
    console.log('Generating 5 HocVien IDs:');
    for (let i = 0; i < 5; i++) {
      const id = await generateHocVienId();
      console.log(`  ${i + 1}. ${id}`);
    }
    
    console.log('\nGenerating 5 TaiKhoan IDs:');
    for (let i = 0; i < 5; i++) {
      const id = await generateTaiKhoanId();
      console.log(`  ${i + 1}. ${id}`);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testGenerateId();
