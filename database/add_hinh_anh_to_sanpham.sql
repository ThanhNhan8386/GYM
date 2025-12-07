-- Thêm cột hinh_anh vào bảng sản phẩm
-- Hỗ trợ cả 2 tên bảng: SANPHAM (chữ hoa) và san_pham (chữ thường)

DO $$
BEGIN
    -- Kiểm tra bảng san_pham tồn tại (chữ thường - chuẩn)
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'san_pham') THEN
        -- Thêm cột nếu chưa có
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = 'san_pham' AND column_name = 'hinh_anh') THEN
            ALTER TABLE san_pham ADD COLUMN hinh_anh TEXT;
            RAISE NOTICE 'Đã thêm cột hinh_anh vào bảng san_pham';
        ELSE
            RAISE NOTICE 'Cột hinh_anh đã tồn tại trong bảng san_pham';
        END IF;
        
        -- Cập nhật một số sản phẩm mẫu với hình ảnh
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1579364046732-c21c2f36d0c8?w=400' 
        WHERE ten_sp ILIKE '%protein%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%găng%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1556817411-31ae72fa3ea0?w=400' 
        WHERE ten_sp ILIKE '%bình%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%áo%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400' 
        WHERE ten_sp ILIKE '%dây%' AND hinh_anh IS NULL;
        
        -- Thêm comment
        COMMENT ON COLUMN san_pham.hinh_anh IS 'URL hình ảnh sản phẩm';
        
    -- Nếu không có san_pham, thử SANPHAM (chữ hoa - legacy)
    ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sanpham') THEN
        -- Thêm cột nếu chưa có
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = 'sanpham' AND column_name = 'hinh_anh') THEN
            ALTER TABLE SANPHAM ADD COLUMN hinh_anh TEXT;
            RAISE NOTICE 'Đã thêm cột hinh_anh vào bảng SANPHAM';
        ELSE
            RAISE NOTICE 'Cột hinh_anh đã tồn tại trong bảng SANPHAM';
        END IF;
        
        -- Cập nhật một số sản phẩm mẫu với hình ảnh
        UPDATE SANPHAM SET hinh_anh = 'https://images.unsplash.com/photo-1579364046732-c21c2f36d0c8?w=400' 
        WHERE ten_sp ILIKE '%protein%' AND hinh_anh IS NULL;
        
        UPDATE SANPHAM SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%găng%' AND hinh_anh IS NULL;
        
        UPDATE SANPHAM SET hinh_anh = 'https://images.unsplash.com/photo-1556817411-31ae72fa3ea0?w=400' 
        WHERE ten_sp ILIKE '%bình%' AND hinh_anh IS NULL;
        
        UPDATE SANPHAM SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%áo%' AND hinh_anh IS NULL;
        
        UPDATE SANPHAM SET hinh_anh = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400' 
        WHERE ten_sp ILIKE '%dây%' AND hinh_anh IS NULL;
        
        -- Thêm comment
        COMMENT ON COLUMN SANPHAM.hinh_anh IS 'URL hình ảnh sản phẩm';
        
    -- Nếu không có SANPHAM, thử san_pham (chữ thường)
    ELSIF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'san_pham') THEN
        -- Thêm cột nếu chưa có
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                      WHERE table_name = 'san_pham' AND column_name = 'hinh_anh') THEN
            ALTER TABLE san_pham ADD COLUMN hinh_anh TEXT;
            RAISE NOTICE 'Đã thêm cột hinh_anh vào bảng san_pham';
        ELSE
            RAISE NOTICE 'Cột hinh_anh đã tồn tại trong bảng san_pham';
        END IF;
        
        -- Cập nhật một số sản phẩm mẫu với hình ảnh
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1579364046732-c21c2f36d0c8?w=400' 
        WHERE ten_sp ILIKE '%protein%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%găng%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1556817411-31ae72fa3ea0?w=400' 
        WHERE ten_sp ILIKE '%bình%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400' 
        WHERE ten_sp ILIKE '%áo%' AND hinh_anh IS NULL;
        
        UPDATE san_pham SET hinh_anh = 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400' 
        WHERE ten_sp ILIKE '%dây%' AND hinh_anh IS NULL;
        
        -- Thêm comment
        COMMENT ON COLUMN san_pham.hinh_anh IS 'URL hình ảnh sản phẩm';
        
    ELSE
        RAISE EXCEPTION 'Không tìm thấy bảng sản phẩm (SANPHAM hoặc san_pham)';
    END IF;
END $$;
