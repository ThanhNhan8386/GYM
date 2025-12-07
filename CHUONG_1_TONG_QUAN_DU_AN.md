# CHƯƠNG 1: TỔNG QUAN VỀ DỰ ÁN

## 1.1. Giới thiệu tổng quan về dự án

### 1.1.1. Bối cảnh dự án

Trong bối cảnh ngành công nghiệp thể hình và chăm sóc sức khỏe đang phát triển mạnh mẽ tại Việt Nam, việc quản lý phòng tập gym truyền thống bằng sổ sách và thủ công đang bộc lộ nhiều hạn chế:

- **Quản lý học viên không hiệu quả**: Thông tin học viên phân tán, khó tra cứu và cập nhật
- **Điểm danh thủ công tốn thời gian**: Mỗi lần check-in mất 2-3 phút, gây ùn tắc giờ cao điểm
- **Khó kiểm soát gói tập**: Không theo dõi được thời hạn, số buổi còn lại của học viên
- **Thống kê doanh thu thủ công**: Mất nhiều thời gian để tổng hợp báo cáo cuối tháng
- **Quản lý sản phẩm kém**: Không kiểm soát được tồn kho, dễ thiếu hàng hoặc tồn đọng
- **Trải nghiệm khách hàng chưa tốt**: Quy trình đăng ký, thanh toán phức tạp

Nhận thấy những vấn đề trên, dự án **"Hệ thống Quản lý Phòng tập Gym"** được khởi động với mục tiêu số hóa toàn bộ quy trình vận hành, nâng cao hiệu quả quản lý và cải thiện trải nghiệm người dùng.

### 1.1.2. Mục tiêu dự án

**Mục tiêu chính:**

1. **Số hóa quy trình quản lý**: Chuyển đổi từ quản lý thủ công sang hệ thống tự động, giảm thiểu sai sót và tiết kiệm thời gian
2. **Tối ưu trải nghiệm người dùng**: Cung cấp giao diện thân thiện, dễ sử dụng cho cả admin và học viên
3. **Nâng cao hiệu quả điểm danh**: Giảm thời gian check-in từ 2-3 phút xuống còn 5-10 giây bằng công nghệ QR code
4. **Quản lý tài chính chính xác**: Tự động hóa việc tạo hóa đơn, theo dõi doanh thu và chi phí
5. **Hỗ trợ ra quyết định**: Cung cấp báo cáo thống kê trực quan giúp quản lý đưa ra quyết định kinh doanh

**Mục tiêu cụ thể:**

- Quản lý thông tin 1000+ học viên với khả năng tìm kiếm, lọc nhanh chóng
- Xử lý 200+ lượt điểm danh mỗi ngày với thời gian phản hồi < 2 giây
- Tự động hóa 100% quy trình đăng ký gói tập và tạo hóa đơn
- Cảnh báo tự động gói tập sắp hết hạn (trước 7 ngày)
- Xuất báo cáo doanh thu, thống kê học viên theo ngày/tháng/năm
- Đảm bảo uptime hệ thống ≥ 99.5%

### 1.1.3. Phạm vi dự án

**Trong phạm vi (In Scope):**

**Module quản lý cơ bản:**
- ✅ Quản lý học viên (CRUD, tìm kiếm, phân loại)
- ✅ Quản lý nhân viên (CRUD, phân quyền)
- ✅ Quản lý gói tập (CRUD, thiết lập giá, thời hạn)
- ✅ Quản lý sản phẩm (CRUD, quản lý tồn kho)

**Module nghiệp vụ:**
- ✅ Đăng ký gói tập (tự động tính ngày kết thúc, tạo hóa đơn)
- ✅ Gia hạn, nâng cấp, hủy gói tập
- ✅ Điểm danh bằng barcode và QR code
- ✅ Bán hàng và quản lý hóa đơn
- ✅ Thống kê và báo cáo (doanh thu, học viên, điểm danh)

**Module bảo mật:**
- ✅ Đăng nhập với JWT Authentication
- ✅ Phân quyền theo vai trò (Admin, Staff, Member)
- ✅ Mã hóa mật khẩu (bcrypt)
- ✅ Xác thực email khi đăng ký

