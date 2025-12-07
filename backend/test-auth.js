// Test API Auth
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAuth() {
  console.log('🧪 Testing Auth API...\n');

  try {
    // Test 1: Đăng ký tài khoản mới
    console.log('1️⃣ Test Register (Đăng ký tài khoản)');
    try {
      const registerData = {
        username: 'testuser',
        password: '123456',
        vai_tro: 'Nhân viên',
        ma_nv: 'NV00001'
      };
      
      const registerRes = await axios.post(`${BASE_URL}/auth/register`, registerData);
      console.log('✅ Đăng ký thành công!');
      console.log('Response:', registerRes.data);
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('⚠️  Tài khoản đã tồn tại (OK - đã có dữ liệu)');
      } else {
        console.log('❌ Lỗi:', error.response?.data || error.message);
      }
    }
    
    console.log('\n' + '='.repeat(50) + '\n');

    // Test 2: Đăng nhập
    console.log('2️⃣ Test Login (Đăng nhập)');
    try {
      const loginData = {
        username: 'admin',
        password: '123456'
      };
      
      const loginRes = await axios.post(`${BASE_URL}/auth/login`, loginData);
      console.log('✅ Đăng nhập thành công!');
      console.log('Token:', loginRes.data.token?.substring(0, 50) + '...');
      console.log('User:', loginRes.data.user);
      
      // Lưu token để test tiếp
      const token = loginRes.data.token;
      
      console.log('\n' + '='.repeat(50) + '\n');
      
      // Test 3: Get Profile với token
      console.log('3️⃣ Test Get Profile (với token)');
      try {
        const profileRes = await axios.get(`${BASE_URL}/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        console.log('✅ Lấy profile thành công!');
        console.log('Profile:', profileRes.data);
      } catch (error) {
        console.log('❌ Lỗi get profile:', error.response?.data || error.message);
      }
      
    } catch (error) {
      console.log('❌ Đăng nhập thất bại!');
      console.log('Error:', error.response?.data || error.message);
    }
    
    console.log('\n' + '='.repeat(50) + '\n');
    
    // Test 4: Đăng nhập sai mật khẩu
    console.log('4️⃣ Test Login với sai mật khẩu');
    try {
      const wrongLogin = {
        username: 'admin',
        password: 'wrongpassword'
      };
      
      await axios.post(`${BASE_URL}/auth/login`, wrongLogin);
      console.log('❌ Không nên đăng nhập được!');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Đúng! Từ chối đăng nhập sai mật khẩu');
        console.log('Message:', error.response.data.message);
      } else {
        console.log('❌ Lỗi không mong muốn:', error.response?.data || error.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Lỗi tổng thể:', error.message);
  }
}

// Chạy test
testAuth().then(() => {
  console.log('\n✅ Hoàn thành test Auth API!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Test thất bại:', err);
  process.exit(1);
});
