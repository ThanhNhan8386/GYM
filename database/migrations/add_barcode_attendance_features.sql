-- Migration: Add barcode and enhance attendance tracking
-- Date: 2025-11-02

-- 1. Add ma_barcode column to hocvien table if not exists
ALTER TABLE public.hocvien ADD COLUMN IF NOT EXISTS ma_barcode VARCHAR(50) UNIQUE;

-- 2. Create index for faster barcode lookup
CREATE INDEX IF NOT EXISTS idx_hocvien_barcode ON public.hocvien(ma_barcode);

-- 3. Update diemdanh table structure to match new requirements
-- Add columns if they don't exist
ALTER TABLE public.diemdanh ADD COLUMN IF NOT EXISTS ma_dangky CHAR(10);
ALTER TABLE public.diemdanh ADD COLUMN IF NOT EXISTS ghi_chu VARCHAR(255);

-- 4. Add foreign key constraint for ma_dangky
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'diemdanh_ma_dangky_fkey'
    ) THEN
        ALTER TABLE public.diemdanh 
        ADD CONSTRAINT diemdanh_ma_dangky_fkey 
        FOREIGN KEY (ma_dangky) REFERENCES public.dangkigoi(madk) ON DELETE SET NULL;
    END IF;
END $$;

-- 5. Create function to generate barcode for existing members
CREATE OR REPLACE FUNCTION public.generate_barcode_for_member(p_mahv CHAR(10))
RETURNS VARCHAR(50) AS $$
DECLARE
    v_barcode VARCHAR(50);
BEGIN
    -- Generate barcode format: GYM + timestamp + random 4 digits
    v_barcode := 'GYM' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDDHH24MISS') || 
                 LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
    
    -- Update member with new barcode
    UPDATE public.hocvien SET ma_barcode = v_barcode WHERE mahv = p_mahv;
    
    RETURN v_barcode;
END;
$$ LANGUAGE plpgsql;

-- 6. Generate barcodes for existing members who don't have one
UPDATE public.hocvien 
SET ma_barcode = 'GYM' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || 
                 LPAD(CAST(SUBSTRING(mahv FROM '[0-9]+') AS INTEGER)::TEXT, 8, '0')
WHERE ma_barcode IS NULL;

-- 7. Create view for attendance with package validation
CREATE OR REPLACE VIEW public.v_diemdanh_detail AS
SELECT 
    dd.madd,
    dd.mahv,
    hv.hoten,
    hv.sdt,
    hv.ma_barcode,
    dd.thoigianvao,
    dd.thoigianra,
    dd.trangthai,
    dd.ghi_chu,
    dk.madk,
    dk.magoi,
    gt.tengoi,
    dk.ngaybatdau,
    dk.ngayketthuc,
    dk.tinhtrang as tinhtrang_goi,
    CASE 
        WHEN dk.ngayketthuc >= CURRENT_DATE THEN 'Còn hạn'
        ELSE 'Hết hạn'
    END as trang_thai_goi_hien_tai
FROM public.diemdanh dd
JOIN public.hocvien hv ON dd.mahv = hv.mahv
LEFT JOIN public.dangkigoi dk ON dd.mahv = dk.mahv 
    AND dk.tinhtrang = 'Còn hạn'
    AND dk.ngayketthuc >= dd.thoigianvao::date
LEFT JOIN public.goitap gt ON dk.magoi = gt.magoi
ORDER BY dd.thoigianvao DESC;

-- 8. Create function to validate package before check-in
CREATE OR REPLACE FUNCTION public.validate_package_checkin(p_mahv CHAR(10))
RETURNS TABLE(
    is_valid BOOLEAN,
    message VARCHAR(255),
    ma_dangky CHAR(10),
    ten_goi VARCHAR(100),
    ngay_het_han DATE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN dk.madk IS NOT NULL AND dk.ngayketthuc >= CURRENT_DATE THEN TRUE
            ELSE FALSE
        END as is_valid,
        CASE 
            WHEN dk.madk IS NULL THEN 'Học viên chưa đăng ký gói tập'
            WHEN dk.ngayketthuc < CURRENT_DATE THEN 'Gói tập đã hết hạn'
            ELSE 'Gói tập hợp lệ'
        END as message,
        dk.madk,
        gt.tengoi,
        dk.ngayketthuc
    FROM public.hocvien hv
    LEFT JOIN public.dangkigoi dk ON hv.mahv = dk.mahv 
        AND dk.tinhtrang = 'Còn hạn'
        AND dk.ngayketthuc >= CURRENT_DATE
    LEFT JOIN public.goitap gt ON dk.magoi = gt.magoi
    WHERE hv.mahv = p_mahv
    ORDER BY dk.ngaybatdau DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- 9. Create trigger to update dangkigoi status when expired
CREATE OR REPLACE FUNCTION public.update_expired_packages()
RETURNS void AS $$
BEGIN
    UPDATE public.dangkigoi 
    SET tinhtrang = 'Hết hạn'
    WHERE tinhtrang = 'Còn hạn' 
    AND ngayketthuc < CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- 10. Create index for better performance
CREATE INDEX IF NOT EXISTS idx_diemdanh_mahv_thoigianvao ON public.diemdanh(mahv, thoigianvao DESC);
CREATE INDEX IF NOT EXISTS idx_dangkigoi_mahv_tinhtrang ON public.dangkigoi(mahv, tinhtrang);
CREATE INDEX IF NOT EXISTS idx_dangkigoi_ngayketthuc ON public.dangkigoi(ngayketthuc);

COMMENT ON COLUMN public.hocvien.ma_barcode IS 'Mã vạch duy nhất cho mỗi học viên để quét khi vào/ra phòng tập';
COMMENT ON COLUMN public.diemdanh.ma_dangky IS 'Mã đăng ký gói tập được sử dụng khi điểm danh';
COMMENT ON FUNCTION public.validate_package_checkin IS 'Kiểm tra gói tập của học viên có hợp lệ để check-in không';
