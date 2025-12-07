/**
 * Generate ID cho database gym1 (schema chuẩn)
 * Database không có SEQUENCE/FUNCTION tự động, cần generate bằng code
 */

const { query } = require('../config/db');

/**
 * Sinh mã tự động theo định dạng PREFIX + số tăng dần
 */
const generateId = async (tableName, columnName, prefix) => {
  try {
    // Lấy tất cả IDs hiện có và tìm số lớn nhất
    const sql = `SELECT ${columnName} FROM ${tableName} 
                 WHERE ${columnName} LIKE '${prefix}%'`;
    
    const result = await query(sql);
    
    if (result.rows.length === 0) {
      return `${prefix}00001`;
    }
    
    // Extract tất cả số và tìm max
    const numbers = result.rows.map(row => {
      const numStr = row[columnName].replace(prefix, '');
      return parseInt(numStr) || 0;
    });
    
    const maxNum = Math.max(...numbers);
    const newNum = maxNum + 1;
    
    // Format với 5 chữ số
    const newId = `${prefix}${String(newNum).padStart(5, '0')}`;
    
    // Double check ID chưa tồn tại
    const checkSql = `SELECT ${columnName} FROM ${tableName} WHERE ${columnName} = $1`;
    const checkResult = await query(checkSql, [newId]);
    
    if (checkResult.rows.length > 0) {
      // Nếu vẫn trùng, thử số tiếp theo
      return `${prefix}${String(newNum + 1).padStart(5, '0')}`;
    }
    
    return newId;
  } catch (error) {
    console.error('Error generating ID:', error);
    // Fallback to timestamp-based ID
    const timestamp = Date.now().toString().slice(-8);
    return `${prefix}${timestamp}`;
  }
};

const generateHocVienId = async () => await generateId('hoc_vien', 'ma_hv', 'HV');
const generateNhanVienId = async () => await generateId('nhan_vien', 'ma_nv', 'NV');
const generateGoiTapId = async () => await generateId('goi_tap', 'ma_goi', 'GT');
const generateDangKyGoiId = async () => await generateId('dang_ky_goi', 'ma_dang_ky', 'DK');
const generateSanPhamId = async () => await generateId('san_pham', 'ma_sp', 'SP');
const generateHoaDonId = async () => await generateId('hoa_don', 'ma_hd', 'HD');
const generateChiTietHoaDonId = async () => await generateId('chi_tiet_hoa_don', 'ma_ct', 'CT');
const generateLichLamViecId = async () => await generateId('lich_lam_viec', 'ma_lich', 'LL');
const generateLichTapId = async () => await generateId('lich_tap', 'ma_lichtap', 'LT');
const generateDiemDanhId = async () => await generateId('diem_danh', 'ma_diemdanh', 'DD');
const generateTaiKhoanId = async () => await generateId('tai_khoan', 'ma_tk', 'TK');
const generateBarcodeId = async () => await generateId('hoc_vien', 'ma_barcode', 'BC');

module.exports = {
  generateHocVienId,
  generateNhanVienId,
  generateGoiTapId,
  generateDangKyGoiId,
  generateSanPhamId,
  generateHoaDonId,
  generateChiTietHoaDonId,
  generateLichLamViecId,
  generateLichTapId,
  generateDiemDanhId,
  generateTaiKhoanId,
  generateBarcodeId,
};
