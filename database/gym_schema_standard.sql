-- =====================================================
-- DATABASE SCHEMA CHUẨN CHO GYM MANAGEMENT SYSTEM
-- Tên cột sử dụng snake_case (có dấu gạch dưới)
-- Khớp hoàn toàn với backend code
-- =====================================================

-- Xóa database cũ và tạo mới (nếu cần)
-- DROP DATABASE IF EXISTS gym_standard;
-- CREATE DATABASE gym_standard;
-- \c gym_standard

-- Xóa các bảng cũ nếu tồn tại
DROP TABLE IF EXISTS chi_tiet_hoa_don CASCADE;
DROP TABLE IF EXISTS diem_danh CASCADE;
DROP TABLE IF EXISTS lich_tap CASCADE;
DROP TABLE IF EXISTS lich_lam_viec CASCADE;
DROP TABLE IF EXISTS hoa_don CASCADE;
DROP TABLE IF EXISTS dang_ky_goi CASCADE;
DROP TABLE IF EXISTS tai_khoan CASCADE;
DROP TABLE IF EXISTS goi_tap CASCADE;
DROP TABLE IF EXISTS san_pham CASCADE;
DROP TABLE IF EXISTS hoc_vien CASCADE;
DROP TABLE IF EXISTS nhan_vien CASCADE;

