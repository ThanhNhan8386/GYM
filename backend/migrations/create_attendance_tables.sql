-- Migration: Create Attendance System Tables
-- Description: Tạo bảng điểm danh và các bảng liên quan cho hệ thống QR

-- 1. Bảng điểm danh chính
CREATE TABLE IF NOT EXISTS diem_danh (
  ma_diem_danh VARCHAR(20) PRIMARY KEY,
  ma_hv VARCHAR(20) NOT NULL,
  ngay_gio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  trang_thai VARCHAR(10) NOT NULL CHECK (trang_thai IN ('Vào', 'Ra')),
  vi_tri VARCHAR(50) DEFAULT 'Gym chính',
  ma_nv VARCHAR(20), -- Admin xử lý (nếu manual)
  ghi_chu TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE,
  FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv) ON DELETE SET NULL
);

-- 2. Indexes cho performance
CREATE INDEX idx_diem_danh_ma_hv ON diem_danh(ma_hv);
CREATE INDEX idx_diem_danh_ngay_gio ON diem_danh(ngay_gio DESC);
CREATE INDEX idx_diem_danh_trang_thai ON diem_danh(trang_thai);
CREATE INDEX idx_diem_danh_date ON diem_danh(DATE(ngay_gio));

-- 3. Bảng QR sessions (bảo mật)
CREATE TABLE IF NOT EXISTS qr_sessions (
  session_id VARCHAR(50) PRIMARY KEY,
  ma_hv VARCHAR(20) NOT NULL,
  qr_data TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv) ON DELETE CASCADE
);

CREATE INDEX idx_qr_sessions_ma_hv ON qr_sessions(ma_hv);
CREATE INDEX idx_qr_sessions_expires ON qr_sessions(expires_at);

-- 4. View thống kê điểm danh
CREATE OR REPLACE VIEW attendance_summary AS
SELECT 
  ma_hv,
  DATE(ngay_gio) as ngay,
  COUNT(*) as so_lan_diem_danh,
  MIN(CASE WHEN trang_thai = 'Vào' THEN ngay_gio END) as gio_vao,
  MAX(CASE WHEN trang_thai = 'Ra' THEN ngay_gio END) as gio_ra,
  CASE 
    WHEN COUNT(CASE WHEN trang_thai = 'Vào' THEN 1 END) > 
         COUNT(CASE WHEN trang_thai = 'Ra' THEN 1 END) 
    THEN 'Đang trong gym'
    ELSE 'Đã ra về'
  END as trang_thai_hien_tai,
  EXTRACT(EPOCH FROM (
    MAX(CASE WHEN trang_thai = 'Ra' THEN ngay_gio END) - 
    MIN(CASE WHEN trang_thai = 'Vào' THEN ngay_gio END)
  )) / 60 as thoi_gian_tap_phut
FROM diem_danh
GROUP BY ma_hv, DATE(ngay_gio);

-- 5. Function tự động cập nhật updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_diem_danh_updated_at BEFORE UPDATE ON diem_danh
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 6. Function cleanup QR sessions hết hạn
CREATE OR REPLACE FUNCTION cleanup_expired_qr_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM qr_sessions WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- 7. Thêm comment cho documentation
COMMENT ON TABLE diem_danh IS 'Bảng lưu trữ lịch sử điểm danh của học viên';
COMMENT ON TABLE qr_sessions IS 'Bảng tracking QR code sessions cho bảo mật';
COMMENT ON VIEW attendance_summary IS 'View tổng hợp thống kê điểm danh theo ngày';
