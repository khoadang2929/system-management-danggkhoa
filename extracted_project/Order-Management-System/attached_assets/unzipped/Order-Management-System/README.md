# Hệ Thống Quản Lý Đội Xe (Fleet Management System)

Đây là hệ thống quản lý đội xe toàn diện, được xây dựng với:
- **Frontend**: React, Vite, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express
- **Database**: PostgreSQL (với Drizzle ORM)

## Tính năng chính
- Quản lý phương tiện (Thêm, sửa, xóa, xem trạng thái)
- Quản lý tài xế (Thông tin, bằng lái, trạng thái làm việc)
- Quản lý đơn hàng (Tạo đơn vận chuyển, điểm đi/đến, theo dõi)
- Phân công tự động (Giao xe và tài xế cho đơn hàng)
- Bảng điều khiển tổng quan (Thống kê hoạt động)

## Cách chạy dự án

### Yêu cầu hệ thống
- Node.js (phiên bản 20+)
- Cơ sở dữ liệu PostgreSQL

### Cài đặt
1. Cài đặt các gói phụ thuộc:
   ```bash
   npm install
   ```

2. Đẩy cấu trúc bảng vào cơ sở dữ liệu:
   ```bash
   npm run db:push
   ```

3. Chạy môi trường phát triển:
   ```bash
   npm run dev
   ```

Dự án sẽ khởi chạy frontend và backend đồng thời.
Mở trình duyệt và truy cập vào cổng được cung cấp (mặc định là `http://localhost:5000`).

## Triển khai
Để biên dịch và chạy trong môi trường sản xuất:
```bash
npm run build
npm start
```
