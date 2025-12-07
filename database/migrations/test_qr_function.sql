-- ============================================
-- TEST QR VALIDATION FUNCTION
-- ============================================

-- 1. Kiểm tra các gói tập hiện có
SELECT 
    ma_dang_ky,
    ma_hv,
    trang_thai,
    ngay_bat_dau,
    ngay_ket_thuc,
    CASE 
        WHEN ngay_ket_thuc >= CURRENT_DATE THEN 'Còn hạn'
        ELSE 'Hết hạn'
    END as tinh_trang,
    (ngay_ket_thuc - CURRENT_DATE) as days_remaining
FROM dang_ky_goi
ORDER BY ma_dang_ky DESC
LIMIT 5;

-- 2. Test với JSON format (như QR code thực tế)
SELECT '=== TEST 1: JSON FORMAT ===' as test;
SELECT * FROM public.validate_qr_checkin(
    '{"type":"gym_checkin","ma_dang_ky":"DK000038","ma_hv":"HV00001"}'
);

-- 3. Test với plain text (chỉ mã đăng ký)
SELECT '=== TEST 2: PLAIN TEXT ===' as test;
SELECT * FROM public.validate_qr_checkin('DK000038');

-- 4. Test với mã không tồn tại
SELECT '=== TEST 3: KHÔNG TỒN TẠI ===' as test;
SELECT * FROM public.validate_qr_checkin('DK999999');

-- 5. Kiểm tra gói tập cụ thể
SELECT '=== THÔNG TIN GÓI DK000038 ===' as info;
SELECT 
    dk.ma_dang_ky,
    dk.ma_hv,
    hv.ten_hv,
    gt.ten_goi,
    dk.trang_thai,
    dk.ngay_bat_dau,
    dk.ngay_ket_thuc,
    (dk.ngay_ket_thuc - CURRENT_DATE) as days_left,
    CASE 
        WHEN dk.trang_thai = 'Đang hoạt động' AND dk.ngay_ket_thuc >= CURRENT_DATE THEN 'HỢP LỆ'
        WHEN dk.trang_thai != 'Đang hoạt động' THEN 'CHƯA KÍCH HOẠT'
        WHEN dk.ngay_ket_thuc < CURRENT_DATE THEN 'HẾT HẠN'
        ELSE 'KHÔNG RÕ'
    END as ket_qua
FROM dang_ky_goi dk
JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
WHERE dk.ma_dang_ky = 'DK000038';

-- 6. Tạo QR code nếu chưa có
SELECT '=== TẠO QR CODE ===' as action;
UPDATE dang_ky_goi 
SET qr_code = public.generate_qr_data(ma_dang_ky),
    qr_code_generated_at = CURRENT_TIMESTAMP
WHERE ma_dang_ky = 'DK000038'
  AND (qr_code IS NULL OR qr_code_generated_at IS NULL);

-- 7. Xem QR code đã tạo
SELECT '=== QR CODE ĐÃ TẠO ===' as result;
SELECT 
    ma_dang_ky,
    LEFT(qr_code, 100) as qr_code_preview,
    qr_code_generated_at
FROM dang_ky_goi
WHERE ma_dang_ky = 'DK000038';

SELECT '✅ Test completed!' as status;
