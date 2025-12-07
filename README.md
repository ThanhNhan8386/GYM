# 🏋️ HỆ THỐNG QUẢN LÝ PHÒNG TẬP GYM

Hệ thống quản lý phòng tập GYM hoàn chỉnh với đầy đủ tính năng quản lý học viên, nhân viên, gói tập, sản phẩm, hóa đơn, điểm danh và thống kê.

## 📋 Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cài đặt](#cài-đặt)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [API Documentation](#api-documentation)

## ✨ Tính năng

### 🎯 Quản lý cơ bản
- ✅ Quản lý học viên (CRUD, tìm kiếm, thống kê)
- ✅ Quản lý nhân viên (CRUD, phân quyền)
- ✅ Quản lý gói tập (CRUD, ưu đãi, khuyến mãi)
- ✅ Quản lý sản phẩm (CRUD, tồn kho)

### 💼 Nghiệp vụ nâng cao
- ✅ Đăng ký gói tập (tự động tính ngày kết thúc, sinh hóa đơn)
- ✅ Gia hạn gói tập
- ✅ Nâng cấp gói tập
- ✅ Hủy gói tập
- ✅ Chuyển nhượng gói

### 📊 Điểm danh & Lịch tập
- ✅ Điểm danh bằng mã vạch/barcode
- ✅ Kiểm tra gói tập còn hạn tự động
- ✅ Cảnh báo gói hết hạn
- ✅ Lịch sử điểm danh

### 💰 Bán hàng & Hóa đơn
- ✅ Lập hóa đơn bán sản phẩm
- ✅ Lập hóa đơn đăng ký gói
- ✅ Tự động giảm tồn kho
- ✅ Quản lý chi tiết hóa đơn

### 📈 Thống kê & Báo cáo
- ✅ Dashboard tổng quan
- ✅ Thống kê doanh thu theo tháng
- ✅ Thống kê học viên mới
- ✅ Thống kê điểm danh
- ✅ Sản phẩm bán chạy
- ✅ Học viên sắp hết hạn
- ✅ Sản phẩm sắp hết hàng

### 🔐 Bảo mật
- ✅ Đăng nhập JWT Token
- ✅ Phân quyền theo vai trò
- ✅ Mã hóa mật khẩu (bcrypt)
- ✅ Protected routes

## 🛠 Công nghệ sử dụng

### Backend
- **Node.js** v18+
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Frontend
- **React** v18+
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **Lucide React** - Icons

## 📦 Cài đặt

### 1. Yêu cầu hệ thống

- Node.js v18 trở lên
- PostgreSQL v12 trở lên
- npm hoặc yarn

### 2. Clone dự án

```bash
cd d:\NAM4\gym\gym1
```

### 3. Cài đặt Database

#### Bước 1: Tạo database trong PostgreSQL

Database đã được tạo sẵn với tên **Gym** và mật khẩu **zzz**

#### Bước 2: Import schema

```bash
# Mở PostgreSQL và chạy file schema
psql -U postgres -d Gym -f database/gym_management_schema.sql
```

#### Bước 3: Import dữ liệu mẫu

```bash
psql -U postgres -d Gym -f database/seed_data.sql
```

### 4. Cài đặt Backend

```bash
cd backend
npm install
```

#### Cấu hình file .env

File `.env` đã được tạo sẵn với cấu hình:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=Gym
DB_USER=postgres
DB_PASSWORD=zzz
JWT_SECRET=gym_management_secret_key_2024_very_secure_string
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:5173
```

#### Chạy backend

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Backend sẽ chạy tại: **http://localhost:5000**

### 5. Cài đặt Frontend

```bash
cd frontend
npm install
```

#### Chạy frontend

```bash
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:5173**

## 🚀 Chạy dự án

### Cách 1: Chạy riêng biệt

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Cách 2: Chạy cùng lúc (Windows)

Tạo file `start.bat` trong thư mục gốc:

```batch
@echo off
start cmd /k "cd backend && npm run dev"
start cmd /k "cd frontend && npm run dev"
```

Chạy file `start.bat`

## 👤 Tài khoản mặc định

Sau khi import dữ liệu mẫu, sử dụng tài khoản:

- **Username:** `admin`
- **Password:** `123456`

> ⚠️ **Lưu ý:** Mật khẩu trong seed data cần được hash bằng bcrypt. Hiện tại là placeholder, bạn cần tạo tài khoản mới qua API hoặc cập nhật password đã hash.

