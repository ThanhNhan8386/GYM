-- =====================================================
-- DỮ LIỆU MẪU CHO DATABASE CHUẨN
-- =====================================================

-- Xóa dữ liệu cũ
TRUNCATE TABLE chi_tiet_hoa_don, diem_danh, lich_tap, lich_lam_viec, 
               hoa_don, dang_ky_goi, tai_khoan, goi_tap, san_pham, 
               hoc_vien, nhan_vien CASCADE;

-- =====================================================
-- 1. NHÂN VIÊN
-- =====================================================
INSERT INTO nhan_vien (ma_nv, ten_nv, chuc_vu, ngay_sinh, gioi_tinh, sdt, email, luong, trang_thai) VALUES
('NV00001', 'Nguyễn Văn An', 'Quản lý', '1990-05-15', 'Nam', '0901234567', 'an.nv@gym.vn', 15000000, 'Đang làm'),
('NV00002', 'Trần Thị Bình', 'Lễ tân', '1995-08-20', 'Nữ', '0902345678', 'binh.tt@gym.vn', 8000000, 'Đang làm'),
('NV00003', 'Lê Hoàng Cường', 'Huấn luyện viên', '1992-03-10', 'Nam', '0903456789', 'cuong.lh@gym.vn', 12000000, 'Đang làm'),
('NV00004', 'Phạm Thị Dung', 'Nhân viên bán hàng', '1998-11-25', 'Nữ', '0904567890', 'dung.pt@gym.vn', 7500000, 'Đang làm'),
('NV00005', 'Hoàng Văn Em', 'Huấn luyện viên', '1993-07-18', 'Nam', '0905678901', 'em.hv@gym.vn', 11000000, 'Đang làm');

-- =====================================================
-- 2. HỌC VIÊN
-- =====================================================
INSERT INTO hoc_vien (ma_hv, ten_hv, ngay_sinh, gioi_tinh, sdt, email, dia_chi, ma_barcode, trang_thai) VALUES
('HV00001', 'Nguyễn Minh Anh', '1995-05-20', 'Nam', '0911111111', 'anh.nm@gmail.com', '123 Lê Lợi, Q1, TP.HCM', 'BC00001', 'Hoạt động'),
('HV00002', 'Trần Thị Bảo', '1998-08-15', 'Nữ', '0922222222', 'bao.tt@gmail.com', '456 Nguyễn Huệ, Q1, TP.HCM', 'BC00002', 'Hoạt động'),
('HV00003', 'Lê Văn Cường', '1992-03-10', 'Nam', '0933333333', 'cuong.lv@gmail.com', '789 Trần Hưng Đạo, Q5, TP.HCM', 'BC00003', 'Hoạt động'),
('HV00004', 'Phạm Thị Diệu', '2000-12-25', 'Nữ', '0944444444', 'dieu.pt@gmail.com', '321 Võ Văn Tần, Q3, TP.HCM', 'BC00004', 'Hoạt động'),
('HV00005', 'Hoàng Văn Em', '1997-07-30', 'Nam', '0955555555', 'em.hv@gmail.com', '654 Pasteur, Q1, TP.HCM', 'BC00005', 'Hoạt động'),
('HV00006', 'Vũ Thị Phương', '1999-11-18', 'Nữ', '0966666666', 'phuong.vt@gmail.com', '987 Cách Mạng Tháng 8, Q10, TP.HCM', 'BC00006', 'Hoạt động'),
('HV00007', 'Đỗ Văn Giang', '1994-04-22', 'Nam', '0977777777', 'giang.dv@gmail.com', '147 Lý Thường Kiệt, Q11, TP.HCM', 'BC00007', 'Hoạt động'),
('HV00008', 'Bùi Thị Hà', '1996-09-08', 'Nữ', '0988888888', 'ha.bt@gmail.com', '258 Hai Bà Trưng, Q3, TP.HCM', 'BC00008', 'Hoạt động');

-- =====================================================
-- 3. GÓI TẬP
-- =====================================================
INSERT INTO goi_tap (ma_goi, ten_goi, thoi_han, gia, mo_ta, uu_dai, trang_thai) VALUES
('GT00001', 'Gói 1 tháng', 30, 500000, 'Gói tập cơ bản 1 tháng', 'Tặng 1 buổi tư vấn PT', 'Đang bán'),
('GT00002', 'Gói 3 tháng', 90, 1350000, 'Gói tập 3 tháng, tiết kiệm 10%', 'Tặng 2 buổi PT + áo thun', 'Đang bán'),
('GT00003', 'Gói 6 tháng', 180, 2400000, 'Gói tập 6 tháng, tiết kiệm 20%', 'Tặng 5 buổi PT + bình lắc', 'Đang bán'),
('GT00004', 'Gói 12 tháng', 365, 4200000, 'Gói tập 1 năm, tiết kiệm 30%', 'Tặng 10 buổi PT + quà cao cấp', 'Đang bán'),
('GT00005', 'Gói VIP 1 tháng', 30, 1500000, 'Gói VIP với PT riêng', 'PT riêng 15 buổi/tháng', 'Đang bán'),
('GT00006', 'Gói Sinh viên', 30, 350000, 'Gói ưu đãi sinh viên', 'Giảm 30%', 'Đang bán');