**Ngoài phạm vi (Out of Scope):**
- ❌ Mobile app native (iOS/Android)
- ❌ Tích hợp thiết bị phần cứng (cửa tự động, vân tay)
- ❌ Tích hợp payment gateway (VNPay, Momo)
- ❌ Hệ thống đặt lịch tập với huấn luyện viên
- ❌ Social features (check-in công khai, bảng xếp hạng)
- ❌ Tích hợp thiết bị đeo thông minh

### 1.1.4. Công nghệ sử dụng

**Backend:**
- **Node.js v18+**: Runtime environment
- **Express.js**: Web framework
- **PostgreSQL v12+**: Relational database
- **JWT**: Token-based authentication
- **Bcrypt**: Password hashing
- **Nodemailer**: Email service

**Frontend:**
- **React v18+**: UI library
- **Vite**: Build tool và dev server
- **React Router v6**: Client-side routing
- **Axios**: HTTP client
- **Lucide React**: Icon library
- **Recharts**: Data visualization
- **html5-qrcode**: QR code scanner
- **qrcode.js**: QR code generator

**Database:**
- **PostgreSQL**: Main database
- **pg**: Node.js PostgreSQL client
- **Database triggers**: Auto-update timestamps
- **Indexes**: Query optimization

**DevOps & Tools:**
- **Git**: Version control
- **npm**: Package manager
- **Postman**: API testing
- **pgAdmin**: Database management

## 1.2. Kế hoạch chi tiết của dự án

### 1.2.1. Timeline tổng thể

**Tổng thời gian**: 16 tuần (4 tháng)

**Phase 1: Phân tích và Thiết kế (Tuần 1-3)**
- Tuần 1: Thu thập yêu cầu, phỏng vấn khách hàng
- Tuần 2: Phân tích nghiệp vụ, thiết kế database
- Tuần 3: Thiết kế giao diện, kiến trúc hệ thống

**Phase 2: Phát triển Core Features (Tuần 4-8)**
- Tuần 4: Setup project, cấu hình database
- Tuần 5: Xây dựng authentication và authorization
- Tuần 6: Module quản lý học viên và nhân viên
- Tuần 7: Module quản lý gói tập và đăng ký
- Tuần 8: Module quản lý sản phẩm và hóa đơn

**Phase 3: Phát triển Advanced Features (Tuần 9-12)**
- Tuần 9: Hệ thống điểm danh barcode
- Tuần 10: Hệ thống điểm danh QR code
- Tuần 11: Module thống kê và báo cáo
- Tuần 12: Hệ thống email và thông báo

**Phase 4: Testing và Deployment (Tuần 13-16)**
- Tuần 13: Unit testing và integration testing
- Tuần 14: User acceptance testing (UAT)
- Tuần 15: Bug fixing và optimization
- Tuần 16: Deployment và training

### 1.2.2. Phân công nhân sự

**Team Structure:**

1. **Project Manager (1 người)**
   - Quản lý tiến độ dự án
   - Điều phối giữa các team members
   - Báo cáo tiến độ cho stakeholders

2. **Full-stack Developers (2-3 người)**
   - Phát triển backend API
   - Xây dựng frontend UI
   - Tích hợp các modules

3. **Database Administrator (1 người - part-time)**
   - Thiết kế database schema
   - Tối ưu queries
   - Backup và recovery

4. **QA/Tester (1 người - part-time)**
   - Viết test cases
   - Thực hiện testing
   - Báo cáo bugs

5. **UI/UX Designer (1 người - part-time)**
   - Thiết kế giao diện
   - Tạo mockups
   - User experience research

### 1.2.3. Ngân sách dự kiến

**Chi phí phát triển:**
- Nhân sự (4 tháng): 80,000,000 VNĐ
- Infrastructure (server, domain): 5,000,000 VNĐ
- Tools và licenses: 3,000,000 VNĐ
- Contingency (10%): 8,800,000 VNĐ
- **Tổng**: 96,800,000 VNĐ

**Chi phí vận hành (tháng):**
- Server hosting: 500,000 VNĐ
- Database backup: 200,000 VNĐ
- Email service: 100,000 VNĐ
- Maintenance: 2,000,000 VNĐ
- **Tổng**: 2,800,000 VNĐ/tháng

