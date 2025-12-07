-- Migration: Create diem_danh table for attendance tracking
-- Created: 2024-10-27

-- Drop table if exists
DROP TABLE IF EXISTS diem_danh CASCADE;

-- Create diem_danh table
CREATE TABLE diem_danh (
  ma_diem_danh VARCHAR(20) PRIMARY KEY,
  ma_hv VARCHAR(20) NOT NULL,
  ngay_gio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  trang_thai VARCHAR(10) NOT NULL CHECK (trang_thai IN ('Vào', 'Ra')),
  vi_tri VARCHAR(50) DEFAULT 'Gym chính',
  ma_nv VARCHAR(20), -- Admin who processed (if manual)
  ghi_chu TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_diem_danh_hoc_vien FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE,
  CONSTRAINT fk_diem_danh_nhan_vien FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE SET NULL
);

-- Create indexes for performance
CREATE INDEX idx_diem_danh_ma_hv ON diem_danh(ma_hv);
CREATE INDEX idx_diem_danh_ngay_gio ON diem_danh(ngay_gio DESC);
CREATE INDEX idx_diem_danh_trang_thai ON diem_danh(trang_thai);
CREATE INDEX idx_diem_danh_created_at ON diem_danh(created_at DESC);

-- Create composite index for common queries
CREATE INDEX idx_diem_danh_ma_hv_ngay_gio ON diem_danh(ma_hv, ngay_gio DESC);

-- Create QR sessions table for security tracking
DROP TABLE IF EXISTS qr_sessions CASCADE;

CREATE TABLE qr_sessions (
  session_id VARCHAR(50) PRIMARY KEY,
  ma_hv VARCHAR(20) NOT NULL,
  qr_data TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP,
  CONSTRAINT fk_qr_sessions_hoc_vien FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE
);

-- Create index for QR sessions
CREATE INDEX idx_qr_sessions_ma_hv ON qr_sessions(ma_hv);
CREATE INDEX idx_qr_sessions_expires_at ON qr_sessions(expires_at);
CREATE INDEX idx_qr_sessions_is_used ON qr_sessions(is_used);

-- Create attendance summary view
CREATE OR REPLACE VIEW attendance_summary AS
SELECT 
  dd.ma_hv,
  hv.ten_hv,
  DATE(dd.ngay_gio) as ngay,
  COUNT(*) as so_lan_diem_danh,
  MIN(CASE WHEN dd.trang_thai = 'Vào' THEN dd.ngay_gio END) as gio_vao,
  MAX(CASE WHEN dd.trang_thai = 'Ra' THEN dd.ngay_gio END) as gio_ra,
  CASE 
    WHEN COUNT(CASE WHEN dd.trang_thai = 'Vào' THEN 1 END) > 
         COUNT(CASE WHEN dd.trang_thai = 'Ra' THEN 1 END) 
    THEN 'Đang trong gym'
    ELSE 'Đã ra về'
  END as trang_thai_hien_tai,
  CASE 
    WHEN MAX(CASE WHEN dd.trang_thai = 'Ra' THEN dd.ngay_gio END) IS NOT NULL 
    THEN EXTRACT(EPOCH FROM (
      MAX(CASE WHEN dd.trang_thai = 'Ra' THEN dd.ngay_gio END) - 
      MIN(CASE WHEN dd.trang_thai = 'Vào' THEN dd.ngay_gio END)
    )) / 60 -- Duration in minutes
    ELSE NULL
  END as thoi_gian_tap_phut
FROM diem_danh dd
JOIN hoc_vien hv ON dd.ma_hv = hv.ma_hv
GROUP BY dd.ma_hv, hv.ten_hv, DATE(dd.ngay_gio);

-- Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for auto-update
CREATE TRIGGER update_diem_danh_updated_at 
  BEFORE UPDATE ON diem_danh 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
-- INSERT INTO diem_danh (ma_diem_danh, ma_hv, trang_thai, ghi_chu) 
-- VALUES 
--   ('DD00001', 'HV00001', 'Vào', 'Check-in tự động'),
--   ('DD00002', 'HV00001', 'Ra', 'Check-out tự động');

COMMENT ON TABLE diem_danh IS 'Bảng lưu trữ lịch sử điểm danh của học viên';
COMMENT ON TABLE qr_sessions IS 'Bảng theo dõi phiên QR code để bảo mật';
COMMENT ON VIEW attendance_summary IS 'View tổng hợp thống kê điểm danh theo ngày';