-- =====================================================
-- 4. SẢN PHẨM
-- =====================================================
INSERT INTO san_pham (ma_sp, ten_sp, don_gia, so_luong_ton, mo_ta, trang_thai) VALUES
('SP00001', 'Whey Protein 1kg', 850000, 50, 'Bột protein tăng cơ', 'Còn hàng'),
('SP00002', 'BCAA 500g', 450000, 30, 'Amino acid phục hồi cơ', 'Còn hàng'),
('SP00003', 'Găng tay tập gym', 150000, 100, 'Găng tay chống trơn', 'Còn hàng'),
('SP00004', 'Bình lắc Shaker', 80000, 200, 'Bình lắc 700ml', 'Còn hàng'),
('SP00005', 'Dây kháng lực', 250000, 60, 'Bộ 5 dây đa mức độ', 'Còn hàng'),
('SP00006', 'Áo thun tập gym', 200000, 150, 'Áo thể thao thoáng mát', 'Còn hàng'),
('SP00007', 'Quần short tập gym', 180000, 120, 'Quần short co giãn', 'Còn hàng'),
('SP00008', 'Khăn tập gym', 50000, 300, 'Khăn lau mồ hôi', 'Còn hàng'),
('SP00009', 'Creatine 300g', 550000, 40, 'Tăng sức mạnh', 'Còn hàng'),
('SP00010', 'Pre-Workout', 650000, 35, 'Tăng năng lượng', 'Còn hàng');

