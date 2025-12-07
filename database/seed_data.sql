-- =====================================================
-- SEED DATA - Dữ liệu mẫu cho hệ thống quản lý GYM
-- =====================================================

-- =====================================================
-- NHANVIEN (Nhân viên)
-- =====================================================
INSERT INTO NHANVIEN (ma_nv, ten_nv, chuc_vu, sdt, email, luong, ngay_vao_lam, trang_thai) VALUES
('NV00001', 'Nguyễn Văn An', 'Quản lý', '0901234567', 'an.nv@gym.vn', 15000000, '2023-01-15', 'Đang làm'),
('NV00002', 'Trần Thị Bình', 'Nhân viên lễ tân', '0902345678', 'binh.tt@gym.vn', 8000000, '2023-03-20', 'Đang làm'),
('NV00003', 'Lê Hoàng Cường', 'Huấn luyện viên PT', '0903456789', 'cuong.lh@gym.vn', 12000000, '2023-02-10', 'Đang làm'),
('NV00004', 'Phạm Thị Dung', 'Nhân viên bán hàng', '0904567890', 'dung.pt@gym.vn', 7500000, '2023-04-05', 'Đang làm'),
('NV00005', 'Hoàng Văn Em', 'Huấn luyện viên PT', '0905678901', 'em.hv@gym.vn', 11000000, '2023-05-12', 'Đang làm');

-- =====================================================
-- TAIKHOAN (Tài khoản - password mặc định: 123456)
-- Password đã hash bằng bcrypt: $2b$10$rKvVLZ8Z8Z8Z8Z8Z8Z8Z8eK9K9K9K9K9K9K9K9K9K9K9K9K9K9K9K
-- =====================================================
INSERT INTO TAIKHOAN (ma_tk, username, password, vai_tro, ma_nv) VALUES
('TK00001', 'admin', '$2b$10$YourHashedPasswordHere123456789012345678901234567890123', 'Quản lý', 'NV00001'),
('TK00002', 'letan01', '$2b$10$YourHashedPasswordHere123456789012345678901234567890123', 'Nhân viên', 'NV00002'),
('TK00003', 'pt01', '$2b$10$YourHashedPasswordHere123456789012345678901234567890123', 'PT', 'NV00003'),
('TK00004', 'banhang01', '$2b$10$YourHashedPasswordHere123456789012345678901234567890123', 'Nhân viên', 'NV00004'),
('TK00005', 'pt02', '$2b$10$YourHashedPasswordHere123456789012345678901234567890123', 'PT', 'NV00005');

-- =====================================================
-- HOCVIEN (Học viên)
-- =====================================================
INSERT INTO HOCVIEN (ma_hv, ten_hv, ngay_sinh, gioi_tinh, sdt, email, dia_chi, ngay_dang_ky, trang_thai, ma_barcode) VALUES
('HV00001', 'Nguyễn Minh Anh', '1995-05-20', 'Nam', '0911111111', 'anh.nm@gmail.com', '123 Lê Lợi, Q1, TP.HCM', '2024-01-10', 'Đang tập', 'BC00001'),
('HV00002', 'Trần Thị Bảo', '1998-08-15', 'Nữ', '0922222222', 'bao.tt@gmail.com', '456 Nguyễn Huệ, Q1, TP.HCM', '2024-01-15', 'Đang tập', 'BC00002'),
('HV00003', 'Lê Văn Cường', '1992-03-10', 'Nam', '0933333333', 'cuong.lv@gmail.com', '789 Trần Hưng Đạo, Q5, TP.HCM', '2024-02-01', 'Đang tập', 'BC00003'),
('HV00004', 'Phạm Thị Diệu', '2000-12-25', 'Nữ', '0944444444', 'dieu.pt@gmail.com', '321 Võ Văn Tần, Q3, TP.HCM', '2024-02-10', 'Đang tập', 'BC00004'),
('HV00005', 'Hoàng Văn Em', '1997-07-30', 'Nam', '0955555555', 'em.hv@gmail.com', '654 Pasteur, Q1, TP.HCM', '2024-03-05', 'Đang tập', 'BC00005'),
('HV00006', 'Vũ Thị Phương', '1999-11-18', 'Nữ', '0966666666', 'phuong.vt@gmail.com', '987 Cách Mạng Tháng 8, Q10, TP.HCM', '2024-03-20', 'Đang tập', 'BC00006'),
('HV00007', 'Đỗ Văn Giang', '1994-04-22', 'Nam', '0977777777', 'giang.dv@gmail.com', '147 Lý Thường Kiệt, Q11, TP.HCM', '2024-04-01', 'Đang tập', 'BC00007'),
('HV00008', 'Bùi Thị Hà', '1996-09-08', 'Nữ', '0988888888', 'ha.bt@gmail.com', '258 Hai Bà Trưng, Q3, TP.HCM', '2024-04-15', 'Hết hạn', 'BC00008');

