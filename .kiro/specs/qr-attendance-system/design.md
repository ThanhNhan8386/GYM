# Design Document - Hệ Thống Điểm Danh QR Code

## Overview

Hệ thống điểm danh QR code tích hợp vào ứng dụng Gym hiện có, cho phép học viên tạo mã QR cá nhân và admin quét mã để ghi nhận điểm danh. Hệ thống sử dụng camera để quét QR, lưu trữ dữ liệu điểm danh và cung cấp báo cáo thống kê.

## Architecture

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Student App   │    │   Admin Panel   │    │   QR Scanner    │
│                 │    │                 │    │                 │
│ - Generate QR   │    │ - Scan QR       │    │ - Camera API    │
│ - View History  │    │ - Manage Records│    │ - QR Decoder    │
│ - Notifications │    │ - Statistics    │    │ - Validation    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Backend API   │
                    │                 │
                    │ - QR Generation │
                    │ - Attendance    │
                    │ - Validation    │
                    │ - Reports       │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │    Database     │
                    │                 │
                    │ - diem_danh     │
                    │ - hoc_vien      │
                    │ - dang_ky_goi   │
                    └─────────────────┘
```

### Technology Stack
- **Frontend**: React.js với camera API và QR code libraries
- **QR Generation**: qrcode.js library
- **QR Scanning**: html5-qrcode library  
- **Backend**: Node.js/Express với QR validation
- **Database**: PostgreSQL với bảng điểm danh mới
- **Real-time**: WebSocket cho cập nhật live

## Components and Interfaces

### 1. QR Code Generator Component
```javascript
// QRCodeGenerator.jsx
interface QRCodeGeneratorProps {
  studentId: string;
  refreshInterval: number; // 60 seconds
}

interface QRData {
  studentId: string;
  timestamp: number;
  signature: string; // Security hash
}
```

### 2. QR Scanner Component  
```javascript
// QRScanner.jsx
interface QRScannerProps {
  onScanSuccess: (data: QRData) => void;
  onScanError: (error: string) => void;
}

interface ScanResult {
  studentId: string;
  studentName: string;
  packageStatus: string;
  action: 'check-in' | 'check-out';
}
```

### 3. Attendance Management Component
```javascript
// AttendanceManager.jsx
interface AttendanceRecord {
  id: string;
  studentId: string;
  timestamp: Date;
  action: 'Vào' | 'Ra';
  location?: string;
  adminId?: string;
}
```

### 4. Statistics Dashboard Component
```javascript
// AttendanceStats.jsx
interface AttendanceStats {
  dailyCount: number;
  monthlyTrend: number[];
  currentInGym: AttendanceRecord[];
  peakHours: { hour: number; count: number }[];
}
```

## Data Models

### 1. Enhanced Attendance Table
```sql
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
  FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv),
  FOREIGN KEY (ma_nv) REFERENCES nhan_vien(ma_nv)
);

-- Index for performance
CREATE INDEX idx_diem_danh_ma_hv ON diem_danh(ma_hv);
CREATE INDEX idx_diem_danh_ngay_gio ON diem_danh(ngay_gio);
CREATE INDEX idx_diem_danh_trang_thai ON diem_danh(trang_thai);
```

### 2. QR Session Tracking
```sql
CREATE TABLE qr_sessions (
  session_id VARCHAR(50) PRIMARY KEY,
  ma_hv VARCHAR(20) NOT NULL,
  qr_data TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (ma_hv) REFERENCES hoc_vien(ma_hv)
);
```

### 3. Attendance Summary View
```sql
CREATE VIEW attendance_summary AS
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
  END as trang_thai_hien_tai
FROM diem_danh
GROUP BY ma_hv, DATE(ngay_gio);
```

## Error Handling

### 1. QR Code Validation Errors
```javascript
const QRValidationErrors = {
  EXPIRED_QR: 'Mã QR đã hết hạn',
  INVALID_FORMAT: 'Định dạng QR không hợp lệ', 
  STUDENT_NOT_FOUND: 'Không tìm thấy học viên',
  PACKAGE_EXPIRED: 'Gói tập đã hết hạn',
  ALREADY_CHECKED_IN: 'Học viên đã check-in',
  NOT_CHECKED_IN: 'Học viên chưa check-in',
  CAMERA_ERROR: 'Không thể truy cập camera'
};
```

### 2. Attendance Validation
```javascript
const AttendanceValidation = {
  validateCheckIn: (studentId) => {
    // Check active package
    // Check not already in gym
    // Check session limits
  },
  
  validateCheckOut: (studentId) => {
    // Check is currently in gym
    // Calculate session duration
  }
};
```

## Testing Strategy

### 1. Unit Tests
- QR code generation and validation
- Attendance record creation
- Package validation logic
- Statistics calculation

### 2. Integration Tests  
- QR scanner with camera
- Database operations
- API endpoints
- Real-time updates

### 3. User Acceptance Tests
- Student QR generation flow
- Admin scanning workflow
- Attendance reporting
- Error handling scenarios

### 4. Performance Tests
- QR generation speed
- Scanner response time
- Database query performance
- Concurrent user handling

## Security Considerations

### 1. QR Code Security
```javascript
const QRSecurity = {
  generateSecureQR: (studentId) => {
    const timestamp = Date.now();
    const signature = crypto
      .createHmac('sha256', process.env.QR_SECRET)
      .update(`${studentId}:${timestamp}`)
      .digest('hex');
    
    return {
      studentId,
      timestamp,
      signature,
      expiresAt: timestamp + (60 * 1000) // 60 seconds
    };
  },
  
  validateQR: (qrData) => {
    // Verify signature
    // Check expiration
    // Prevent replay attacks
  }
};
```

### 2. Access Control
- Students can only generate their own QR codes
- Admins can scan any QR code
- Attendance records are immutable (audit trail)
- API rate limiting for QR generation

### 3. Data Privacy
- QR codes expire after 60 seconds
- No sensitive data in QR payload
- Encrypted communication
- Audit logging for all actions

## API Design

### 1. QR Code Endpoints
```javascript
// Generate QR code for student
POST /api/attendance/qr/generate
Body: { ma_hv: string }
Response: { qrData: string, expiresAt: timestamp }