### 1.2.4. Rủi ro và giải pháp

**Rủi ro kỹ thuật:**

1. **Performance issues khi scale**
   - Giải pháp: Implement caching, optimize queries, add indexes
   - Dự phòng: Sẵn sàng nâng cấp server

2. **Data loss**
   - Giải pháp: Automated daily backup
   - Dự phòng: Multiple backup locations

3. **Security vulnerabilities**
   - Giải pháp: Regular security audits, input validation
   - Dự phòng: Incident response plan

**Rủi ro dự án:**

1. **Scope creep**
   - Giải pháp: Strict change control process
   - Dự phòng: Prioritize features, defer non-critical

2. **Timeline delay**
   - Giải pháp: Agile methodology, weekly sprints
   - Dự phòng: Buffer time in schedule

3. **Resource unavailability**
   - Giải pháp: Cross-training team members
   - Dự phòng: Backup resources identified

## 1.3. Lấy yêu cầu khách hàng

### 1.3.1. Phương pháp thu thập yêu cầu

**1. Phỏng vấn trực tiếp:**
- Phỏng vấn chủ phòng gym (2 buổi, mỗi buổi 2 giờ)
- Phỏng vấn nhân viên lễ tân (1 buổi, 1.5 giờ)
- Phỏng vấn huấn luyện viên (1 buổi, 1 giờ)
- Phỏng vấn học viên (5 người, mỗi người 30 phút)

**2. Quan sát thực tế:**
- Quan sát quy trình check-in/check-out (3 ngày)
- Quan sát quy trình đăng ký gói tập (2 ngày)
- Quan sát quy trình bán hàng (1 ngày)
- Ghi nhận pain points và bottlenecks

**3. Phân tích tài liệu:**
- Sổ đăng ký học viên
- Biểu mẫu đăng ký gói tập
- Hóa đơn bán hàng
- Báo cáo doanh thu tháng

**4. Khảo sát:**
- Khảo sát online gửi 100 học viên
- Thu về 65 phản hồi
- Phân tích mong muốn và kỳ vọng

### 1.3.2. Các bên liên quan (Stakeholders)

**1. Chủ phòng gym (Primary Stakeholder)**
- Vai trò: Người ra quyết định cuối cùng
- Mong muốn: Tăng doanh thu, giảm chi phí vận hành
- Ưu tiên: Báo cáo thống kê, quản lý tài chính

**2. Nhân viên lễ tân (End Users)**
- Vai trò: Người sử dụng hệ thống hàng ngày
- Mong muốn: Giao diện đơn giản, thao tác nhanh
- Ưu tiên: Điểm danh, đăng ký gói, bán hàng

**3. Huấn luyện viên (Secondary Users)**
- Vai trò: Theo dõi học viên của mình
- Mong muốn: Xem lịch sử tập luyện học viên
- Ưu tiên: Thông tin học viên, lịch sử điểm danh

**4. Học viên (End Users)**
- Vai trò: Người sử dụng dịch vụ
- Mong muốn: Đăng ký dễ dàng, theo dõi gói tập
- Ưu tiên: Xem thông tin cá nhân, lịch sử tập

**5. Kế toán (Secondary Users)**
- Vai trò: Quản lý tài chính
- Mong muốn: Báo cáo chính xác, xuất dữ liệu
- Ưu tiên: Hóa đơn, doanh thu, công nợ

### 1.3.3. Kết quả phỏng vấn

**Phỏng vấn chủ phòng gym:**

*Câu hỏi 1: Vấn đề lớn nhất trong quản lý hiện tại là gì?*
> "Tôi không thể biết chính xác doanh thu hàng ngày. Phải đợi cuối tháng mới tổng hợp được. Và việc theo dõi học viên nào sắp hết hạn để nhắc gia hạn cũng rất khó."

*Câu hỏi 2: Mong muốn gì ở hệ thống mới?*
> "Tôi muốn mở điện thoại là thấy ngay doanh thu hôm nay, số học viên đang tập, ai sắp hết hạn. Và quan trọng là phải dễ dùng, nhân viên không cần training lâu."

