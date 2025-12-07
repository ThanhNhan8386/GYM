-- =====================================================
-- MIGRATION: Thêm cột ma_hv vào bảng tai_khoan
-- Để liên kết tài khoản với học viên
-- =====================================================

-- Thêm cột ma_hv vào bảng tai_khoan
ALTER TABLE tai_khoan 
ADD COLUMN ma_hv VARCHAR(10);

-- Thêm foreign key constraint
ALTER TABLE tai_khoan 
ADD CONSTRAINT fk_tai_khoan_hoc_vien 
FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE SET NULL;

-- Tạo index để tăng tốc độ query
CREATE INDEX idx_tai_khoan_ma_hv ON tai_khoan(ma_hv);

-- Kiểm tra kết quả
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'tai_khoan'
ORDER BY ordinal_position;
