-- Kiểm tra tất cả các bảng trong database
SELECT 
    schemaname,
    tablename 
FROM pg_tables 
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY schemaname, tablename;

-- Kiểm tra cấu trúc bảng hocvien
SELECT 
    column_name, 
    data_type, 
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'hocvien'
ORDER BY ordinal_position;