// Validate and process QR scan
POST /api/attendance/qr/scan
Body: { qrData: string, action: 'check-in' | 'check-out' }
Response: { success: boolean, message: string, record: AttendanceRecord }
```

### 2. Attendance Endpoints
```javascript
// Get student attendance history
GET /api/attendance/student/:ma_hv
Query: { startDate?, endDate?, limit? }
Response: { records: AttendanceRecord[], stats: StudentStats }

// Get gym attendance statistics
GET /api/attendance/stats
Query: { date?, period: 'day' | 'week' | 'month' }
Response: { dailyCount, monthlyTrend, currentInGym, peakHours }

// Manual attendance management
POST /api/attendance/manual
Body: { ma_hv, action, timestamp?, note? }
Response: { success: boolean, record: AttendanceRecord }

PUT /api/attendance/:id
Body: { timestamp?, note? }
Response: { success: boolean, record: AttendanceRecord }

DELETE /api/attendance/:id
Response: { success: boolean, message: string }
```

### 3. Real-time Updates
```javascript
// WebSocket events
'attendance:checkin' - Student checked in
'attendance:checkout' - Student checked out  
'attendance:stats' - Updated statistics
'attendance:error' - Validation error
```

## User Interface Design

### 1. Student QR Page
```
┌─────────────────────────────────────┐
│ 🏋️ Điểm Danh Gym                    │
├─────────────────────────────────────┤
│                                     │
│        ████████████████             │
│        ██ QR CODE HERE ██           │
│        ████████████████             │
│                                     │
│ 👤 Nguyễn Văn A                     │
│ 📦 Gói VIP - Còn 15 ngày            │
│ 🔄 Mã sẽ làm mới sau 45s            │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │        Xem Lịch Sử Tập          │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### 2. Admin Scanner Page
```
┌─────────────────────────────────────┐
│ 📱 Quét Mã Điểm Danh                │
├─────────────────────────────────────┤
│                                     │
│    ┌─────────────────────────┐     │
│    │                         │     │
│    │    CAMERA PREVIEW       │     │
│    │                         │     │
│    └─────────────────────────┘     │
│                                     │
│ 🎯 Hướng camera vào mã QR           │
│                                     │
│ ✅ Nguyễn Văn A - Check-in thành công│
│ ⏰ 14:30 - 25/10/2024              │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │      Xem Thống Kê Hôm Nay      │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### 3. Attendance Statistics Dashboard
```
┌─────────────────────────────────────┐
│ 📊 Thống Kê Điểm Danh               │
├─────────────────────────────────────┤
│ Hôm nay: 45 lượt vào | 38 lượt ra   │
│ Đang trong gym: 7 người             │
│                                     │
│ 📈 Biểu đồ theo giờ:               │
│ ████████████████████████████████    │
│ 6h  8h  10h 12h 14h 16h 18h 20h    │
│                                     │
│ 👥 Đang tập:                       │
│ • Nguyễn Văn A (14:30)             │
│ • Trần Thị B (15:15)               │
│ • Lê Văn C (16:00)                 │
│                                     │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐│
│ │ Xuất CSV│ │ Báo cáo │ │ Cài đặt ││
│ └─────────┘ └─────────┘ └─────────┘│
└─────────────────────────────────────┘
```

## Implementation Phases

### Phase 1: Core QR System (Week 1-2)
- QR code generation for students
- Basic QR scanner for admin
- Simple check-in/check-out recording
- Database schema setup

### Phase 2: Validation & Security (Week 3)
- Package validation logic
- QR security implementation
- Duplicate check-in prevention
- Error handling

### Phase 3: Statistics & Reporting (Week 4)
- Attendance statistics dashboard
- Student history view
- Basic reporting features
- Export functionality

### Phase 4: Advanced Features (Week 5-6)
- Real-time updates
- Manual attendance management
- Advanced analytics
- Mobile optimization

### Phase 5: Testing & Polish (Week 7)
- Comprehensive testing
- Performance optimization
- UI/UX improvements
- Documentation