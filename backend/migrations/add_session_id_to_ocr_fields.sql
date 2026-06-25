-- Fix: Add session_id column to ekyc_ocr_fields table
-- This fixes the error: "column 'session_id' of relation 'ekyc_ocr_fields' does not exist"

-- Add session_id column if not exists
ALTER TABLE ekyc_ocr_fields
ADD COLUMN IF NOT EXISTS session_id INTEGER REFERENCES ekyc_sessions(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_fields_session_id ON ekyc_ocr_fields(session_id);

-- Verify
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'ekyc_ocr_fields'
ORDER BY ordinal_position;