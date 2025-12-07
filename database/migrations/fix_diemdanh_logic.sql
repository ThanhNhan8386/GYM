-- ============================================
-- FIX LOGIC ĐIỂM DANH - ĐANG TẬP / RỜI PHÒNG
-- Date: 2025-11-02
-- ============================================

-- Kiểm tra cấu trúc bảng hiện tại
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'diem_danh'
ORDER BY ordinal_position;

-- Nếu bảng chưa có cột thoi_gian_vao, thoi_gian_ra, cần thêm:
-- (Chạy nếu cần)
ALTER TABLE diem_danh 
ADD COLUMN IF NOT EXISTS thoi_gian_vao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS thoi_gian_ra TIMESTAMP,
ADD COLUMN IF NOT EXISTS trang_thai_hien_tai VARCHAR(20) DEFAULT 'Đang tập';

-- Tạo view để xem học viên đang tập
CREATE OR REPLACE VIEW v_hoc_vien_dang_tap AS
SELECT 
    dd.ma_diemdanh,
    dd.ma_hv,
    hv.ten_hv,
    dd.thoi_gian_vao,
    dd.trang_thai_hien_tai,
    EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - dd.thoi_gian_vao))/60 as phut_da_tap,
    dk.ma_dang_ky,
    gt.ten_goi,
    dk.ngay_ket_thuc
FROM diem_danh dd
JOIN hoc_vien hv ON dd.ma_hv = hv.ma_hv
LEFT JOIN dang_ky_goi dk ON dd.ma_hv = dk.ma_hv 
    AND dk.trang_thai = 'Đang hoạt động'
LEFT JOIN goi_tap gt ON dk.ma_goi = gt.ma_goi
WHERE dd.thoi_gian_ra IS NULL
  AND dd.thoi_gian_vao::date = CURRENT_DATE
ORDER BY dd.thoi_gian_vao DESC;

SELECT '✅ Migration hoàn thành! Kiểm tra cấu trúc bảng ở trên.' as status;
