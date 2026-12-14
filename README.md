# Personal Finance Tracker (Quản lý Thu Chi Cá nhân)

Đồ án môn học Quản lý Thu Chi Cá nhân xây dựng theo kiến trúc Fullstack trên nền tảng **Next.js 14 (App Router)**, **TypeScript**, **TailwindCSS**, **Shadcn/ui**, **Prisma ORM** và **PostgreSQL**.

---

## Các chức năng chính (3 Sprint)

### Sprint 1: Nền tảng & Quản lý Danh mục
- **Thiết kế CSDL & Giao diện khung (UI):**
  - Thiết kế Schema Prisma với 3 bảng: `User`, `Category`, `Transaction`.
  - Khởi tạo sẵn 13 danh mục Thu/Chi mặc định và 3 tài khoản Demo (`prisma/seed.ts`).
  - Giao diện khung với Sidebar, Navbar và hỗ trợ thiết bị di động.
- **Đăng ký & Đăng nhập tài khoản:**
  - Mã hóa mật khẩu bằng `bcryptjs`, quản lý phiên bằng JWT lưu trong HTTP-Only Cookie.
  - Middleware bảo vệ các trang quản lý và API.
  - Trang Đăng nhập (`/login`) & Đăng ký (`/register`) kèm nút chọn nhanh tài khoản Demo.
- **Quản lý Danh mục Thu/Chi (`/categories`):**
  - Thêm, sửa, xóa danh mục cá nhân; bảo vệ danh mục mặc định của hệ thống.

### Sprint 2: Quản lý Giao dịch Thu/Chi
- **Trang chủ (`/`)**: Hiển thị tóm tắt tài chính, điều hướng nhanh tới các chức năng và 5 giao dịch gần nhất.
- **Quản lý Giao dịch (`/transactions`)**:
  - Thêm mới, xem danh sách, chỉnh sửa và xóa giao dịch Thu/Chi.
  - Tìm kiếm theo từ khóa, lọc theo loại (`Thu`/`Chi`), danh mục và khoảng ngày.
  - Tự động tính Tổng Thu, Tổng Chi và Số dư.

### Sprint 3: Báo cáo & Hoàn thiện
- **Báo cáo & Biểu đồ Thống kê (`/reports`)**:
  - Thống kê Tổng Thu, Tổng Chi, Số dư, tỷ trọng theo danh mục (Biểu đồ tròn SVG) và xu hướng thu chi theo tháng (Biểu đồ cột đôi).
- **Kiểm thử & Đóng gói**:
  - Unit test cơ bản bằng Vitest (`src/lib/__tests__/core.test.ts`).
  - Đóng gói bằng Docker & Docker Compose.

---

## 3 Tài khoản Demo dựng sẵn

| STT | Họ và tên | Email đăng nhập | Mật khẩu |
| :-: | :--- | :--- | :--- |
| **1** | Nguyễn Văn An (Demo 1) | `demo1@financetracker.vn` | `Password123!` |
| **2** | Trần Thị Bình (Demo 2) | `demo2@financetracker.vn` | `Password123!` |
| **3** | Lê Hoàng Cường (Demo 3) | `demo3@financetracker.vn` | `Password123!` |

---

## Hướng dẫn khởi chạy bằng Docker Compose

```bash
docker compose up -d --build
```

Container sẽ tự động:
1. Khởi động **PostgreSQL 16**.
2. Cài đặt dependencies, tạo Prisma Client và đồng bộ bảng (`prisma db push`).
3. Nạp dữ liệu mẫu (`npm run db:seed`).
4. Khởi động ứng dụng Next.js tại: **[http://localhost:3000](http://localhost:3000)**

### Chạy Unit Test

```bash
npm run test
```

---

## Cấu trúc thư mục

```text
├── docker-compose.yml       # Điều phối container web và postgres
├── Dockerfile               # Docker image cho Next.js
├── prisma/
│   ├── schema.prisma        # Thiết kế CSDL (User, Category, Transaction)
│   └── seed.ts              # Script nạp danh mục mặc định & 3 tài khoản Demo
├── src/
│   ├── app/
│   │   ├── (auth)/          # Trang Đăng nhập / Đăng ký
│   │   ├── (dashboard)/     # Trang chủ (/), Danh mục (/categories), Giao dịch (/transactions), Báo cáo (/reports)
│   │   └── api/             # API Routes (auth, categories, transactions, reports)
│   ├── components/
│   │   ├── ui/              # Shadcn UI components
│   │   └── category-icon.tsx# Danh sách icon và màu sắc danh mục
│   ├── lib/
│   │   ├── auth.ts          # Mã hóa bcrypt, đọc session từ cookie
│   │   ├── jwt.ts           # Ký và xác thực JWT bằng jose
│   │   ├── prisma.ts        # Prisma Client singleton
│   │   ├── validations.ts   # Zod validation schemas
│   │   ├── utils.ts         # Định dạng tiền VND và ngày tháng
│   │   └── __tests__/
│   │       └── core.test.ts # Unit test cho auth, JWT, validation và utils
│   └── middleware.ts        # Bảo vệ route bằng JWT Cookie
└── README.md
```
