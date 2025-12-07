-- =====================================================
-- XÓA DỮ LIỆU CŨ VÀ THÊM DỮ LIỆU MẪU MỚI
-- Chạy file này để reset toàn bộ dữ liệu
-- =====================================================

-- Kết nối vào database Gym
-- \c Gym

-- =====================================================
-- XÓA TOÀN BỘ DỮ LIỆU CŨ (theo thứ tự để tránh lỗi foreign key)
-- =====================================================
DELETE FROM chitiethoadon;
DELETE FROM diemdanh;
DELETE FROM lichtap;
DELETE FROM lichlamviec;
DELETE FROM hoadon;
DELETE FROM dangkigoi;
DELETE FROM taikhoan;
DELETE FROM goitap;
DELETE FROM sanpham;
DELETE FROM hocvien;
DELETE FROM nhanvien;

-- Reset SEQUENCE về 1
ALTER SEQUENCE seq_nhanvien RESTART WITH 1;
ALTER SEQUENCE seq_hocvien RESTART WITH 1;
ALTER SEQUENCE seq_goitap RESTART WITH 1;
ALTER SEQUENCE seq_dangkigoi RESTART WITH 1;
ALTER SEQUENCE seq_sanpham RESTART WITH 1;
ALTER SEQUENCE seq_hoadon RESTART WITH 1;
ALTER SEQUENCE seq_lichlamviec RESTART WITH 1;
ALTER SEQUENCE seq_lichtap RESTART WITH 1;
ALTER SEQUENCE seq_diemdanh RESTART WITH 1;

-- =====================================================
-- 1. THÊM NHÂN VIÊN
-- =====================================================
INSERT INTO nhanvien (hoten, chucvu, ngaysinh, sdt, email, luong, trangthai) VALUES
('Nguyễn Văn An', 'Quản lý', '1990-05-15', '0901234567', 'an.nv@gym.vn', 15000000, 'Làm việc'),
('Trần Thị Bình', 'Lễ tân', '1995-08-20', '0902345678', 'binh.tt@gym.vn', 8000000, 'Làm việc'),
('Lê Hoàng Cường', 'Huấn luyện viên', '1992-03-10', '0903456789', 'cuong.lh@gym.vn', 12000000, 'Làm việc'),
('Phạm Thị Dung', 'Nhân viên bán hàng', '1998-11-25', '0904567890', 'dung.pt@gym.vn', 7500000, 'Làm việc'),
('Hoàng Văn Em', 'Huấn luyện viên', '1993-07-18', '0905678901', 'em.hv@gym.vn', 11000000, 'Làm việc');

-- =====================================================
-- 2. THÊM HỌC VIÊN
-- =====================================================
INSERT INTO hocvien (hoten, ngaysinh, gioitinh, sdt, email, diachi, ngaydangky, trangthai) VALUES
('Nguyễn Minh Anh', '1995-05-20', true, '0911111111', 'anh.nm@gmail.com', '123 Lê Lợi, Q1, TP.HCM', '2024-01-10', 'Hoạt động'),
('Trần Thị Bảo', '1998-08-15', false, '0922222222', 'bao.tt@gmail.com', '456 Nguyễn Huệ, Q1, TP.HCM', '2024-01-15', 'Hoạt động'),
('Lê Văn Cường', '1992-03-10', true, '0933333333', 'cuong.lv@gmail.com', '789 Trần Hưng Đạo, Q5, TP.HCM', '2024-02-01', 'Hoạt động'),
('Phạm Thị Diệu', '2000-12-25', false, '0944444444', 'dieu.pt@gmail.com', '321 Võ Văn Tần, Q3, TP.HCM', '2024-02-10', 'Hoạt động'),
('Hoàng Văn Em', '1997-07-30', true, '0955555555', 'em.hv@gmail.com', '654 Pasteur, Q1, TP.HCM', '2024-03-05', 'Hoạt động'),
('Vũ Thị Phương', '1999-11-18', false, '0966666666', 'phuong.vt@gmail.com', '987 Cách Mạng Tháng 8, Q10, TP.HCM', '2024-03-20', 'Hoạt động'),
('Đỗ Văn Giang', '1994-04-22', true, '0977777777', 'giang.dv@gmail.com', '147 Lý Thường Kiệt, Q11, TP.HCM', '2024-04-01', 'Hoạt động'),
('Bùi Thị Hà', '1996-09-08', false, '0988888888', 'ha.bt@gmail.com', '258 Hai Bà Trưng, Q3, TP.HCM', '2024-04-15', 'Hoạt động');

