-- Migration: Add missing columns to ekyc_sessions table
-- Run this script in your PostgreSQL database

-- Add retry count columns if not exists
ALTER TABLE ekyc_sessions
ADD COLUMN IF NOT EXISTS retry_ocr_count INTEGER DEFAULT 0;

ALTER TABLE ekyc_sessions
ADD COLUMN IF NOT EXISTS retry_face_count INTEGER DEFAULT 0;

-- Add failure_reason column if not exists
ALTER TABLE ekyc_sessions
ADD COLUMN IF NOT EXISTS failure_reason TEXT;

-- Verify the table structure
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'ekyc_sessions'
ORDER BY ordinal_position;
