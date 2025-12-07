-- Kiểm tra và tạo database nếu chưa có
-- Chạy script này với user postgres

-- 1. Kết nối đến database postgres (default)
\c postgres

-- 2. Xóa database cũ nếu tồn tại (CẢNH BÁO: Sẽ mất hết dữ liệu!)
-- DROP DATABASE IF EXISTS gym1;

-- 3. Tạo database mới
-- CREATE DATABASE gym1
--     WITH 
--     OWNER = postgres
--     ENCODING = 'UTF8'
--     LC_COLLATE = 'Vietnamese_Vietnam.1258'
--     LC_CTYPE = 'Vietnamese_Vietnam.1258'
--     TABLESPACE = pg_default
--     CONNECTION LIMIT = -1;

-- 4. Kết nối đến database gym1
\c gym1

-- 5. Kiểm tra các bảng hiện có
SELECT 
    schemaname,
    tablename 
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY tablename;

-- 6. Nếu không có bảng nào, import file Gym.sql
-- psql -U postgres -d gym1 -f "d:\NAM4\gym\Gym.sql"
