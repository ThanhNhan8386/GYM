# Requirements Document - Hệ Thống Điểm Danh QR Code

## Tổng quan

### Mục tiêu

Xây dựng hệ thống điểm danh tự động sử dụng công nghệ QR code nhằm:

1. **Tối ưu hóa quy trình điểm danh**: Giảm thời gian check-in/check-out từ 2-3 phút xuống còn 5-10 giây
2. **Nâng cao trải nghiệm học viên**: Cung cấp giao diện thân thiện, dễ sử dụng trên mobile và desktop
3. **Tăng cường quản lý**: Cung cấp dữ liệu thời gian thực về lượng học viên trong phòng tập
4. **Phân tích hành vi**: Thu thập dữ liệu để phân tích giờ cao điểm, tần suất tập luyện của học viên
5. **Đảm bảo an ninh**: Kiểm soát quyền truy cập dựa trên trạng thái gói tập và thời hạn sử dụng
6. **Giảm sai sót**: Loại bỏ điểm danh thủ công, giảm thiểu lỗi nhập liệu và gian lận

### Phạm vi

**Trong phạm vi (In Scope):**

- ✅ Tạo và hiển thị mã QR cho học viên trên web/mobile
- ✅ Quét mã QR bằng camera thiết bị (admin/nhân viên)
- ✅ Ghi nhận check-in/check-out tự động với timestamp
- ✅ Xác thực gói tập đang hoạt động trước khi cho phép vào
- ✅ Hiển thị lịch sử điểm danh cho học viên
- ✅ Quản lý và chỉnh sửa bản ghi điểm danh (admin)
- ✅ Thống kê và báo cáo điểm danh theo ngày/tháng
- ✅ Xuất dữ liệu điểm danh ra CSV/Excel
- ✅ Hiển thị danh sách học viên đang trong phòng tập
- ✅ Cảnh báo gói tập sắp hết hạn khi check-in
- ✅ Tích hợp với hệ thống học viên và gói tập hiện có

**Ngoài phạm vi (Out of Scope):**

- ❌ Điểm danh bằng vân tay hoặc nhận diện khuôn mặt
- ❌ Tích hợp với thiết bị phần cứng chuyên dụng (máy quét QR độc lập)
- ❌ Hệ thống thông báo push notification qua mobile app
- ❌ Tích hợp với hệ thống kiểm soát cửa tự động
- ❌ Theo dõi vị trí học viên trong phòng tập
- ❌ Đặt lịch tập hoặc booking thiết bị
- ❌ Tính năng social (check-in công khai, chia sẻ lên mạng xã hội)
- ❌ Gamification (điểm thưởng, thành tích, bảng xếp hạng)
- ❌ Tích hợp với thiết bị đeo thông minh (smartwatch, fitness tracker)

## Glossary

- **QR_System**: Hệ thống điểm danh QR code
- **Student_User**: Học viên sử dụng hệ thống
- **Admin_User**: Nhân viên/Admin quản lý hệ thống
- **QR_Code**: Mã QR chứa thông tin học viên
- **Check_In**: Điểm danh vào
- **Check_Out**: Điểm danh ra
- **Attendance_Record**: Bản ghi điểm danh
- **Package_Status**: Trạng thái gói tập của học viên

## Requirements

### Requirement 1

**User Story:** As a Student_User, I want to generate a QR code for attendance, so that I can check-in and check-out at the gym.

#### Acceptance Criteria

1. WHEN Student_User accesses attendance page, THE QR_System SHALL display a unique QR code containing student ID
2. THE QR_System SHALL refresh the QR code every 60 seconds for security
3. THE QR_System SHALL display student name and current package status below the QR code
4. WHERE Student_User has active package, THE QR_System SHALL show package expiry date
5. IF Student_User has no active package, THEN THE QR_System SHALL display warning message

### Requirement 2

**User Story:** As an Admin_User, I want to scan student QR codes, so that I can record their check-in and check-out times.

#### Acceptance Criteria

1. WHEN Admin_User opens QR scanner, THE QR_System SHALL activate camera for scanning
2. WHEN valid QR code is scanned, THE QR_System SHALL decode student information
3. THE QR_System SHALL verify student has active package before allowing check-in
4. WHEN student checks in, THE QR_System SHALL record timestamp and status as "Vào"
5. WHEN student checks out, THE QR_System SHALL record timestamp and status as "Ra"
6. THE QR_System SHALL prevent duplicate check-ins without check-out
7. THE QR_System SHALL display success/error message after each scan

### Requirement 3

**User Story:** As an Admin_User, I want to view attendance statistics, so that I can monitor gym usage patterns.

#### Acceptance Criteria

1. THE QR_System SHALL display daily attendance count
2. THE QR_System SHALL show monthly attendance trends
3. THE QR_System SHALL list current students in the gym
4. THE QR_System SHALL filter attendance by date range
5. THE QR_System SHALL export attendance data to CSV format
6. THE QR_System SHALL show peak hours analysis

### Requirement 4

**User Story:** As a Student_User, I want to view my attendance history, so that I can track my gym visits.

#### Acceptance Criteria

1. THE QR_System SHALL display student's check-in/check-out history
2. THE QR_System SHALL show total visits this month
3. THE QR_System SHALL calculate average workout duration
4. THE QR_System SHALL highlight incomplete sessions (check-in without check-out)
5. WHERE student has package limit, THE QR_System SHALL show remaining sessions

### Requirement 5

**User Story:** As an Admin_User, I want to manage attendance records, so that I can correct errors and maintain accurate data.

#### Acceptance Criteria

1. THE QR_System SHALL allow Admin_User to manually add attendance records
2. THE QR_System SHALL allow Admin_User to edit existing attendance records
3. THE QR_System SHALL allow Admin_User to delete incorrect attendance records
4. THE QR_System SHALL log all manual changes with admin ID and timestamp
5. THE QR_System SHALL require confirmation before deleting records

### Requirement 6

**User Story:** As a Student_User, I want to receive notifications about my attendance, so that I stay informed about my gym usage.

#### Acceptance Criteria

1. WHEN Student_User successfully checks in, THE QR_System SHALL display welcome message
2. WHEN Student_User checks out, THE QR_System SHALL show workout duration
3. WHERE Student_User forgets to check out, THE QR_System SHALL send reminder after 4 hours
4. WHEN package is near expiry, THE QR_System SHALL show warning during check-in
5. THE QR_System SHALL notify when package sessions are running low

### Requirement 7

**User Story:** As an Admin_User, I want to validate student eligibility, so that only authorized members can access the gym.

#### Acceptance Criteria

1. THE QR_System SHALL verify student has active package before allowing entry
2. THE QR_System SHALL check package expiry date against current date
3. WHERE package has session limit, THE QR_System SHALL verify remaining sessions
4. THE QR_System SHALL block access for expired or suspended accounts
5. THE QR_System SHALL log all access attempts with results

### Requirement 8

**User Story:** As an Admin_User, I want to generate attendance reports, so that I can analyze gym operations and member behavior.

#### Acceptance Criteria

1. THE QR_System SHALL generate daily attendance summary reports
2. THE QR_System SHALL create monthly member usage reports
3. THE QR_System SHALL produce peak hours analysis reports
4. THE QR_System SHALL generate member retention reports based on attendance
5. THE QR_System SHALL export all reports in PDF and Excel formats