-- =====================================================
-- FIX: Cập nhật tài khoản hiện có để liên kết với học viên
-- =====================================================

-- Bước 1: Kiểm tra các tài khoản học viên chưa có ma_hv
SELECT tk.ma_tk, tk.username, tk.vai_tro, tk.ma_hv
FROM tai_khoan tk
WHERE tk.vai_tro = 'Học viên' AND tk.ma_hv IS NULL;

-- Bước 2: Tạo học viên cho tài khoản 'nhan1' (nếu chưa có)
-- Kiểm tra xem học viên đã tồn tại chưa
SELECT * FROM hoc_vien WHERE ma_hv = 'HV001';

-- Nếu chưa có, tạo mới:
INSERT INTO hoc_vien (ma_hv, ten_hv, ngay_dang_ky, trang_thai)
VALUES ('HV001', 'Nguyễn Văn Nhân', CURRENT_DATE, 'Hoạt động')
ON CONFLICT (ma_hv) DO NOTHING;

-- Bước 3: Cập nhật tài khoản 'nhan1' để liên kết với học viên
UPDATE tai_khoan 
SET ma_hv = 'HV001' 
WHERE username = 'nhan1' AND vai_tro = 'Học viên';

-- Bước 4: Kiểm tra kết quả
SELECT 
    tk.username, 
    tk.vai_tro,
    tk.ma_hv, 
    hv.ten_hv,
    hv.email,
    hv.sdt
FROM tai_khoan tk
LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
WHERE tk.username = 'nhan1';

-- Bước 5: Nếu có nhiều tài khoản học viên khác chưa có ma_hv
-- Chạy script này để tự động tạo và liên kết:
DO $$
DECLARE
    account RECORD;
    new_ma_hv VARCHAR(10);
    counter INTEGER := 2; -- Bắt đầu từ HV002 vì HV001 đã dùng
BEGIN
    FOR account IN 
        SELECT ma_tk, username 
        FROM tai_khoan 
        WHERE vai_tro = 'Học viên' AND ma_hv IS NULL
    LOOP
        -- Tạo mã học viên mới
        new_ma_hv := 'HV' || LPAD(counter::TEXT, 3, '0');
        
        -- Tạo học viên
        INSERT INTO hoc_vien (ma_hv, ten_hv, ngay_dang_ky, trang_thai)
        VALUES (new_ma_hv, account.username, CURRENT_DATE, 'Hoạt động');
        
        -- Cập nhật tài khoản
        UPDATE tai_khoan SET ma_hv = new_ma_hv WHERE ma_tk = account.ma_tk;
        
        RAISE NOTICE 'Created HV % for user %', new_ma_hv, account.username;
        
        counter := counter + 1;
    END LOOP;
END $$;

-- Bước 6: Kiểm tra tất cả tài khoản học viên
SELECT 
    tk.username, 
    tk.ma_hv, 
    hv.ten_hv,
    CASE 
        WHEN tk.ma_hv IS NULL THEN '❌ Chưa liên kết'
        ELSE '✅ Đã liên kết'
    END as trang_thai
FROM tai_khoan tk
LEFT JOIN hoc_vien hv ON tk.ma_hv = hv.ma_hv
WHERE tk.vai_tro = 'Học viên'
ORDER BY tk.username;