-- =====================================================
-- 5. TÀI KHOẢN (Password: 123456 đã hash)
-- =====================================================
INSERT INTO tai_khoan (ma_tk, username, password, vai_tro, ma_nv, trang_thai) VALUES
('TK00001', 'admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Quản lý', 'NV00001', 'Hoạt động'),
('TK00002', 'letan01', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Lễ tân', 'NV00002', 'Hoạt động'),
('TK00003', 'pt01', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'PT', 'NV00003', 'Hoạt động');

-- =====================================================
-- 6. ĐĂNG KÝ GÓI TẬP
-- =====================================================
INSERT INTO dang_ky_goi (ma_dang_ky, ma_hv, ma_goi, ngay_bat_dau, ngay_ket_thuc, gia, trang_thai, loai_gd) VALUES
('DK00001', 'HV00001', 'GT00003', '2024-01-10', '2024-07-08', 2400000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00002', 'HV00002', 'GT00002', '2024-01-15', '2024-04-14', 1350000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00003', 'HV00003', 'GT00004', '2024-02-01', '2025-01-31', 4200000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00004', 'HV00004', 'GT00001', '2024-02-10', '2024-03-11', 500000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00005', 'HV00005', 'GT00005', '2024-03-05', '2024-04-04', 1500000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00006', 'HV00006', 'GT00006', '2024-03-20', '2024-04-19', 350000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00007', 'HV00007', 'GT00002', '2024-04-01', '2024-06-30', 1350000, 'Đang hoạt động', 'Đăng ký mới'),
('DK00008', 'HV00008', 'GT00001', '2024-01-15', '2024-02-14', 500000, 'Hết hạn', 'Đăng ký mới');

-- =====================================================
-- 7. HÓA ĐƠN
-- =====================================================
INSERT INTO hoa_don (ma_hd, ma_hv, ma_nv, ngay_lap, tong_tien, loai_hd, trang_thai) VALUES
('HD00001', 'HV00001', 'NV00002', '2024-01-10 10:30:00', 2400000, 'Mua gói', 'Đã thanh toán'),
('HD00002', 'HV00002', 'NV00002', '2024-01-15 14:20:00', 1350000, 'Mua gói', 'Đã thanh toán'),
('HD00003', 'HV00001', 'NV00004', '2024-01-20 16:45:00', 1300000, 'Mua hàng', 'Đã thanh toán'),
('HD00004', 'HV00003', 'NV00002', '2024-02-01 09:15:00', 4200000, 'Mua gói', 'Đã thanh toán'),
('HD00005', 'HV00004', 'NV00002', '2024-02-10 11:00:00', 500000, 'Mua gói', 'Đã thanh toán'),
('HD00006', 'HV00003', 'NV00004', '2024-02-15 15:30:00', 430000, 'Mua hàng', 'Đã thanh toán'),
('HD00007', 'HV00005', 'NV00002', '2024-03-05 10:00:00', 1500000, 'Mua gói', 'Đã thanh toán'),
('HD00008', 'HV00006', 'NV00002', '2024-03-20 13:45:00', 350000, 'Mua gói', 'Đã thanh toán'),
('HD00009', 'HV00007', 'NV00002', '2024-04-01 09:30:00', 1350000, 'Mua gói', 'Đã thanh toán'),
('HD00010', 'HV00002', 'NV00004', '2024-04-05 16:00:00', 380000, 'Mua hàng', 'Đã thanh toán');

-- =====================================================
-- 8. CHI TIẾT HÓA ĐƠN
-- =====================================================
INSERT INTO chi_tiet_hoa_don (ma_ct, ma_hd, ma_sp, so_luong, don_gia, thanh_tien) VALUES
('CT00001', 'HD00003', 'SP00001', 1, 850000, 850000),
('CT00002', 'HD00003', 'SP00002', 1, 450000, 450000),
('CT00003', 'HD00006', 'SP00003', 2, 150000, 300000),
('CT00004', 'HD00006', 'SP00004', 1, 80000, 80000),
('CT00005', 'HD00006', 'SP00008', 1, 50000, 50000),
('CT00006', 'HD00010', 'SP00006', 1, 200000, 200000),
('CT00007', 'HD00010', 'SP00007', 1, 180000, 180000);

-- =====================================================
-- 9. ĐIỂM DANH
-- =====================================================
INSERT INTO diem_danh (ma_diemdanh, ma_hv, ngay_diemdanh, gio_diemdanh, trang_thai) VALUES
('DD00001', 'HV00001', '2024-10-24', '07:00:00', 'Hợp lệ'),
('DD00002', 'HV00003', '2024-10-24', '08:00:00', 'Hợp lệ'),
('DD00003', 'HV00005', '2024-10-24', '09:00:00', 'Hợp lệ'),
('DD00004', 'HV00002', '2024-10-24', '18:00:00', 'Hợp lệ'),
('DD00005', 'HV00007', '2024-10-24', '19:00:00', 'Hợp lệ'),
('DD00006', 'HV00001', '2024-10-23', '07:30:00', 'Hợp lệ'),
('DD00007', 'HV00003', '2024-10-23', '08:15:00', 'Hợp lệ'),
('DD00008', 'HV00002', '2024-10-22', '18:30:00', 'Hợp lệ'),
('DD00009', 'HV00005', '2024-10-22', '09:00:00', 'Hợp lệ'),
('DD00010', 'HV00007', '2024-10-21', '19:15:00', 'Hợp lệ');

-- =====================================================
-- 10. LỊCH TẬP
-- =====================================================
INSERT INTO lich_tap (ma_lichtap, ma_hv, ma_nv, ngay_tap, gio_bat_dau, gio_ket_thuc, noi_dung_tap, trang_thai) VALUES
('LT00001', 'HV00001', 'NV00003', '2024-10-24', '07:00', '08:00', 'Tập ngực vai tay', 'Đã tập'),
('LT00002', 'HV00003', 'NV00003', '2024-10-24', '08:00', '09:00', 'Tập lưng', 'Đã tập'),
('LT00003', 'HV00005', 'NV00003', '2024-10-24', '09:00', '10:00', 'Tập chân', 'Đã tập'),
('LT00004', 'HV00002', 'NV00005', '2024-10-24', '18:00', '19:00', 'Cardio và bụng', 'Đã tập'),
('LT00005', 'HV00007', 'NV00005', '2024-10-24', '19:00', '20:00', 'Tập toàn thân', 'Đã tập');

-- =====================================================
-- 11. LỊCH LÀM VIỆC
-- =====================================================
INSERT INTO lich_lam_viec (ma_lich, ma_nv, ngay_lam, gio_bat_dau, gio_ket_thuc, ca_lam) VALUES
('LL00001', 'NV00002', '2024-10-24', '06:00', '12:00', 'Ca sáng'),
('LL00002', 'NV00003', '2024-10-24', '07:00', '11:00', 'Ca sáng'),
('LL00003', 'NV00004', '2024-10-24', '14:00', '18:00', 'Ca chiều'),
('LL00004', 'NV00005', '2024-10-24', '18:00', '22:00', 'Ca tối'),
('LL00005', 'NV00002', '2024-10-25', '14:00', '20:00', 'Ca chiều');

-- =====================================================
-- HOÀN TẤT
-- =====================================================
SELECT 'Đã thêm dữ liệu mẫu thành công!' as message;

-- Kiểm tra dữ liệu
SELECT 'Số học viên: ' || COUNT(*) as info FROM hoc_vien;
SELECT 'Số nhân viên: ' || COUNT(*) as info FROM nhan_vien;
SELECT 'Số gói tập: ' || COUNT(*) as info FROM goi_tap;
SELECT 'Số sản phẩm: ' || COUNT(*) as info FROM san_pham;
SELECT 'Số hóa đơn: ' || COUNT(*) as info FROM hoa_don;
SELECT 'Số điểm danh: ' || COUNT(*) as info FROM diem_danh;
SELECT 'Số tài khoản: ' || COUNT(*) as info FROM tai_khoan;