-- =====================================================
-- 3. THÊM GÓI TẬP
-- =====================================================
INSERT INTO goitap (tengoi, thoihan, gia, mota, uudai) VALUES
('Gói 1 tháng', 30, 500000, 'Gói tập cơ bản 1 tháng, phù hợp cho người mới bắt đầu', 'Tặng 1 buổi tư vấn PT'),
('Gói 3 tháng', 90, 1350000, 'Gói tập 3 tháng, tiết kiệm 10%', 'Tặng 2 buổi tư vấn PT + 1 áo thun'),
('Gói 6 tháng', 180, 2400000, 'Gói tập 6 tháng, tiết kiệm 20%', 'Tặng 5 buổi PT + áo thun + bình lắc'),
('Gói 12 tháng', 365, 4200000, 'Gói tập 1 năm, tiết kiệm 30%', 'Tặng 10 buổi PT + bộ quà tặng cao cấp'),
('Gói VIP 1 tháng', 30, 1500000, 'Gói VIP với PT riêng, phòng tập riêng', 'PT riêng 15 buổi/tháng'),
('Gói Sinh viên', 30, 350000, 'Gói ưu đãi dành cho sinh viên', 'Giảm 30% cho sinh viên');

-- =====================================================
-- 4. THÊM ĐĂNG KÝ GÓI TẬP
-- =====================================================
INSERT INTO dangkigoi (mahv, magoi, ngaybatdau, ngayketthuc, tinhtrang, loaigd, ghichu) VALUES
('HV00001', 'GT00003', '2024-01-10', '2024-07-08', 'Còn hạn', 'Đăng ký', 'Đăng ký gói 6 tháng'),
('HV00002', 'GT00002', '2024-01-15', '2024-04-14', 'Còn hạn', 'Đăng ký', 'Đăng ký gói 3 tháng'),
('HV00003', 'GT00004', '2024-02-01', '2025-01-31', 'Còn hạn', 'Đăng ký', 'Đăng ký gói 12 tháng'),
('HV00004', 'GT00001', '2024-02-10', '2024-03-11', 'Còn hạn', 'Đăng ký', 'Đăng ký gói 1 tháng'),
('HV00005', 'GT00005', '2024-03-05', '2024-04-04', 'Còn hạn', 'Đăng ký', 'Đăng ký gói VIP'),
('HV00006', 'GT00006', '2024-03-20', '2024-04-19', 'Còn hạn', 'Đăng ký', 'Đăng ký gói sinh viên'),
('HV00007', 'GT00002', '2024-04-01', '2024-06-30', 'Còn hạn', 'Đăng ký', 'Đăng ký gói 3 tháng'),
('HV00008', 'GT00001', '2024-01-15', '2024-02-14', 'Hết hạn', 'Đăng ký', 'Gói đã hết hạn');

-- =====================================================
-- 5. THÊM SẢN PHẨM
-- =====================================================
INSERT INTO sanpham (tensp, dongia, soluongton, mota) VALUES
('Whey Protein 1kg', 850000, 50, 'Bột protein tăng cơ chất lượng cao'),
('BCAA 500g', 450000, 30, 'Amino acid hỗ trợ phục hồi cơ'),
('Găng tay tập gym', 150000, 100, 'Găng tay chống trơn trượt, bảo vệ tay'),
('Bình lắc Shaker', 80000, 200, 'Bình lắc protein 700ml'),
('Dây kháng lực', 250000, 60, 'Bộ 5 dây kháng lực đa mức độ'),
('Áo thun tập gym', 200000, 150, 'Áo thun thể thao thoáng mát'),
('Quần short tập gym', 180000, 120, 'Quần short thể thao co giãn'),
('Khăn tập gym', 50000, 300, 'Khăn lau mồ hôi khi tập'),
('Creatine 300g', 550000, 40, 'Creatine tăng sức mạnh và sức bền'),
('Pre-Workout', 650000, 35, 'Tăng năng lượng trước khi tập');

-- =====================================================
-- 6. THÊM HÓA ĐƠN
-- =====================================================
INSERT INTO hoadon (mahv, ngaylap, tongtien, loaihd, ghichu) VALUES
('HV00001', '2024-01-10 10:30:00', 2400000, 'Mua gói', 'Thanh toán gói 6 tháng'),
('HV00002', '2024-01-15 14:20:00', 1350000, 'Mua gói', 'Thanh toán gói 3 tháng'),
('HV00001', '2024-01-20 16:45:00', 930000, 'Mua hàng', 'Mua protein và BCAA'),
('HV00003', '2024-02-01 09:15:00', 4200000, 'Mua gói', 'Thanh toán gói 12 tháng'),
('HV00004', '2024-02-10 11:00:00', 500000, 'Mua gói', 'Thanh toán gói 1 tháng'),
('HV00003', '2024-02-15 15:30:00', 430000, 'Mua hàng', 'Mua găng tay và bình lắc'),
('HV00005', '2024-03-05 10:00:00', 1500000, 'Mua gói', 'Thanh toán gói VIP'),
('HV00006', '2024-03-20 13:45:00', 350000, 'Mua gói', 'Thanh toán gói sinh viên'),
('HV00007', '2024-04-01 09:30:00', 1350000, 'Mua gói', 'Thanh toán gói 3 tháng'),
('HV00002', '2024-04-05 16:00:00', 380000, 'Mua hàng', 'Mua áo và quần tập');

