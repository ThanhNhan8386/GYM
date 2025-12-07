-- ============================================
-- ĐƠN GIẢN HÓA QR CODE - CHỈ GIỮ MÃ ĐĂNG KÝ
-- Date: 2025-11-02
-- ============================================

-- Sửa lại function generate_qr_data để chỉ trả về ma_dang_ky
CREATE OR REPLACE FUNCTION public.generate_qr_data(p_ma_dang_ky VARCHAR(10))
RETURNS TEXT AS $$
BEGIN
    -- Chỉ trả về mã đăng ký, không cần JSON phức tạp
    RETURN p_ma_dang_ky;
END;
$$ LANGUAGE plpgsql;

-- Cập nhật lại QR code cho tất cả gói đang hoạt động
UPDATE dang_ky_goi 
SET qr_code = ma_dang_ky,
    qr_code_generated_at = CURRENT_TIMESTAMP
WHERE trang_thai = 'Đang hoạt động';

-- Kiểm tra kết quả
SELECT 
    ma_dang_ky,
    ma_hv,
    qr_code,
    qr_code_generated_at
FROM dang_ky_goi
WHERE trang_thai = 'Đang hoạt động'
ORDER BY ma_dang_ky DESC
LIMIT 10;

SELECT '✅ QR Code đã được đơn giản hóa! Chỉ còn mã đăng ký.' as status;
