-- ============================================
-- FIX QR CODE VALIDATION
-- Sửa lỗi validate QR code không nhận diện được
-- ============================================

-- Drop function cũ
DROP FUNCTION IF EXISTS public.validate_qr_checkin(TEXT);

-- Tạo lại function với logic mới
CREATE OR REPLACE FUNCTION public.validate_qr_checkin(p_qr_code TEXT)
RETURNS TABLE(
    is_valid BOOLEAN,
    message TEXT,
    ma_dang_ky VARCHAR(10),
    ma_hv VARCHAR(10),
    ten_hv VARCHAR(100),
    ten_goi VARCHAR(100),
    ngay_het_han DATE,
    days_remaining INTEGER
) AS $$
DECLARE
    v_record RECORD;
    v_qr_json JSON;
    v_ma_dang_ky VARCHAR(10);
BEGIN
    -- Try to parse QR code as JSON
    BEGIN
        v_qr_json := p_qr_code::JSON;
        v_ma_dang_ky := TRIM(v_qr_json->>'ma_dang_ky');
        
        -- Log for debugging
        RAISE NOTICE 'Parsed JSON - ma_dang_ky: %', v_ma_dang_ky;
    EXCEPTION WHEN OTHERS THEN
        -- If not JSON, treat as plain ma_dang_ky
        v_ma_dang_ky := TRIM(p_qr_code);
        
        -- Log for debugging
        RAISE NOTICE 'Plain text - ma_dang_ky: %', v_ma_dang_ky;
    END;
    
    -- Find package by ma_dang_ky (extracted from QR or direct)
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
    
    -- Check if found
    IF NOT FOUND THEN
        RETURN QUERY SELECT 
            FALSE, 
            'Mã QR không hợp lệ hoặc không tồn tại'::TEXT,
            NULL::VARCHAR(10),
            NULL::VARCHAR(10),
            NULL::VARCHAR(100),
            NULL::VARCHAR(100),
            NULL::DATE,
            NULL::INTEGER;
        RETURN;
    END IF;
    
    -- Check if package is active
    IF v_record.trang_thai != 'Đang hoạt động' THEN
        RETURN QUERY SELECT 
            FALSE,
            'Gói tập chưa được kích hoạt'::TEXT,
            v_record.ma_dang_ky,
            v_record.ma_hv,
            v_record.ten_hv,
            v_record.ten_goi,
            v_record.ngay_ket_thuc,
            v_record.days_left;
        RETURN;
    END IF;
    
    -- Check if expired
    IF v_record.ngay_ket_thuc < CURRENT_DATE THEN
        RETURN QUERY SELECT 
            FALSE,
            'Gói tập đã hết hạn'::TEXT,
            v_record.ma_dang_ky,
            v_record.ma_hv,
            v_record.ten_hv,
            v_record.ten_goi,
            v_record.ngay_ket_thuc,
            v_record.days_left;
        RETURN;
    END IF;
    
    -- All checks passed
    RETURN QUERY SELECT 
        TRUE,
        'Gói tập hợp lệ'::TEXT,
        v_record.ma_dang_ky,
        v_record.ma_hv,
        v_record.ten_hv,
        v_record.ten_goi,
        v_record.ngay_ket_thuc,
        v_record.days_left;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.validate_qr_checkin IS 'Kiểm tra tính hợp lệ của mã QR khi điểm danh - Hỗ trợ cả JSON và plain text';

-- Test function
DO $$
DECLARE
    v_test_result RECORD;
BEGIN
    -- Test với một mã đăng ký có sẵn
    SELECT * INTO v_test_result
    FROM public.validate_qr_checkin('{"type":"gym_checkin","ma_dang_ky":"DK000001"}');
    
    RAISE NOTICE 'Test validation function: is_valid=%, message=%', 
        v_test_result.is_valid, v_test_result.message;
END $$;

SELECT '✅ QR validation function fixed successfully!' as status;