*Câu hỏi 3: Ngân sách dự kiến?*
> "Khoảng 100 triệu cho phát triển, và 3-5 triệu/tháng cho vận hành. Nếu hiệu quả thì có thể tăng thêm."

**Phỏng vấn nhân viên lễ tân:**

*Câu hỏi 1: Công việc nào tốn thời gian nhất?*
> "Điểm danh! Giờ cao điểm 6-7h tối, có khi 20-30 người cùng lúc. Phải tra sổ, ghi tên, check gói còn hạn không. Mất 2-3 phút/người."

*Câu hỏi 2: Khó khăn khi đăng ký gói tập?*
> "Phải tính tay ngày kết thúc, viết hóa đơn tay, rồi ghi vào sổ. Dễ nhầm lẫn lắm. Có lần tính nhầm ngày, khách hàng phàn nàn."

*Câu hỏi 3: Mong muốn ở hệ thống mới?*
> "Quét mã là xong, không phải gõ gì cả. Và tự động tính toán hết, mình chỉ cần bấm nút."

**Phỏng vấn học viên:**

*Câu hỏi 1: Trải nghiệm khi đăng ký gói tập?*
> "Hơi lâu, phải điền nhiều giấy tờ. Và không biết gói mình còn bao nhiêu ngày, phải hỏi lễ tân."

*Câu hỏi 2: Mong muốn cải thiện?*
> "Muốn có app hoặc web để xem thông tin gói tập, lịch sử tập. Và check-in nhanh hơn, đỡ xếp hàng."

### 1.3.4. Kết quả khảo sát

**Khảo sát 65 học viên:**

**Câu 1: Bạn có hài lòng với quy trình check-in hiện tại?**
- Rất hài lòng: 5% (3 người)
- Hài lòng: 20% (13 người)
- Bình thường: 35% (23 người)
- Không hài lòng: 30% (19 người)
- Rất không hài lòng: 10% (7 người)

**Câu 2: Tính năng nào bạn mong muốn nhất?**
- Xem thông tin gói tập online: 85% (55 người)
- Check-in bằng QR code: 75% (49 người)
- Đăng ký gói online: 60% (39 người)
- Xem lịch sử tập: 55% (36 người)
- Đặt lịch với PT: 40% (26 người)

**Câu 3: Bạn có sẵn sàng sử dụng app/web để quản lý?**
- Có, chắc chắn: 70% (46 người)
- Có, nếu dễ dùng: 25% (16 người)
- Không: 5% (3 người)

## 1.4. Tổng hợp yêu cầu của khách hàng

### 1.4.1. Yêu cầu chức năng (Functional Requirements)

**FR1: Quản lý học viên**
- FR1.1: Thêm, sửa, xóa thông tin học viên
- FR1.2: Tìm kiếm học viên theo tên, SĐT, email
- FR1.3: Phân loại học viên (VIP, thường, mới)
- FR1.4: Xem lịch sử gói tập của học viên
- FR1.5: Xuất danh sách học viên ra Excel

**FR2: Quản lý gói tập**
- FR2.1: Tạo, sửa, xóa gói tập
- FR2.2: Thiết lập giá, thời hạn, số buổi
- FR2.3: Tạo gói khuyến mãi, ưu đãi
- FR2.4: Hiển thị gói đang bán/ngừng bán

**FR3: Đăng ký và quản lý gói**
- FR3.1: Đăng ký gói tập cho học viên
- FR3.2: Tự động tính ngày kết thúc
- FR3.3: Tự động tạo hóa đơn
- FR3.4: Gia hạn gói tập
- FR3.5: Nâng cấp gói tập
- FR3.6: Hủy gói tập
- FR3.7: Cảnh báo gói sắp hết hạn (7 ngày)

**FR4: Điểm danh**
- FR4.1: Điểm danh bằng barcode
- FR4.2: Điểm danh bằng QR code
- FR4.3: Kiểm tra gói tập còn hạn
- FR4.4: Ghi nhận thời gian vào/ra
- FR4.5: Xem danh sách đang tập
- FR4.6: Xem lịch sử điểm danh

**FR5: Quản lý sản phẩm và bán hàng**
- FR5.1: Quản lý danh mục sản phẩm
- FR5.2: Quản lý tồn kho
- FR5.3: Cảnh báo sắp hết hàng
- FR5.4: Tạo hóa đơn bán hàng
- FR5.5: Tự động trừ tồn kho

