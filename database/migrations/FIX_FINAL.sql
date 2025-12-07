-- ============================================
-- SỬA LỖI CUỐI CÙNG - CHẠY FILE NÀY!
-- ============================================

-- 1. Xóa function cũ HOÀN TOÀN
DROP FUNCTION IF EXISTS public.validate_qr_checkin(TEXT) CASCADE;

-- 2. Tạo lại function MỚI với VARCHAR
CREATE OR REPLACE FUNCTION public.validate_qr_checkin(p_qr_code TEXT)
RETURNS TABLE(
    is_valid BOOLEAN,
    message TEXT,
    ma_dang_ky VARCHAR(20),  -- Tăng lên 20 để chắc chắn
    ma_hv VARCHAR(20),
    ten_hv VARCHAR(100),
    ten_goi VARCHAR(100),
    ngay_het_han DATE,
    days_remaining INTEGER
) AS $$
DECLARE
    v_record RECORD;
    v_ma_dang_ky VARCHAR(20);
BEGIN
    -- Parse JSON để lấy ma_dang_ky
    BEGIN
        v_ma_dang_ky := TRIM((p_qr_code::JSON)->>'ma_dang_ky');
        RAISE NOTICE 'Parsed JSON - ma_dang_ky: %', v_ma_dang_ky;
    EXCEPTION WHEN OTHERS THEN
        v_ma_dang_ky := TRIM(p_qr_code);
        RAISE NOTICE 'Plain text - ma_dang_ky: %', v_ma_dang_ky;
    END;
    
    -- Tìm gói tập
    SELECT 
        dk.ma_dang_ky,
        dk.ma_hv,
        hv.ten_hv,
        gt.ten_goi,
        dk.ngay_ket_thuc,
        dk.trang_thai,
        (dk.ngay_ket_thuc - CURRENT_DATE) as days_left
    INTO v_record
    FROM dang_ky_goi dk
    JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
    JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
    WHERE dk.ma_dang_ky = v_ma_dang_ky;
    
    -- Không tìm thấy
    IF NOT FOUND THEN
        RETURN QUERY SELECT 
            FALSE, 
            'Mã QR không hợp lệ hoặc không tồn tại'::TEXT,
            v_ma_dang_ky::VARCHAR(20),
            NULL::VARCHAR(20),
            NULL::VARCHAR(100),
            NULL::VARCHAR(100),
            NULL::DATE,
            NULL::INTEGER;
        RETURN;
    END IF;
    
    -- Chưa kích hoạt
    IF v_record.trang_thai != 'Đang hoạt động' THEN
        RETURN QUERY SELECT 
            FALSE,
            'Gói tập chưa được kích hoạt'::TEXT,
            v_record.ma_dang_ky::VARCHAR(20),
            v_record.ma_hv::VARCHAR(20),
            v_record.ten_hv,
            v_record.ten_goi,
            v_record.ngay_ket_thuc,
            v_record.days_left;
        RETURN;
    END IF;
    
    -- Đã hết hạn
    IF v_record.ngay_ket_thuc < CURRENT_DATE THEN
        RETURN QUERY SELECT 
            FALSE,
            'Gói tập đã hết hạn'::TEXT,
            v_record.ma_dang_ky::VARCHAR(20),
            v_record.ma_hv::VARCHAR(20),
            v_record.ten_hv,
            v_record.ten_goi,
            v_record.ngay_ket_thuc,
            v_record.days_left;
        RETURN;
    END IF;
    
    -- Hợp lệ
    RETURN QUERY SELECT 
        TRUE,
        'Gói tập hợp lệ'::TEXT,
        v_record.ma_dang_ky::VARCHAR(20),
        v_record.ma_hv::VARCHAR(20),
        v_record.ten_hv,
        v_record.ten_goi,
        v_record.ngay_ket_thuc,
        v_record.days_left;
END;
$$ LANGUAGE plpgsql;

-- 3. Test ngay
DO $$
DECLARE
    v_result RECORD;
BEGIN
    RAISE NOTICE '=== TESTING FUNCTION ===';
    
    -- Test với JSON
    SELECT * INTO v_result 
    FROM validate_qr_checkin('{"type":"gym_checkin","ma_dang_ky":"DK000038"}');
    
    RAISE NOTICE 'Result: is_valid=%, message=%, ma_dang_ky=%', 
        v_result.is_valid, v_result.message, v_result.ma_dang_ky;
        
    IF v_result.is_valid THEN
        RAISE NOTICE '✅ SUCCESS!';
    ELSE
        RAISE NOTICE '❌ FAILED: %', v_result.message;
    END IF;
END $$;

-- 4. Kiểm tra function đã được tạo
SELECT 
    proname as function_name,
    pg_get_function_result(oid) as return_type
FROM pg_proc 
WHERE proname = 'validate_qr_checkin';

SELECT '✅ DONE! Restart backend và test lại!' as status;