-- =====================================================
-- 1. BẢNG NHÂN VIÊN
-- =====================================================
CREATE TABLE nhan_vien (
    ma_nv VARCHAR(10) PRIMARY KEY,
    ten_nv VARCHAR(100) NOT NULL,
    chuc_vu VARCHAR(50),
    ngay_sinh DATE,
    gioi_tinh VARCHAR(10),
    sdt VARCHAR(15),
    email VARCHAR(100),
    dia_chi TEXT,
    luong DECIMAL(12,2),
    trang_thai VARCHAR(20) DEFAULT 'Đang làm',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. BẢNG HỌC VIÊN
-- =====================================================
CREATE TABLE hoc_vien (
    ma_hv VARCHAR(10) PRIMARY KEY,
    ten_hv VARCHAR(100) NOT NULL,
    ngay_sinh DATE,
    gioi_tinh VARCHAR(10),
    sdt VARCHAR(15),
    email VARCHAR(100),
    dia_chi TEXT,
    ma_barcode VARCHAR(20) UNIQUE,
    ngay_dang_ky DATE DEFAULT CURRENT_DATE,
    trang_thai VARCHAR(20) DEFAULT 'Hoạt động',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. BẢNG GÓI TẬP
-- =====================================================
CREATE TABLE goi_tap (
    ma_goi VARCHAR(10) PRIMARY KEY,
    ten_goi VARCHAR(100) NOT NULL,
    thoi_han INTEGER NOT NULL, -- Số ngày
    gia DECIMAL(12,2) NOT NULL,
    mo_ta TEXT,
    uu_dai TEXT,
    trang_thai VARCHAR(20) DEFAULT 'Đang bán',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4. BẢNG SẢN PHẨM
-- =====================================================
CREATE TABLE san_pham (
    ma_sp VARCHAR(10) PRIMARY KEY,
    ten_sp VARCHAR(100) NOT NULL,
    don_gia DECIMAL(12,2) NOT NULL,
    so_luong_ton INTEGER DEFAULT 0,
    mo_ta TEXT,
    trang_thai VARCHAR(20) DEFAULT 'Còn hàng',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 5. BẢNG TÀI KHOẢN
-- =====================================================
CREATE TABLE tai_khoan (
    ma_tk VARCHAR(10) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    vai_tro VARCHAR(20) DEFAULT 'Nhân viên',
    ma_nv VARCHAR(10),
    trang_thai VARCHAR(20) DEFAULT 'Hoạt động',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE SET NULL
);

-- =====================================================
-- 6. BẢNG ĐĂNG KÝ GÓI TẬP
-- =====================================================
CREATE TABLE dang_ky_goi (
    ma_dang_ky VARCHAR(10) PRIMARY KEY,
    ma_hv VARCHAR(10) NOT NULL,
    ma_goi VARCHAR(10) NOT NULL,
    ngay_bat_dau DATE NOT NULL,
    ngay_ket_thuc DATE NOT NULL,
    gia DECIMAL(12,2) NOT NULL,
    trang_thai VARCHAR(20) DEFAULT 'Đang hoạt động',
    loai_gd VARCHAR(50) DEFAULT 'Đăng ký mới',
    ghi_chu TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE,
    FOREIGN KEY (ma_goi) REFERENCES goi_tap(ma_goi) ON DELETE CASCADE
);

-- =====================================================
-- 7. BẢNG HÓA ĐƠN
-- =====================================================
CREATE TABLE hoa_don (
    ma_hd VARCHAR(10) PRIMARY KEY,
    ma_hv VARCHAR(10),
    ma_nv VARCHAR(10),
    ngay_lap TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tong_tien DECIMAL(12,2) DEFAULT 0,
    loai_hd VARCHAR(50), -- 'Mua gói', 'Mua hàng'
    trang_thai VARCHAR(20) DEFAULT 'Đã thanh toán',
    ghi_chu TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE SET NULL,
    FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE SET NULL
);

-- =====================================================
-- 8. BẢNG CHI TIẾT HÓA ĐƠN
-- =====================================================
CREATE TABLE chi_tiet_hoa_don (
    ma_ct VARCHAR(10) PRIMARY KEY,
    ma_hd VARCHAR(10) NOT NULL,
    ma_sp VARCHAR(10) NOT NULL,
    so_luong INTEGER DEFAULT 1,
    don_gia DECIMAL(12,2) NOT NULL,
    thanh_tien DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_hd) REFERENCES hoa_don(ma_hd) ON DELETE CASCADE,
    FOREIGN KEY (ma_sp) REFERENCES san_pham(ma_sp) ON DELETE CASCADE
);

-- =====================================================
-- 9. BẢNG ĐIỂM DANH
-- =====================================================
CREATE TABLE diem_danh (
    ma_diemdanh VARCHAR(10) PRIMARY KEY,
    ma_hv VARCHAR(10) NOT NULL,
    ngay_diemdanh DATE DEFAULT CURRENT_DATE,
    gio_diemdanh TIME DEFAULT CURRENT_TIME,
    trang_thai VARCHAR(20) DEFAULT 'Hợp lệ',
    ghi_chu TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE
);

-- =====================================================
-- 10. BẢNG LỊCH TẬP
-- =====================================================
CREATE TABLE lich_tap (
    ma_lichtap VARCHAR(10) PRIMARY KEY,
    ma_hv VARCHAR(10) NOT NULL,
    ma_nv VARCHAR(10), -- PT hướng dẫn
    ngay_tap DATE NOT NULL,
    gio_bat_dau TIME,
    gio_ket_thuc TIME,
    noi_dung_tap TEXT,
    trang_thai VARCHAR(20) DEFAULT 'Đã đặt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE,
    FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE SET NULL
);

-- =====================================================
-- 11. BẢNG LỊCH LÀM VIỆC
-- =====================================================
CREATE TABLE lich_lam_viec (
    ma_lich VARCHAR(10) PRIMARY KEY,
    ma_nv VARCHAR(10) NOT NULL,
    ngay_lam DATE NOT NULL,
    gio_bat_dau TIME,
    gio_ket_thuc TIME,
    ca_lam VARCHAR(20),
    ghi_chu TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE CASCADE
);

-- =====================================================
-- INDEXES ĐỂ TỐI ƯU HIỆU SUẤT
-- =====================================================
CREATE INDEX idx_hocvien_sdt ON hoc_vien(sdt);
CREATE INDEX idx_hocvien_email ON hoc_vien(email);
CREATE INDEX idx_hocvien_barcode ON hoc_vien(ma_barcode);
CREATE INDEX idx_hocvien_trangthai ON hoc_vien(trang_thai);

CREATE INDEX idx_dangkygoi_mahv ON dang_ky_goi(ma_hv);
CREATE INDEX idx_dangkygoi_magoi ON dang_ky_goi(ma_goi);
CREATE INDEX idx_dangkygoi_ngayketthuc ON dang_ky_goi(ngay_ket_thuc);
CREATE INDEX idx_dangkygoi_trangthai ON dang_ky_goi(trang_thai);

CREATE INDEX idx_hoadon_mahv ON hoa_don(ma_hv);
CREATE INDEX idx_hoadon_ngaylap ON hoa_don(ngay_lap);
CREATE INDEX idx_hoadon_loaihd ON hoa_don(loai_hd);

CREATE INDEX idx_diemdanh_mahv ON diem_danh(ma_hv);
CREATE INDEX idx_diemdanh_ngay ON diem_danh(ngay_diemdanh);

CREATE INDEX idx_sanpham_trangthai ON san_pham(trang_thai);

-- =====================================================
-- TRIGGERS TỰ ĐỘNG CẬP NHẬT updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_nhanvien_updated_at BEFORE UPDATE ON nhan_vien
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hocvien_updated_at BEFORE UPDATE ON hoc_vien
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_goitap_updated_at BEFORE UPDATE ON goi_tap
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sanpham_updated_at BEFORE UPDATE ON san_pham
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dangkygoi_updated_at BEFORE UPDATE ON dang_ky_goi
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- VIEWS HỮU ÍCH
-- =====================================================

-- View: Học viên với gói tập hiện tại
CREATE OR REPLACE VIEW v_hocvien_goitap AS
SELECT 
    hv.ma_hv,
    hv.ten_hv,
    hv.sdt,
    hv.email,
    hv.trang_thai as trang_thai_hv,
    dk.ma_dang_ky,
    gt.ten_goi,
    dk.ngay_bat_dau,
    dk.ngay_ket_thuc,
    dk.trang_thai as trang_thai_goi,
    CASE 
        WHEN dk.ngay_ket_thuc < CURRENT_DATE THEN 'Hết hạn'
        WHEN dk.ngay_ket_thuc - CURRENT_DATE <= 7 THEN 'Sắp hết hạn'
        ELSE 'Còn hạn'
    END as tinh_trang_goi
FROM hoc_vien hv
LEFT JOIN dang_ky_goi dk ON hv.ma_hv = dk.ma_hv AND dk.trang_thai = 'Đang hoạt động'
LEFT JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi;

-- View: Doanh thu theo tháng
CREATE OR REPLACE VIEW v_doanhthu_thang AS
SELECT 
    DATE_TRUNC('month', ngay_lap) as thang,
    COUNT(*) as so_hoa_don,
    SUM(tong_tien) as tong_doanhthu,
    AVG(tong_tien) as doanhthu_trung_binh
FROM hoa_don
WHERE trang_thai = 'Đã thanh toán'
GROUP BY DATE_TRUNC('month', ngay_lap)
ORDER BY thang DESC;

-- View: Top sản phẩm bán chạy
CREATE OR REPLACE VIEW v_sanpham_banchay AS
SELECT 
    sp.ma_sp,
    sp.ten_sp,
    sp.don_gia,
    COUNT(ct.ma_ct) as so_lan_ban,
    SUM(ct.so_luong) as tong_so_luong,
    SUM(ct.thanh_tien) as tong_doanhthu
FROM san_pham sp
LEFT JOIN chi_tiet_hoa_don ct ON sp.ma_sp = ct.ma_sp
GROUP BY sp.ma_sp, sp.ten_sp, sp.don_gia
ORDER BY tong_doanhthu DESC;

-- =====================================================
-- HOÀN TẤT
-- =====================================================
SELECT 'Database schema chuẩn đã được tạo thành công!' as message;
