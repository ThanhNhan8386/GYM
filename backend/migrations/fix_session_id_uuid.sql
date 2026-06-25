-- Fix: Add session_id column to ekyc_ocr_fields table with correct UUID type
-- First check the actual type of ekyc_sessions.id

-- Check the data type of ekyc_sessions.id
SELECT column_name, data_type, udt_name
FROM information_schema.columns
WHERE table_name = 'ekyc_sessions' AND column_name = 'id';

-- Drop existing column if it was added incorrectly
ALTER TABLE ekyc_ocr_fields
DROP COLUMN IF EXISTS session_id;

-- Add session_id column as UUID (matching ekyc_sessions.id type)
ALTER TABLE ekyc_ocr_fields
ADD COLUMN session_id UUID REFERENCES ekyc_sessions(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_ekyc_ocr_fields_session_id ON ekyc_ocr_fields(session_id);

-- Verify
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'ekyc_ocr_fields'
ORDER BY ordinal_position;