-- Add verification columns to tai_khoan table
ALTER TABLE tai_khoan 
ADD COLUMN IF NOT EXISTS verification_code VARCHAR(6),
ADD COLUMN IF NOT EXISTS verification_expires TIMESTAMP,
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;

-- Verify columns were added
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'tai_khoan'
  AND column_name IN ('verification_code', 'verification_expires', 'is_verified');