## 📁 Cấu trúc dự án

```
gym1/
├── backend/
│   ├── config/
│   │   ├── db.js              # Kết nối PostgreSQL
│   │   └── env.example
│   ├── models/                # Database models
│   ├── controllers/           # Business logic
│   ├── routes/                # API routes
│   ├── middleware/            # Auth, Error handling
│   ├── utils/                 # Helper functions
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/               # API clients
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── styles/            # CSS files
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── database/
│   ├── gym_management_schema.sql
│   └── seed_data.sql
│
└── README.md
```

## 🔌 API Documentation

### Authentication

#### POST /api/auth/login
Đăng nhập

**Request:**
```json
{
  "username": "admin",
  "password": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "ma_tk": "TK00001",
    "username": "admin",
    "vai_tro": "Quản lý"
  }
}
```

### Học viên

- `GET /api/hocvien` - Lấy tất cả học viên
- `GET /api/hocvien/:ma_hv` - Lấy học viên theo mã
- `GET /api/hocvien/search?keyword=...` - Tìm kiếm học viên
- `POST /api/hocvien` - Thêm học viên mới
- `PUT /api/hocvien/:ma_hv` - Cập nhật học viên
- `DELETE /api/hocvien/:ma_hv` - Xóa học viên

### Gói tập

- `GET /api/goitap` - Lấy tất cả gói tập
- `GET /api/goitap/active` - Lấy gói đang bán
- `POST /api/goitap` - Thêm gói tập mới
- `PUT /api/goitap/:ma_goi` - Cập nhật gói tập

### Đăng ký gói

- `GET /api/dangkigoi` - Lấy tất cả đăng ký
- `POST /api/dangkigoi` - Đăng ký gói mới
- `POST /api/dangkigoi/extend` - Gia hạn gói
- `PUT /api/dangkigoi/:ma_dang_ky/cancel` - Hủy gói

### Điểm danh

- `POST /api/diemdanh/checkin` - Điểm danh bằng barcode
- `GET /api/diemdanh/by-date?date=...` - Lấy điểm danh theo ngày
- `GET /api/diemdanh/statistics` - Thống kê điểm danh

### Thống kê

- `GET /api/thongke/dashboard` - Dashboard tổng quan
- `GET /api/thongke/revenue-by-month?year=2024` - Doanh thu theo tháng
- `GET /api/thongke/report?start_date=...&end_date=...` - Báo cáo tổng hợp

## 🎨 Giao diện

- **Dashboard:** Tổng quan hệ thống
- **Học viên:** Quản lý thông tin học viên
- **Nhân viên:** Quản lý nhân viên
- **Gói tập:** Quản lý các gói tập
- **Đăng ký gói:** Đăng ký, gia hạn, hủy gói
- **Sản phẩm:** Quản lý sản phẩm bán
- **Hóa đơn:** Quản lý hóa đơn
- **Điểm danh:** Điểm danh bằng mã vạch
- **Thống kê:** Báo cáo và thống kê

## 🐛 Xử lý lỗi thường gặp

### Lỗi kết nối database

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Giải pháp:**
- Kiểm tra PostgreSQL đã chạy chưa
- Kiểm tra thông tin kết nối trong file `.env`
- Kiểm tra database `Gym` đã được tạo chưa

### Lỗi CORS

```
Access to XMLHttpRequest blocked by CORS policy
```

**Giải pháp:**
- Kiểm tra `CORS_ORIGIN` trong file `.env` backend
- Đảm bảo frontend chạy đúng port 5173

### Lỗi JWT Token

```
Token không hợp lệ hoặc đã hết hạn
```

**Giải pháp:**
- Đăng xuất và đăng nhập lại
- Xóa localStorage trong browser

## 📝 Ghi chú

- Dự án sử dụng mã tự động tăng cho các bảng (HV00001, NV00001, ...)
- Mật khẩu được mã hóa bằng bcrypt
- JWT token có thời hạn 7 ngày
- Database triggers tự động cập nhật `updated_at`

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng tạo issue hoặc pull request.

## 📄 License

MIT License

## 👨‍💻 Tác giả

Dự án được phát triển cho mục đích học tập và quản lý phòng tập GYM.

---

**Chúc bạn sử dụng hệ thống thành công! 🎉**