-- =====================================================
-- GOITAP (Gói tập)
-- =====================================================
INSERT INTO GOITAP (ma_goi, ten_goi, thoi_han, gia, mo_ta, uu_dai, trang_thai) VALUES
('GT00001', 'Gói 1 tháng', 30, 500000, 'Gói tập cơ bản 1 tháng, phù hợp cho người mới bắt đầu', 'Tặng 1 buổi tư vấn PT', 'Đang bán'),
('GT00002', 'Gói 3 tháng', 90, 1350000, 'Gói tập 3 tháng, tiết kiệm 10%', 'Tặng 2 buổi tư vấn PT + 1 áo thun', 'Đang bán'),
('GT00003', 'Gói 6 tháng', 180, 2400000, 'Gói tập 6 tháng, tiết kiệm 20%', 'Tặng 5 buổi PT + áo thun + bình lắc', 'Đang bán'),
('GT00004', 'Gói 12 tháng', 365, 4200000, 'Gói tập 1 năm, tiết kiệm 30%', 'Tặng 10 buổi PT + bộ quà tặng cao cấp', 'Đang bán'),
('GT00005', 'Gói VIP 1 tháng', 30, 1500000, 'Gói VIP với PT riêng, phòng tập riêng', 'PT riêng 15 buổi/tháng', 'Đang bán'),
('GT00006', 'Gói Sinh viên', 30, 350000, 'Gói ưu đãi dành cho sinh viên', 'Giảm 30% cho sinh viên', 'Đang bán');

-- =====================================================
-- DANGKIGOI (Đăng ký gói tập)
-- =====================================================
INSERT INTO DANGKIGOI (ma_dang_ky, ma_hv, ma_goi, ngay_bat_dau, ngay_ket_thuc, trang_thai, ghi_chu) VALUES
('DK00001', 'HV00001', 'GT00003', '2024-01-10', '2024-07-08', 'Đang hoạt động', 'Đăng ký gói 6 tháng'),
('DK00002', 'HV00002', 'GT00002', '2024-01-15', '2024-04-14', 'Đang hoạt động', 'Đăng ký gói 3 tháng'),
('DK00003', 'HV00003', 'GT00004', '2024-02-01', '2025-01-31', 'Đang hoạt động', 'Đăng ký gói 12 tháng'),
('DK00004', 'HV00004', 'GT00001', '2024-02-10', '2024-03-11', 'Đang hoạt động', 'Đăng ký gói 1 tháng'),
('DK00005', 'HV00005', 'GT00005', '2024-03-05', '2024-04-04', 'Đang hoạt động', 'Đăng ký gói VIP'),
('DK00006', 'HV00006', 'GT00006', '2024-03-20', '2024-04-19', 'Đang hoạt động', 'Đăng ký gói sinh viên'),
('DK00007', 'HV00007', 'GT00002', '2024-04-01', '2024-06-30', 'Đang hoạt động', 'Đăng ký gói 3 tháng'),
('DK00008', 'HV00008', 'GT00001', '2024-01-15', '2024-02-14', 'Hết hạn', 'Gói đã hết hạn');