**FR6: Thống kê và báo cáo**
- FR6.1: Dashboard tổng quan
- FR6.2: Thống kê doanh thu theo ngày/tháng
- FR6.3: Thống kê học viên mới
- FR6.4: Thống kê điểm danh
- FR6.5: Top sản phẩm bán chạy
- FR6.6: Xuất báo cáo Excel/PDF

**FR7: Xác thực và phân quyền**
- FR7.1: Đăng nhập với username/password
- FR7.2: Phân quyền theo vai trò
- FR7.3: Đăng xuất
- FR7.4: Đổi mật khẩu
- FR7.5: Quên mật khẩu

**FR8: Thông báo**
- FR8.1: Email xác nhận đăng ký
- FR8.2: Email thông báo gói sắp hết hạn
- FR8.3: Email hóa đơn
- FR8.4: Thông báo trong hệ thống

### 1.4.2. Yêu cầu phi chức năng (Non-Functional Requirements)

**NFR1: Performance (Hiệu năng)**
- NFR1.1: Thời gian phản hồi API < 200ms
- NFR1.2: Thời gian load trang < 2 giây
- NFR1.3: Hỗ trợ 100+ concurrent users
- NFR1.4: Database query time < 50ms

**NFR2: Usability (Khả năng sử dụng)**
- NFR2.1: Giao diện trực quan, dễ hiểu
- NFR2.2: Không cần training > 1 giờ
- NFR2.3: Responsive trên mobile/tablet
- NFR2.4: Hỗ trợ tiếng Việt

**NFR3: Reliability (Độ tin cậy)**
- NFR3.1: Uptime ≥ 99.5%
- NFR3.2: Backup tự động hàng ngày
- NFR3.3: Recovery time < 4 giờ
- NFR3.4: Data loss < 6 giờ

**NFR4: Security (Bảo mật)**
- NFR4.1: Mã hóa mật khẩu (bcrypt)
- NFR4.2: JWT token authentication
- NFR4.3: HTTPS only
- NFR4.4: Input validation
- NFR4.5: SQL injection prevention
- NFR4.6: XSS protection

**NFR5: Maintainability (Khả năng bảo trì)**
- NFR5.1: Code có comments đầy đủ
- NFR5.2: Cấu trúc rõ ràng, dễ hiểu
- NFR5.3: Logging đầy đủ
- NFR5.4: Error handling tốt

**NFR6: Scalability (Khả năng mở rộng)**
- NFR6.1: Hỗ trợ thêm modules mới
- NFR6.2: Database có thể scale
- NFR6.3: API versioning
- NFR6.4: Microservices ready

### 1.4.3. User Stories

**Epic 1: Quản lý học viên**

**US1.1**: Là admin, tôi muốn thêm học viên mới để quản lý thông tin
- Acceptance Criteria:
  - Form nhập đầy đủ: tên, email, SĐT, ngày sinh, địa chỉ
  - Validation: email hợp lệ, SĐT 10 số
  - Tự động generate mã học viên (HV00001)
  - Thông báo thành công/thất bại

**US1.2**: Là admin, tôi muốn tìm kiếm học viên nhanh chóng
- Acceptance Criteria:
  - Tìm theo tên, SĐT, email
  - Kết quả hiển thị real-time
  - Highlight từ khóa tìm kiếm
  - Phân trang nếu > 20 kết quả

**Epic 2: Điểm danh**

**US2.1**: Là học viên, tôi muốn check-in nhanh bằng QR code
- Acceptance Criteria:
  - Hiển thị QR code cá nhân
  - QR code tự động refresh mỗi 60s
  - Hiển thị trạng thái gói tập
  - Thông báo check-in thành công

**US2.2**: Là admin, tôi muốn quét QR để điểm danh
- Acceptance Criteria:
  - Mở camera để quét
  - Tự động nhận diện QR code
  - Kiểm tra gói tập còn hạn
  - Ghi nhận thời gian vào/ra
  - Thông báo kết quả

**Epic 3: Thống kê**

