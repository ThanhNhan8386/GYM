-- ============================================
-- FIX: Tăng giới hạn VARCHAR cho QR validation
-- Date: 2025-11-02
-- Issue: "value too long for type character varying(10)"
-- ============================================

-- Drop function cũ
DROP FUNCTION IF EXISTS public.validate_qr_checkin(TEXT) CASCADE;

-- Tạo lại function với VARCHAR(255) thay vì VARCHAR(10)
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
    v_ma_dang_ky VARCHAR(255);  -- ✅ TĂNG TỪ 10 LÊN 255
    v_qr_input TEXT;
BEGIN
    -- Làm sạch input
    v_qr_input := TRIM(p_qr_code);
    
    -- Parse JSON để lấy ma_dang_ky
    BEGIN
        -- Thử parse JSON
        v_ma_dang_ky := TRIM((v_qr_input::JSON)->>'ma_dang_ky');
        RAISE NOTICE 'Parsed JSON - ma_dang_ky: %', v_ma_dang_ky;
    EXCEPTION WHEN OTHERS THEN
        -- Nếu không phải JSON, coi như plain text
        v_ma_dang_ky := v_qr_input;
        RAISE NOTICE 'Plain text - ma_dang_ky: %', v_ma_dang_ky;
    END;
    
    -- Validate độ dài ma_dang_ky (phải <= 10 ký tự)
    IF LENGTH(v_ma_dang_ky) > 10 THEN
        RETURN QUERY SELECT 
            FALSE, 
            'Mã đăng ký không hợp lệ (quá dài)'::TEXT,
            NULL::VARCHAR(10), NULL::VARCHAR(10), NULL::VARCHAR(100),
            NULL::VARCHAR(100), NULL::DATE, NULL::INTEGER;
        RETURN;
    END IF;
    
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
            NULL::VARCHAR(10), NULL::VARCHAR(10), NULL::VARCHAR(100),
            NULL::VARCHAR(100), NULL::DATE, NULL::INTEGER;
        RETURN;
    END IF;
    
    -- Chưa kích hoạt
    IF v_record.trang_thai != 'Đang hoạt động' THEN
        RETURN QUERY SELECT 
            FALSE, 'Gói tập chưa được kích hoạt'::TEXT,
            v_record.ma_dang_ky, v_record.ma_hv, v_record.ten_hv,
            v_record.ten_goi, v_record.ngay_ket_thuc, v_record.days_left;
        RETURN;
    END IF;
    
    -- Đã hết hạn
    IF v_record.ngay_ket_thuc < CURRENT_DATE THEN
        RETURN QUERY SELECT 
            FALSE, 'Gói tập đã hết hạn'::TEXT,
            v_record.ma_dang_ky, v_record.ma_hv, v_record.ten_hv,
            v_record.ten_goi, v_record.ngay_ket_thuc, v_record.days_left;
        RETURN;
    END IF;
    
    -- Hợp lệ
    RETURN QUERY SELECT 
        TRUE, 'Gói tập hợp lệ'::TEXT,
        v_record.ma_dang_ky, v_record.ma_hv, v_record.ten_hv,
        v_record.ten_goi, v_record.ngay_ket_thuc, v_record.days_left;
END;
$$ LANGUAGE plpgsql;

-- Test function
DO $$
DECLARE
    v_result RECORD;
BEGIN
    -- Test với JSON
    SELECT * INTO v_result FROM validate_qr_checkin('{"type":"gym_checkin","ma_dang_ky":"DK000038"}');
    RAISE NOTICE 'Test JSON: is_valid=%, message=%', v_result.is_valid, v_result.message;
    
    -- Test với plain text
    SELECT * INTO v_result FROM validate_qr_checkin('DK000038');
    RAISE NOTICE 'Test Plain: is_valid=%, message=%', v_result.is_valid, v_result.message;
END $$;

SELECT '✅ Function đã được sửa! Restart backend và test lại.' as status;
