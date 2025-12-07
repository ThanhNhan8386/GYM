/**
 * Mapping giữa tên cột trong code và database thực tế
 * Database sử dụng tên tiếng Việt không dấu
 */

const columnMapping = {
  // HOCVIEN
  ma_hv: 'mahv',
  ten_hv: 'hoten',
  ngay_sinh: 'ngaysinh',
  gioi_tinh: 'gioitinh',
  dia_chi: 'diachi',
  ngay_dang_ky: 'ngaydangky',
  trang_thai: 'trangthai',
  
  // NHANVIEN
  ma_nv: 'manv',
  ten_nv: 'hoten',
  chuc_vu: 'chucvu',
  
  // GOITAP
  ma_goi: 'magoi',
  ten_goi: 'tengoi',
  thoi_han: 'thoihan',
  mo_ta: 'mota',
  uu_dai: 'uudai',
  
  // DANGKIGOI
  ma_dang_ky: 'madk',
  ngay_bat_dau: 'ngaybatdau',
  ngay_ket_thuc: 'ngayketthuc',
  tinh_trang: 'tinhtrang',
  loai_gd: 'loaigd',
  ghi_chu: 'ghichu',
  
  // SANPHAM
  ma_sp: 'masp',
  ten_sp: 'tensp',
  don_gia: 'dongia',
  so_luong_ton: 'soluongton',
  
  // HOADON
  ma_hd: 'mahd',
  ngay_lap: 'ngaylap',
  tong_tien: 'tongtien',
  loai_hd: 'loaihd',
  
  // DIEMDANH
  ma_dd: 'madd',
  thoi_gian_vao: 'thoigianvao',
  thoi_gian_ra: 'thoigianra',
  
  // LICHTAP
  ma_lichtap: 'malichtap',
  ngay_tap: 'ngaytap',
  gio_bat_dau: 'giobatdau',
  gio_ket_thuc: 'gioketthuc',
  noi_dung_tap: 'noidungtap',
  
  // LICHLAMVIEC
  ma_lich: 'malich',
  ngay_lam: 'ngaylam',
  
  // TAIKHOAN
  ten_dn: 'tendn',
  mat_khau: 'matkhau',
  loai_tk: 'loaitk',
  ma_lien_ket: 'malienket',
  
  // CHITIETHOADON
  so_luong: 'soluong',
};

/**
 * Chuyển đổi object từ code sang database
 */
const toDbFormat = (obj) => {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const dbKey = columnMapping[key] || key;
    result[dbKey] = value;
  }
  return result;
};

/**
 * Chuyển đổi object từ database sang code
 */
const fromDbFormat = (obj) => {
  const result = {};
  const reverseMapping = Object.fromEntries(
    Object.entries(columnMapping).map(([k, v]) => [v, k])
  );
  
  for (const [key, value] of Object.entries(obj)) {
    const codeKey = reverseMapping[key] || key;
    result[codeKey] = value;
  }
  return result;
};

module.exports = {
  columnMapping,
  toDbFormat,
  fromDbFormat,
};