**US3.1**: Là chủ gym, tôi muốn xem dashboard tổng quan
- Acceptance Criteria:
  - Hiển thị doanh thu hôm nay
  - Số học viên đang tập
  - Số gói sắp hết hạn
  - Biểu đồ doanh thu 7 ngày
  - Cập nhật real-time

### 1.4.4. Use Cases

**UC1: Đăng ký gói tập**

**Actor**: Nhân viên lễ tân

**Preconditions**:
- Nhân viên đã đăng nhập
- Học viên đã có trong hệ thống

**Main Flow**:
1. Nhân viên chọn "Đăng ký gói"
2. Hệ thống hiển thị form đăng ký
3. Nhân viên chọn học viên
4. Nhân viên chọn gói tập
5. Nhân viên chọn ngày bắt đầu
6. Hệ thống tự động tính ngày kết thúc
7. Hệ thống hiển thị tổng tiền
8. Nhân viên xác nhận
9. Hệ thống tạo đăng ký và hóa đơn
10. Hệ thống gửi email xác nhận
11. Hệ thống thông báo thành công

**Alternative Flow**:
- 3a. Học viên chưa có trong hệ thống
  - 3a1. Nhân viên thêm học viên mới
  - 3a2. Quay lại bước 3
- 8a. Nhân viên hủy
  - 8a1. Hệ thống không lưu
  - 8a2. Quay về trang danh sách

**Postconditions**:
- Đăng ký được lưu vào database
- Hóa đơn được tạo
- Email được gửi

**UC2: Điểm danh bằng QR code**

**Actor**: Học viên, Admin

**Preconditions**:
- Học viên có gói tập còn hạn
- Admin đã đăng nhập

**Main Flow**:
1. Học viên mở trang QR code
2. Hệ thống generate QR code
3. Học viên đưa QR code cho admin
4. Admin mở scanner
5. Admin quét QR code
6. Hệ thống validate QR code
7. Hệ thống kiểm tra gói tập
8. Hệ thống ghi nhận điểm danh
9. Hệ thống thông báo thành công

**Alternative Flow**:
- 6a. QR code hết hạn
  - 6a1. Hệ thống thông báo lỗi
  - 6a2. Học viên refresh QR code
- 7a. Gói tập hết hạn
  - 7a1. Hệ thống thông báo gói hết hạn
  - 7a2. Không cho phép vào

**Postconditions**:
- Điểm danh được ghi nhận
- Thời gian vào/ra được lưu

### 1.4.5. Ưu tiên yêu cầu

**Must Have (Bắt buộc - P0):**
- Quản lý học viên (CRUD)
- Quản lý gói tập
- Đăng ký gói tập
- Điểm danh barcode
- Hóa đơn
- Đăng nhập/Phân quyền
- Dashboard cơ bản

**Should Have (Nên có - P1):**
- Điểm danh QR code
- Thống kê nâng cao
- Email notifications
- Quản lý sản phẩm
- Xuất báo cáo Excel

**Could Have (Có thể có - P2):**
- Đăng ký online cho học viên
- Mobile responsive
- Real-time updates
- Advanced analytics
- Backup automation

**Won't Have (Không có trong phiên bản này - P3):**
- Mobile app native
- Payment gateway
- Social features
- Booking system
- Gamification

---

**Tổng kết Chương 1:**

Chương 1 đã trình bày tổng quan về dự án Hệ thống Quản lý Phòng tập Gym, bao gồm:
- Bối cảnh và mục tiêu dự án
- Phạm vi và công nghệ sử dụng
- Kế hoạch chi tiết với timeline 16 tuần
- Phương pháp thu thập yêu cầu từ khách hàng
- Tổng hợp yêu cầu chức năng và phi chức năng
- User stories và use cases chi tiết
- Ưu tiên các tính năng theo mức độ quan trọng

Dự án hướng đến mục tiêu số hóa toàn bộ quy trình quản lý phòng gym, giảm thời gian điểm danh từ 2-3 phút xuống còn 5-10 giây, và cung cấp báo cáo thống kê real-time cho quản lý. Với ngân sách khoảng 100 triệu VNĐ và thời gian 4 tháng, dự án được kỳ vọng sẽ mang lại hiệu quả cao trong việc nâng cao trải nghiệm người dùng và tối ưu hóa vận hành.
