-- Kiểm tra cột ma_barcode đã được thêm
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'hoc_vien' AND column_name = 'ma_barcode';

-- Xem một vài học viên có mã barcode
SELECT ma_hv, ten_hv, sdt, ma_barcode 
FROM hoc_vien 
LIMIT 5;

-- Kiểm tra cột ghi_chu trong diem_danh
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'diem_danh' AND column_name = 'ghi_chu';
