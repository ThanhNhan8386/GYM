-- Fix: Drop and recreate the CHECK constraint for side_type to allow 'front_back'
-- This fixes the error: "new row for relation ekyc_ocr_results violates check constraint chk_ekyc_ocr_results_side_type"

-- Drop the existing constraint if it exists
ALTER TABLE ekyc_ocr_results
DROP CONSTRAINT IF EXISTS chk_ekyc_ocr_results_side_type;

-- Recreate with valid values including 'front_back'
ALTER TABLE ekyc_ocr_results
ADD CONSTRAINT chk_ekyc_ocr_results_side_type
CHECK (side_type IN ('front', 'back', 'front_back', 'both'));

-- Also check the current data
SELECT DISTINCT side_type FROM ekyc_ocr_results;
