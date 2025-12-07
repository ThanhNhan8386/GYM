const axios = require('axios');

async function testRegister() {
  try {
    console.log('🧪 Testing registration API...\n');
    
    const testData = {
      username: 'testuser_' + Date.now(),
      password: '123456',
      email: 'test_' + Date.now() + '@example.com',
      sdt: '0909' + Math.floor(Math.random() * 1000000),
      ten_hv: 'Test User',
      vai_tro: 'Học viên',
    };
    
    console.log('📊 Dữ liệu test:', testData);
    console.log('\n🚀 Gửi request...\n');
    
    const response = await axios.post('http://localhost:5000/api/auth/register', testData);
    
    console.log('✅ THÀNH CÔNG!');
    console.log('Response:', response.data);
    
  } catch (error) {
    console.error('❌ LỖI!');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message);
    console.error('Full error:', error.response?.data);
  }
}

testRegister();
