-- Migration: Add barcode and enhance attendance tracking
-- Date: 2025-11-02
-- Version 3: Sử dụng tên bảng có dấu gạch dưới

-- 1. Add ma_barcode column to hoc_vien table if not exists
ALTER TABLE hoc_vien ADD COLUMN IF NOT EXISTS ma_barcode VARCHAR(50);

-- 2. Add unique constraint for ma_barcode (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'hoc_vien_ma_barcode_key'
    ) THEN
        ALTER TABLE hoc_vien ADD CONSTRAINT hoc_vien_ma_barcode_key UNIQUE (ma_barcode);
    END IF;
END $$;

-- 3. Create index for faster barcode lookup
CREATE INDEX IF NOT EXISTS idx_hoc_vien_barcode ON hoc_vien(ma_barcode);

-- 4. Update diem_danh table structure to match new requirements
-- Add columns if they don't exist
ALTER TABLE diem_danh ADD COLUMN IF NOT EXISTS ma_dang_ky CHAR(10);
ALTER TABLE diem_danh ADD COLUMN IF NOT EXISTS ghi_chu VARCHAR(255);

-- 5. Add foreign key constraint for ma_dang_ky
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'diem_danh_ma_dang_ky_fkey'
    ) THEN
        ALTER TABLE diem_danh 
        ADD CONSTRAINT diem_danh_ma_dang_ky_fkey 
        FOREIGN KEY (ma_dang_ky) REFERENCES dang_ky_goi(ma_dang_ky) ON DELETE SET NULL;
    END IF;
END $$;

-- 6. Generate barcodes for existing members who don't have one
UPDATE hoc_vien 
SET ma_barcode = 'GYM' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || 
                 LPAD(CAST(SUBSTRING(ma_hv FROM '[0-9]+') AS INTEGER)::TEXT, 8, '0')
WHERE ma_barcode IS NULL;

-- 7. Create index for better performance
CREATE INDEX IF NOT EXISTS idx_diem_danh_ma_hv_ngay_gio ON diem_danh(ma_hv, ngay_gio DESC);
CREATE INDEX IF NOT EXISTS idx_dang_ky_goi_ma_hv_trang_thai ON dang_ky_goi(ma_hv, trang_thai);
CREATE INDEX IF NOT EXISTS idx_dang_ky_goi_ngay_ket_thuc ON dang_ky_goi(ngay_ket_thuc);

-- 8. Add comments
COMMENT ON COLUMN hoc_vien.ma_barcode IS 'Mã vạch duy nhất cho mỗi học viên để quét khi vào/ra phòng tập';
COMMENT ON COLUMN diem_danh.ma_dang_ky IS 'Mã đăng ký gói tập được sử dụng khi điểm danh';

-- Xong! Migration hoàn tất
SELECT 'Migration completed successfully!' as status;

-- Hiển thị một vài mã barcode mẫu
SELECT ma_hv, ten_hv, ma_barcode 
FROM hoc_vien 
WHERE ma_barcode IS NOT NULL 
LIMIT 5;
