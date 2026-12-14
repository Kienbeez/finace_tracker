# Kế hoạch Kiểm thử (Test Plan) — Personal Finance Tracker

## 1. Mục tiêu
Đảm bảo toàn bộ 9 Features thuộc 3 Sprint của hệ thống Quản lý Thu Chi Cá nhân hoạt động đúng nghiệp vụ, an toàn phân quyền dữ liệu giữa các tài khoản và không phát sinh lỗi khi đóng gói chạy bằng Docker Compose.

## 2. Phạm vi kiểm thử

| Hạng mục | Hình thức kiểm thử | Công cụ / Tài liệu |
| :--- | :--- | :--- |
| **Hàm lõi (Auth, JWT, Zod Schemas, Format VND)** | Unit Test tự động | `Vitest` (`src/lib/__tests__/core.test.ts`) |
| **Bảo vệ Route & Phân quyền (Middleware, Cookie JWT)** | Kiểm thử thủ công & API | Trình duyệt + `curl` / DevTools |
| **Quản lý Danh mục Thu/Chi (`/categories`)** | Kiểm thử chức năng thủ công | Trình duyệt với 3 tài khoản Demo |
| **Quản lý & Lọc Giao dịch (`/transactions`)** | Kiểm thử chức năng thủ công | Trình duyệt với dữ liệu seed |
| **Báo cáo, Biểu đồ & Xuất CSV (`/reports`)** | Kiểm thử chức năng thủ công | Trình duyệt + Microsoft Excel |
| **Đóng gói & Khởi chạy** | Kiểm thử tích hợp môi trường | `docker compose up -d --build` |

## 3. Môi trường & Dữ liệu kiểm thử
- **Môi trường:** Docker Compose (`node:20-alpine` + `postgres:16-alpine`) chạy tại `http://localhost:3000`.
- **Dữ liệu mẫu (`prisma/seed.ts`):**
  - 13 danh mục mặc định hệ thống (`isDefault = true`).
  - 3 tài khoản Demo cô lập dữ liệu:
    1. `demo1@financetracker.vn` / `Password123!`
    2. `demo2@financetracker.vn` / `Password123!`
    3. `demo3@financetracker.vn` / `Password123!`

## 4. Tiêu chí nghiệm thu (Pass Criteria)
- `100%` unit test trong `core.test.ts` chạy `npm run test` đạt trạng thái **Passed**.
- `100%` luồng nghiệp vụ chính (Đăng ký, Đăng nhập, CRUD Danh mục, CRUD + Lọc Giao dịch, Xem Báo cáo & Biểu đồ) hoạt động đúng trên trình duyệt, không có lỗi 500 hoặc lỗi TypeScript khi `npm run build`.
- Người dùng chưa đăng nhập bị chuyển hướng về `/login`; danh mục mặc định bị khóa không cho sửa/xóa; người dùng này không truy cập được giao dịch/danh mục riêng của người dùng khác.
