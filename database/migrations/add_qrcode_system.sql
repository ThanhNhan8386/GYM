-- Migration: Add QR Code system for package registration
-- Date: 2025-11-02

-- 1. Add qr_code column to dang_ky_goi table
ALTER TABLE dang_ky_goi ADD COLUMN IF NOT EXISTS qr_code TEXT;
ALTER TABLE dang_ky_goi ADD COLUMN IF NOT EXISTS qr_code_generated_at TIMESTAMP;

-- 2. Create index for QR code lookup
CREATE INDEX IF NOT EXISTS idx_dang_ky_goi_qr_code ON dang_ky_goi(qr_code);

-- 3. Create function to generate QR code data
CREATE OR REPLACE FUNCTION public.generate_qr_data(p_ma_dang_ky CHAR(10))
RETURNS TEXT AS $$
DECLARE
    v_qr_data TEXT;
    v_record RECORD;
BEGIN
    -- Get package registration info
    SELECT 
        dk.ma_dang_ky,
        dk.ma_hv,
        hv.ten_hv,
        dk.ngay_bat_dau,
        dk.ngay_ket_thuc,
        dk.trang_thai,
        gt.ten_goi
    INTO v_record
    FROM dang_ky_goi dk
    JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
    JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
    WHERE dk.ma_dang_ky = p_ma_dang_ky;
    
    -- Generate QR data in JSON format
    v_qr_data := json_build_object(
        'type', 'gym_checkin',
        'ma_dang_ky', v_record.ma_dang_ky,
        'ma_hv', v_record.ma_hv,
        'ten_hv', v_record.ten_hv,
        'ten_goi', v_record.ten_goi,
        'ngay_bat_dau', v_record.ngay_bat_dau,
        'ngay_ket_thuc', v_record.ngay_ket_thuc,
        'trang_thai', v_record.trang_thai,
        'generated_at', CURRENT_TIMESTAMP
    )::TEXT;
    
    -- Update the record with QR code
    UPDATE dang_ky_goi 
    SET qr_code = v_qr_data,
        qr_code_generated_at = CURRENT_TIMESTAMP
    WHERE ma_dang_ky = p_ma_dang_ky;
    
    RETURN v_qr_data;
END;
$$ LANGUAGE plpgsql;

-- 4. Create function to validate QR code for check-in
CREATE OR REPLACE FUNCTION public.validate_qr_checkin(p_qr_code TEXT)
RETURNS TABLE(
    is_valid BOOLEAN,
    message TEXT,
    ma_dang_ky CHAR(10),
    ma_hv CHAR(10),
    ten_hv VARCHAR(100),
    ten_goi VARCHAR(100),
    ngay_het_han DATE,
    days_remaining INTEGER
) AS $$
DECLARE
    v_record RECORD;
BEGIN
    -- Find package by QR code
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
    WHERE dk.qr_code = p_qr_code;
    
    -- Check if found
    IF NOT FOUND THEN
        RETURN QUERY SELECT 
            FALSE, 
            'Mã QR không hợp lệ hoặc không tồn tại'::TEXT,
            NULL::CHAR(10),
            NULL::CHAR(10),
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
            'Gói tập đã quá hạn'::TEXT,
            v_record.ma_dang_ky,
            v_record.ma_hv,
            v_record.ten_hv,
            v_record.ten_goi,
            v_record.ngay_ket_thuc,
            v_record.days_left;
        RETURN;
    END IF;
    
    -- Valid package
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

-- 5. Create trigger to auto-generate QR when status changes to "Đang hoạt động"
CREATE OR REPLACE FUNCTION public.auto_generate_qr_on_approval()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if status changed to "Đang hoạt động" and QR not yet generated
    IF NEW.trang_thai = 'Đang hoạt động' AND 
       (OLD.trang_thai IS NULL OR OLD.trang_thai != 'Đang hoạt động') AND
       NEW.qr_code IS NULL THEN
        
        -- Update QR code in a separate statement
        UPDATE dang_ky_goi 
        SET qr_code = public.generate_qr_data(NEW.ma_dang_ky),
            qr_code_generated_at = CURRENT_TIMESTAMP
        WHERE ma_dang_ky = NEW.ma_dang_ky;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS trigger_auto_generate_qr ON dang_ky_goi;

-- Create trigger (AFTER instead of BEFORE)
CREATE TRIGGER trigger_auto_generate_qr
    AFTER UPDATE ON dang_ky_goi
    FOR EACH ROW
    EXECUTE FUNCTION public.auto_generate_qr_on_approval();

-- 6. Generate QR codes for existing active packages
UPDATE dang_ky_goi 
SET qr_code = public.generate_qr_data(ma_dang_ky),
    qr_code_generated_at = CURRENT_TIMESTAMP
WHERE trang_thai = 'Đang hoạt động' 
  AND qr_code IS NULL;

-- 7. Add comments
COMMENT ON COLUMN dang_ky_goi.qr_code IS 'Mã QR dùng để điểm danh, chứa thông tin gói tập dạng JSON';
COMMENT ON COLUMN dang_ky_goi.qr_code_generated_at IS 'Thời điểm sinh mã QR';
COMMENT ON FUNCTION public.generate_qr_data IS 'Tạo dữ liệu QR code cho gói đăng ký';
COMMENT ON FUNCTION public.validate_qr_checkin IS 'Kiểm tra tính hợp lệ của mã QR khi điểm danh';

-- Success message
SELECT 'QR Code system migration completed successfully!' as status;

-- Show sample QR codes
SELECT 
    dk.ma_dang_ky,
    hv.ten_hv,
    gt.ten_goi,
    dk.ngay_ket_thuc,
    dk.trang_thai,
    CASE 
        WHEN dk.qr_code IS NOT NULL THEN 'Đã có QR'
        ELSE 'Chưa có QR'
    END as qr_status
FROM dang_ky_goi dk
JOIN hoc_vien hv ON dk.ma_hv = hv.ma_hv
JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
WHERE dk.trang_thai = 'Đang hoạt động'
LIMIT 5;
