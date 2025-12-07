// Test tất cả API endpoints
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAllAPIs() {
  console.log('🧪 TESTING ALL API ENDPOINTS\n');
  console.log('='.repeat(60));

  try {
    // 1. Test Học viên API
    console.log('\n📚 1. TEST HỌC VIÊN API');
    console.log('-'.repeat(60));
    
    try {
      const hvRes = await axios.get(`${BASE_URL}/hocvien`);
      console.log('✅ GET /api/hocvien - OK');
      console.log(`   Số học viên: ${hvRes.data.data?.length || 0}`);
      if (hvRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${hvRes.data.data[0].mahv} - ${hvRes.data.data[0].hoten}`);
      }
    } catch (error) {
      console.log('❌ GET /api/hocvien - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 2. Test Nhân viên API
    console.log('\n👥 2. TEST NHÂN VIÊN API');
    console.log('-'.repeat(60));
    
    try {
      const nvRes = await axios.get(`${BASE_URL}/nhanvien`);
      console.log('✅ GET /api/nhanvien - OK');
      console.log(`   Số nhân viên: ${nvRes.data.data?.length || 0}`);
      if (nvRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${nvRes.data.data[0].manv} - ${nvRes.data.data[0].hoten}`);
      }
    } catch (error) {
      console.log('❌ GET /api/nhanvien - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 3. Test Gói tập API
    console.log('\n🏋️ 3. TEST GÓI TẬP API');
    console.log('-'.repeat(60));
    
    try {
      const gtRes = await axios.get(`${BASE_URL}/goitap`);
      console.log('✅ GET /api/goitap - OK');
      console.log(`   Số gói tập: ${gtRes.data.data?.length || 0}`);
      if (gtRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${gtRes.data.data[0].magoi} - ${gtRes.data.data[0].tengoi} - ${gtRes.data.data[0].gia?.toLocaleString('vi-VN')}đ`);
      }
    } catch (error) {
      console.log('❌ GET /api/goitap - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 4. Test Đăng ký gói API
    console.log('\n📝 4. TEST ĐĂNG KÝ GÓI API');
    console.log('-'.repeat(60));
    
    try {
      const dkRes = await axios.get(`${BASE_URL}/dangkigoi`);
      console.log('✅ GET /api/dangkigoi - OK');
      console.log(`   Số đăng ký: ${dkRes.data.data?.length || 0}`);
      if (dkRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${dkRes.data.data[0].madk} - ${dkRes.data.data[0].hoten} - ${dkRes.data.data[0].tengoi}`);
      }
    } catch (error) {
      console.log('❌ GET /api/dangkigoi - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 5. Test Sản phẩm API
    console.log('\n🛒 5. TEST SẢN PHẨM API');
    console.log('-'.repeat(60));
    
    try {
      const spRes = await axios.get(`${BASE_URL}/sanpham`);
      console.log('✅ GET /api/sanpham - OK');
      console.log(`   Số sản phẩm: ${spRes.data.data?.length || 0}`);
      if (spRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${spRes.data.data[0].masp} - ${spRes.data.data[0].tensp} - ${spRes.data.data[0].dongia?.toLocaleString('vi-VN')}đ`);
      }
    } catch (error) {
      console.log('❌ GET /api/sanpham - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 6. Test Hóa đơn API
    console.log('\n💰 6. TEST HÓA ĐƠN API');
    console.log('-'.repeat(60));
    
    try {
      const hdRes = await axios.get(`${BASE_URL}/hoadon`);
      console.log('✅ GET /api/hoadon - OK');
      console.log(`   Số hóa đơn: ${hdRes.data.data?.length || 0}`);
      if (hdRes.data.data?.[0]) {
        console.log(`   Ví dụ: ${hdRes.data.data[0].mahd} - ${hdRes.data.data[0].tongtien?.toLocaleString('vi-VN')}đ`);
      }
    } catch (error) {
      console.log('❌ GET /api/hoadon - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 7. Test Điểm danh API
    console.log('\n✅ 7. TEST ĐIỂM DANH API');
    console.log('-'.repeat(60));
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const ddRes = await axios.get(`${BASE_URL}/diemdanh/by-date?date=${today}`);
      console.log('✅ GET /api/diemdanh/by-date - OK');
      console.log(`   Điểm danh hôm nay: ${ddRes.data.data?.length || 0}`);
    } catch (error) {
      console.log('❌ GET /api/diemdanh/by-date - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 8. Test Thống kê API
    console.log('\n📊 8. TEST THỐNG KÊ API');
    console.log('-'.repeat(60));
    
    try {
      const tkRes = await axios.get(`${BASE_URL}/thongke/dashboard`);
      console.log('✅ GET /api/thongke/dashboard - OK');
      console.log(`   Dashboard data:`, JSON.stringify(tkRes.data.data, null, 2).substring(0, 200) + '...');
    } catch (error) {
      console.log('❌ GET /api/thongke/dashboard - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
    }

    // 9. Test INSERT - Thêm học viên mới
    console.log('\n➕ 9. TEST INSERT - THÊM HỌC VIÊN MỚI');
    console.log('-'.repeat(60));
    
    try {
      const newHV = {
        hoten: 'Nguyễn Test API',
        ngaysinh: '2000-01-01',
        gioitinh: true,
        sdt: '0999999999',
        email: 'testapi@gmail.com',
        diachi: 'Test Address',
        trangthai: 'Hoạt động'
      };
      
      const insertRes = await axios.post(`${BASE_URL}/hocvien`, newHV);
      console.log('✅ POST /api/hocvien - OK');
      console.log(`   Đã thêm: ${insertRes.data.data?.mahv} - ${insertRes.data.data?.hoten}`);
      
      // Xóa học viên test
      if (insertRes.data.data?.mahv) {
        await axios.delete(`${BASE_URL}/hocvien/${insertRes.data.data.mahv}`);
        console.log('   ✅ Đã xóa học viên test');
      }
    } catch (error) {
      console.log('❌ POST /api/hocvien - FAILED');
      console.log(`   Error: ${error.response?.data?.message || error.message}`);
      if (error.response?.data?.stack) {
        console.log(`   Stack: ${error.response.data.stack.substring(0, 200)}...`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ HOÀN THÀNH TEST TẤT CẢ API');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('\n❌ LỖI TỔNG THỂ:', error.message);
  }
}

// Chạy test
testAllAPIs().then(() => {
  process.exit(0);
}).catch(err => {
  console.error('❌ Test thất bại:', err);
  process.exit(1);
});
