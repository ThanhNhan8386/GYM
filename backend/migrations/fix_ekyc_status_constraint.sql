-- Fix: Update CHECK constraint for ekyc_sessions status to allow all valid statuses
-- This fixes the error when code tries to set status to 'ocr_completed', 'in_progress', etc.

-- Drop existing constraint
ALTER TABLE ekyc_sessions
DROP CONSTRAINT IF EXISTS chk_ekyc_sessions_status;

-- Recreate with all valid status values
ALTER TABLE ekyc_sessions
ADD CONSTRAINT chk_ekyc_sessions_status
CHECK (status IN (
  'pending', 
  'init',
  'in_progress',
  'completed', 
  'failed',
  'ocr_completed',
  'face_pending',
  'processing'
));

-- Also check if there's a DEFAULT constraint issue
-- If status column has a default that's invalid, update it
ALTER TABLE ekyc_sessions
ALTER COLUMN status SET DEFAULT 'pending';

-- Verify the constraint
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conname = 'chk_ekyc_sessions_status';

-- Check current status values
SELECT DISTINCT status FROM ekyc_sessions;