-- =====================================================
-- SANPHAM (Sản phẩm)
-- =====================================================
INSERT INTO SANPHAM (ma_sp, ten_sp, gia, ton_kho, mo_ta, trang_thai) VALUES
('SP00001', 'Whey Protein 1kg', 850000, 50, 'Bột protein tăng cơ chất lượng cao', 'Còn hàng'),
('SP00002', 'BCAA 500g', 450000, 30, 'Amino acid hỗ trợ phục hồi cơ', 'Còn hàng'),
('SP00003', 'Găng tay tập gym', 150000, 100, 'Găng tay chống trơn trượt, bảo vệ tay', 'Còn hàng'),
('SP00004', 'Bình lắc Shaker', 80000, 200, 'Bình lắc protein 700ml', 'Còn hàng'),
('SP00005', 'Dây kháng lực', 250000, 60, 'Bộ 5 dây kháng lực đa mức độ', 'Còn hàng'),
('SP00006', 'Áo thun tập gym', 200000, 150, 'Áo thun thể thao thoáng mát', 'Còn hàng'),
('SP00007', 'Quần short tập gym', 180000, 120, 'Quần short thể thao co giãn', 'Còn hàng'),
('SP00008', 'Khăn tập gym', 50000, 300, 'Khăn lau mồ hôi khi tập', 'Còn hàng'),
('SP00009', 'Creatine 300g', 550000, 40, 'Creatine tăng sức mạnh và sức bền', 'Còn hàng'),
('SP00010', 'Pre-Workout', 650000, 35, 'Tăng năng lượng trước khi tập', 'Còn hàng');

