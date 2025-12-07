// Script test gửi email
require('dotenv').config();
const { sendApprovalEmail } = require('./services/email.service');

// Test data giả lập
const testDangKy = {
  ma_dang_ky: 'DK001',
  ten_hv: 'Nguyễn Văn Test',
  ten_goi: 'Gói VIP 3 tháng',
  gia: 1500000,
  ngay_bat_dau: '2025-10-24',
  ngay_ket_thuc: '2026-01-24'
};

async function testEmail() {
  console.log('🧪 Bắt đầu test gửi email...\n');
  
  console.log('📧 Cấu hình email:');
  console.log('   EMAIL_USER:', process.env.EMAIL_USER || '❌ CHƯA CÓ');
  console.log('   EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ Đã cấu hình' : '❌ CHƯA CÓ');
  console.log('');
  
  // Thay email này bằng email thật của bạn để test
  const testEmail = 'lainhan127c@gmail.com'; // ← THAY ĐỔI EMAIL NÀY
  
  console.log(`📨 Đang gửi email test đến: ${testEmail}\n`);
  
  try {
    const result = await sendApprovalEmail(testEmail, testDangKy);
    
    if (result.success) {
      console.log('✅ GỬI EMAIL THÀNH CÔNG!');
      console.log('   Message ID:', result.messageId);
      console.log('\n📬 Vui lòng kiểm tra hộp thư của bạn!');
      console.log('   (Có thể trong thư mục Spam/Junk)');
    } else {
      console.log('❌ GỬI EMAIL THẤT BẠI!');
      console.log('   Lỗi:', result.error);
    }
  } catch (error) {
    console.log('❌ LỖI KHI GỬI EMAIL:');
    console.log('   ', error.message);
    console.log('\n🔍 Nguyên nhân có thể:');
    console.log('   1. Chưa cấu hình EMAIL_USER và EMAIL_PASSWORD trong file .env');
    console.log('   2. App Password không đúng hoặc đã hết hạn');
    console.log('   3. Chưa bật 2-Step Verification trên Gmail');
    console.log('   4. Kết nối internet bị lỗi');
  }
}

testEmail();
