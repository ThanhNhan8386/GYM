-- ============================================
-- FIX HOÀN CHỈNH HỆ THỐNG QR CODE ĐIỂM DANH
-- Date: 2025-11-03
-- ============================================

-- 1. Tạo sequence cho ma_diemdanh
CREATE SEQUENCE IF NOT EXISTS seq_diem_danh START 1;

-- 2. Tạo function generate ID điểm danh
CREATE OR REPLACE FUNCTION generate_ma_diemdanh()
RETURNS VARCHAR(10) AS $$
DECLARE
    next_id INTEGER;
    new_ma VARCHAR(10);
BEGIN
    next_id := nextval('seq_diem_danh');
    new_ma := 'DD' || LPAD(next_id::TEXT, 5, '0');
    RETURN new_ma;
END;
$$ LANGUAGE plpgsql;

-- 3. Đồng bộ sequence với dữ liệu hiện có
SELECT setval('seq_diem_danh', 
    COALESCE((SELECT MAX(SUBSTRING(ma_diemdanh FROM 3)::INTEGER) FROM diem_danh WHERE ma_diemdanh ~ '^DD[0-9]+$'), 0) + 1,
    false
);

-- 4. Test function
SELECT generate_ma_diemdanh() as test_ma_diemdanh;

-- 5. Kiểm tra cấu trúc bảng
SELECT column_name, data_type, column_default
FROM information_schema.columns 
WHERE table_name = 'diem_danh'
ORDER BY ordinal_position;

-- 6. Kiểm tra view học viên đang tập
SELECT * FROM v_hoc_vien_dang_tap LIMIT 5;

SELECT '✅ Migration hoàn thành! Hệ thống sẵn sàng.' as status;