-- =====================================================
-- HOADON (Hóa đơn)
-- =====================================================
INSERT INTO HOADON (ma_hd, ma_hv, ma_nv, ngay_lap, tong_tien, loai_hd, trang_thai, ghi_chu) VALUES
('HD00001', 'HV00001', 'NV00002', '2024-01-10', 2400000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói 6 tháng'),
('HD00002', 'HV00002', 'NV00002', '2024-01-15', 1350000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói 3 tháng'),
('HD00003', 'HV00001', 'NV00004', '2024-01-20', 930000, 'Sản phẩm', 'Đã thanh toán', 'Mua protein và BCAA'),
('HD00004', 'HV00003', 'NV00002', '2024-02-01', 4200000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói 12 tháng'),
('HD00005', 'HV00004', 'NV00002', '2024-02-10', 500000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói 1 tháng'),
('HD00006', 'HV00003', 'NV00004', '2024-02-15', 430000, 'Sản phẩm', 'Đã thanh toán', 'Mua găng tay và bình lắc'),
('HD00007', 'HV00005', 'NV00002', '2024-03-05', 1500000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói VIP'),
('HD00008', 'HV00006', 'NV00002', '2024-03-20', 350000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói sinh viên'),
('HD00009', 'HV00007', 'NV00002', '2024-04-01', 1350000, 'Gói tập', 'Đã thanh toán', 'Thanh toán gói 3 tháng'),
('HD00010', 'HV00002', 'NV00004', '2024-04-05', 380000, 'Sản phẩm', 'Đã thanh toán', 'Mua áo và quần tập');

-- =====================================================
-- CHITIET_HOADON (Chi tiết hóa đơn)
-- =====================================================
INSERT INTO CHITIET_HOADON (ma_ct, ma_hd, ma_sp, ma_goi, so_luong, don_gia, thanh_tien) VALUES
('CT00001', 'HD00001', NULL, 'GT00003', 1, 2400000, 2400000),
('CT00002', 'HD00002', NULL, 'GT00002', 1, 1350000, 1350000),
('CT00003', 'HD00003', 'SP00001', NULL, 1, 850000, 850000),
('CT00004', 'HD00003', 'SP00002', NULL, 1, 450000, 450000),
('CT00005', 'HD00004', NULL, 'GT00004', 1, 4200000, 4200000),
('CT00006', 'HD00005', NULL, 'GT00001', 1, 500000, 500000),
('CT00007', 'HD00006', 'SP00003', NULL, 2, 150000, 300000),
('CT00008', 'HD00006', 'SP00004', NULL, 1, 80000, 80000),
('CT00009', 'HD00006', 'SP00008', NULL, 1, 50000, 50000),
('CT00010', 'HD00007', NULL, 'GT00005', 1, 1500000, 1500000),
('CT00011', 'HD00008', NULL, 'GT00006', 1, 350000, 350000),
('CT00012', 'HD00009', NULL, 'GT00002', 1, 1350000, 1350000),
('CT00013', 'HD00010', 'SP00006', NULL, 1, 200000, 200000),
('CT00014', 'HD00010', 'SP00007', NULL, 1, 180000, 180000);

-- =====================================================
-- LICHLAMVIEC (Lịch làm việc)
-- =====================================================
INSERT INTO LICHLAMVIEC (ma_lich, ma_nv, ngay_lam, ca_lam, gio_bat_dau, gio_ket_thuc, ghi_chu) VALUES
('LL00001', 'NV00002', '2024-04-22', 'Sáng', '06:00', '12:00', 'Ca sáng lễ tân'),
('LL00002', 'NV00003', '2024-04-22', 'Sáng', '07:00', '11:00', 'Hướng dẫn PT buổi sáng'),
('LL00003', 'NV00004', '2024-04-22', 'Chiều', '14:00', '18:00', 'Ca chiều bán hàng'),
('LL00004', 'NV00005', '2024-04-22', 'Tối', '18:00', '22:00', 'Hướng dẫn PT buổi tối'),
('LL00005', 'NV00002', '2024-04-23', 'Chiều', '14:00', '20:00', 'Ca chiều lễ tân'),
('LL00006', 'NV00003', '2024-04-23', 'Tối', '18:00', '22:00', 'Hướng dẫn PT buổi tối');

-- =====================================================
-- LICHTAP (Lịch tập)
-- =====================================================
INSERT INTO LICHTAP (ma_lichtap, ma_hv, ma_nv, ngay_tap, gio_bat_dau, gio_ket_thuc, noi_dung, trang_thai) VALUES
('LT00001', 'HV00001', 'NV00003', '2024-04-22', '07:00', '08:00', 'Tập ngực vai tay', 'Đã hoàn thành'),
('LT00002', 'HV00003', 'NV00003', '2024-04-22', '08:00', '09:00', 'Tập lưng', 'Đã hoàn thành'),
('LT00003', 'HV00005', 'NV00003', '2024-04-22', '09:00', '10:00', 'Tập chân', 'Đã hoàn thành'),
('LT00004', 'HV00002', 'NV00005', '2024-04-22', '18:00', '19:00', 'Cardio và bụng', 'Đã hoàn thành'),
('LT00005', 'HV00007', 'NV00005', '2024-04-22', '19:00', '20:00', 'Tập toàn thân', 'Đã hoàn thành'),
('LT00006', 'HV00001', 'NV00003', '2024-04-23', '07:00', '08:00', 'Tập lưng vai', 'Đã đặt'),
('LT00007', 'HV00005', 'NV00005', '2024-04-23', '18:00', '19:00', 'Tập ngực tay', 'Đã đặt');

-- =====================================================
-- DIEMDANH (Điểm danh)
-- =====================================================
INSERT INTO DIEMDANH (ma_diemdanh, ma_hv, ngay_diemdanh, gio_diemdanh, trang_thai, ghi_chu) VALUES
('DD00001', 'HV00001', '2024-04-22', '07:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00002', 'HV00003', '2024-04-22', '08:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00003', 'HV00005', '2024-04-22', '09:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00004', 'HV00002', '2024-04-22', '18:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00005', 'HV00007', '2024-04-22', '19:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00006', 'HV00001', '2024-04-21', '07:30', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00007', 'HV00003', '2024-04-21', '08:15', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00008', 'HV00002', '2024-04-20', '18:30', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00009', 'HV00005', '2024-04-20', '09:00', 'Có mặt', 'Điểm danh bằng mã vạch'),
('DD00010', 'HV00007', '2024-04-19', '19:15', 'Có mặt', 'Điểm danh bằng mã vạch');

-- =====================================================
-- END OF SEED DATA
-- =====================================================