-- =====================================================
-- 7. THÊM CHI TIẾT HÓA ĐƠN
-- =====================================================
INSERT INTO chitiethoadon (mahd, masp, soluong, dongia) VALUES
('HD00003', 'SP00001', 1, 850000),
('HD00003', 'SP00002', 1, 450000),
('HD00006', 'SP00003', 2, 150000),
('HD00006', 'SP00004', 1, 80000),
('HD00006', 'SP00008', 1, 50000),
('HD00010', 'SP00006', 1, 200000),
('HD00010', 'SP00007', 1, 180000);

-- =====================================================
-- 8. THÊM LỊCH LÀM VIỆC
-- =====================================================
INSERT INTO lichlamviec (manv, ngaylam, giobatdau, gioketthuc, ghichu) VALUES
('NV00002', '2024-10-24', '06:00', '12:00', 'Ca sáng lễ tân'),
('NV00003', '2024-10-24', '07:00', '11:00', 'Hướng dẫn PT buổi sáng'),
('NV00004', '2024-10-24', '14:00', '18:00', 'Ca chiều bán hàng'),
('NV00005', '2024-10-24', '18:00', '22:00', 'Hướng dẫn PT buổi tối'),
('NV00002', '2024-10-25', '14:00', '20:00', 'Ca chiều lễ tân'),
('NV00003', '2024-10-25', '18:00', '22:00', 'Hướng dẫn PT buổi tối');

-- =====================================================
-- 9. THÊM LỊCH TẬP
-- =====================================================
INSERT INTO lichtap (mahv, manv, ngaytap, giobatdau, gioketthuc, noidungtap) VALUES
('HV00001', 'NV00003', '2024-10-24', '07:00', '08:00', 'Tập ngực vai tay'),
('HV00003', 'NV00003', '2024-10-24', '08:00', '09:00', 'Tập lưng'),
('HV00005', 'NV00003', '2024-10-24', '09:00', '10:00', 'Tập chân'),
('HV00002', 'NV00005', '2024-10-24', '18:00', '19:00', 'Cardio và bụng'),
('HV00007', 'NV00005', '2024-10-24', '19:00', '20:00', 'Tập toàn thân'),
('HV00001', 'NV00003', '2024-10-25', '07:00', '08:00', 'Tập lưng vai'),
('HV00005', 'NV00005', '2024-10-25', '18:00', '19:00', 'Tập ngực tay');

-- =====================================================
-- 10. THÊM ĐIỂM DANH
-- =====================================================
INSERT INTO diemdanh (mahv, thoigianvao, thoigianra, trangthai) VALUES
('HV00001', '2024-10-24 07:00:00', '2024-10-24 08:30:00', 'Hợp lệ'),
('HV00003', '2024-10-24 08:00:00', '2024-10-24 09:45:00', 'Hợp lệ'),
('HV00005', '2024-10-24 09:00:00', '2024-10-24 10:30:00', 'Hợp lệ'),
('HV00002', '2024-10-24 18:00:00', '2024-10-24 19:30:00', 'Hợp lệ'),
('HV00007', '2024-10-24 19:00:00', '2024-10-24 20:45:00', 'Hợp lệ'),
('HV00001', '2024-10-23 07:30:00', '2024-10-23 09:00:00', 'Hợp lệ'),
('HV00003', '2024-10-23 08:15:00', '2024-10-23 10:00:00', 'Hợp lệ'),
('HV00002', '2024-10-22 18:30:00', '2024-10-22 20:00:00', 'Hợp lệ'),
('HV00005', '2024-10-22 09:00:00', '2024-10-22 10:30:00', 'Hợp lệ'),
('HV00007', '2024-10-21 19:15:00', '2024-10-21 21:00:00', 'Hợp lệ');

-- =====================================================
-- 11. THÊM TÀI KHOẢN (Password: 123456)
-- =====================================================
-- Password đã hash bằng bcrypt: $2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
INSERT INTO taikhoan (tendn, matkhau, loaitk, malienket, trangthai) VALUES
('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'NV00001', 'Hoạt động'),
('letan01', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Staff', 'NV00002', 'Hoạt động'),
('pt01', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'PT', 'NV00003', 'Hoạt động');

-- =====================================================
-- HOÀN TẤT - KIỂM TRA DỮ LIỆU
-- =====================================================
SELECT '✅ Đã reset và thêm dữ liệu mẫu thành công!' as message;

SELECT 'Số học viên: ' || COUNT(*) as info FROM hocvien;
SELECT 'Số nhân viên: ' || COUNT(*) as info FROM nhanvien;
SELECT 'Số gói tập: ' || COUNT(*) as info FROM goitap;
SELECT 'Số sản phẩm: ' || COUNT(*) as info FROM sanpham;
SELECT 'Số hóa đơn: ' || COUNT(*) as info FROM hoadon;
SELECT 'Số điểm danh: ' || COUNT(*) as info FROM diemdanh;
SELECT 'Số tài khoản: ' || COUNT(*) as info FROM taikhoan;
