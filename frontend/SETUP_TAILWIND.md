# 🎨 Cài đặt TailwindCSS cho Frontend

## Bước 1: Cài đặt TailwindCSS

```bash
cd frontend
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## Bước 2: Cấu hình tailwind.config.js

File này sẽ được tạo tự động, nhưng cần update content paths.

## Bước 3: Thêm Tailwind directives vào CSS

Tạo/sửa file `src/index.css` với nội dung Tailwind.

## Bước 4: Import CSS vào main.jsx

```javascript
import './index.css'
```

## Bước 5: Test

Chạy `npm run dev` và test class Tailwind trong component.

---

**Tôi sẽ tạo tất cả file cần thiết cho bạn!**
