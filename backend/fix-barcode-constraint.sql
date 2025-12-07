-- Drop the old UNIQUE constraint on ma_barcode
ALTER TABLE hoc_vien DROP CONSTRAINT IF EXISTS hoc_vien_ma_barcode_key;

-- Add a new UNIQUE constraint that allows multiple NULLs
-- PostgreSQL 15+ supports NULLS NOT DISTINCT, but for older versions we use a partial index
CREATE UNIQUE INDEX hoc_vien_ma_barcode_unique_idx 
ON hoc_vien (ma_barcode) 
WHERE ma_barcode IS NOT NULL;

-- Verify
SELECT 
  indexname, 
  indexdef 
FROM pg_indexes 
WHERE tablename = 'hoc_vien' 
  AND indexname LIKE '%barcode%';
