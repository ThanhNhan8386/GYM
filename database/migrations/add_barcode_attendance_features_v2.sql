-- Migration: Add barcode and enhance attendance tracking
-- Date: 2025-11-02
-- Version 2: Without schema prefix

-- 1. Add ma_barcode column to hocvien table if not exists
ALTER TABLE hocvien ADD COLUMN IF NOT EXISTS ma_barcode VARCHAR(50);

-- 2. Add unique constraint for ma_barcode (if not exists)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'hocvien_ma_barcode_key'
    ) THEN
        ALTER TABLE hocvien ADD CONSTRAINT hocvien_ma_barcode_key UNIQUE (ma_barcode);
    END IF;
END $$;

-- 3. Create index for faster barcode lookup
CREATE INDEX IF NOT EXISTS idx_hocvien_barcode ON hocvien(ma_barcode);

-- 4. Update diemdanh table structure to match new requirements
-- Add columns if they don't exist
ALTER TABLE diemdanh ADD COLUMN IF NOT EXISTS ma_dangky CHAR(10);
ALTER TABLE diemdanh ADD COLUMN IF NOT EXISTS ghi_chu VARCHAR(255);

-- 5. Add foreign key constraint for ma_dangky
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'diemdanh_ma_dangky_fkey'
    ) THEN
        ALTER TABLE diemdanh 
        ADD CONSTRAINT diemdanh_ma_dangky_fkey 
        FOREIGN KEY (ma_dangky) REFERENCES dangkigoi(madk) ON DELETE SET NULL;
    END IF;
END $$;

-- 6. Generate barcodes for existing members who don't have one
UPDATE hocvien 
SET ma_barcode = 'GYM' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || 
                 LPAD(CAST(SUBSTRING(mahv FROM '[0-9]+') AS INTEGER)::TEXT, 8, '0')
WHERE ma_barcode IS NULL;

-- 7. Create index for better performance
CREATE INDEX IF NOT EXISTS idx_diemdanh_mahv_thoigianvao ON diemdanh(mahv, thoigianvao DESC);
CREATE INDEX IF NOT EXISTS idx_dangkigoi_mahv_tinhtrang ON dangkigoi(mahv, tinhtrang);
CREATE INDEX IF NOT EXISTS idx_dangkigoi_ngayketthuc ON dangkigoi(ngayketthuc);

-- 8. Add comments
COMMENT ON COLUMN hocvien.ma_barcode IS 'Mã vạch duy nhất cho mỗi học viên để quét khi vào/ra phòng tập';
COMMENT ON COLUMN diemdanh.ma_dangky IS 'Mã đăng ký gói tập được sử dụng khi điểm danh';

-- Xong! Migration hoàn tất
SELECT 'Migration completed successfully!' as status;
