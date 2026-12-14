# Personal Finance Tracker (Quản lý Thu Chi Cá nhân)

Phần mềm Quản lý Thu Chi Cá nhân xây dựng theo mô hình Fullstack trên nền tảng **Next.js 14 (App Router)**, **TypeScript**, **TailwindCSS**, **Shadcn/ui**, **Prisma ORM** và **PostgreSQL**.

---

## 1. Tính năng chính (3 Sprint / 9 Features)

### Sprint 1: Nền tảng & Quản lý Danh mục
- **CSDL & Giao diện khung:** Thiết kế 3 bảng `users`, `categories`, `transactions` bằng Prisma ORM; giao diện Sidebar/Navbar hỗ trợ máy tính và điện thoại.
- **Đăng ký & Đăng nhập (`/login`, `/register`):** Mã hóa mật khẩu bằng `bcryptjs`, xác thực phiên bằng JWT lưu trong HTTP-Only Cookie, bảo vệ route qua Next.js Middleware (`src/middleware.ts`), kèm 3 nút chọn nhanh tài khoản Demo.
- **Quản lý Danh mục Thu/Chi (`/categories`):** Xem 13 danh mục mặc định của hệ thống và tự do Thêm / Sửa / Xóa danh mục cá nhân.

### Sprint 2: Quản lý Giao dịch Thu/Chi
- **Trang chủ (`/`)**: Hiển thị tóm tắt Tổng Thu, Tổng Chi, Số dư, 5 giao dịch gần nhất và điều hướng nhanh tới các chức năng.
- **Quản lý Giao dịch (`/transactions`):** Thêm mới, xem danh sách, chỉnh sửa, xóa giao dịch; tìm kiếm theo từ khóa và lọc theo loại (`Thu`/`Chi`), danh mục, khoảng ngày (`Từ ngày` – `Đến ngày`).

### Sprint 3: Báo cáo & Hoàn thiện
- **Báo cáo & Biểu đồ Thống kê (`/reports`):** Thống kê Tổng Thu, Tổng Chi, Số dư, cơ cấu tỷ trọng danh mục (biểu đồ tròn SVG), xu hướng thu chi theo tháng (biểu đồ cột đôi), kiểm soát ngân sách và xuất báo cáo CSV.
- **Kiểm thử & Đóng gói:** Unit test bằng Vitest (`src/lib/__tests__/core.test.ts`) và đóng gói chạy bằng Docker Compose.

---

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
| :--- | :--- |
| **Framework & Ngôn ngữ** | Next.js 14 (App Router), React 18, TypeScript 5 |
| **Giao diện (UI)** | TailwindCSS 3, Shadcn/ui (Radix UI), Lucide React |
| **Cơ sở dữ liệu & ORM** | PostgreSQL 16, Prisma ORM 5 |
| **Xác thực & Kiểm tra dữ liệu** | `bcryptjs`, `jose` (JWT), Zod |
| **Kiểm thử & Đóng gói** | Vitest 2, Docker & Docker Compose |

---

## 3. Yêu cầu hệ thống trước khi cài đặt

Bạn có thể chọn **1 trong 2 cách** cài đặt bên dưới:
- **Cách 1 (Khuyên dùng — chạy bằng Docker):** Chỉ cần cài **Git** và **Docker Desktop** (không cần tự cài Node.js hay PostgreSQL).
- **Cách 2 (Chạy trực tiếp bằng Node.js):** Cần cài **Git**, **Node.js 20+** (khuyên dùng bản LTS) và **PostgreSQL 16** (hoặc dùng Docker để bật riêng PostgreSQL).

---

## 4. Hướng dẫn cài đặt chi tiết

### Bước 1: Tải mã nguồn về máy

Mở **PowerShell** (trên Windows) hoặc **Terminal** (macOS/Linux) và chạy:

```bash
git clone https://github.com/Kienbeez/finace_tracker.git
cd finace_tracker
```

---

### Cách 1: Cài đặt & chạy tự động bằng Docker Compose (Đơn giản nhất)

1. Mở phần mềm **Docker Desktop** trên máy và chờ đến khi trạng thái báo **Running** (biểu tượng cá voi màu xanh/ổn định).
2. Tại thư mục dự án (`finace_tracker`), chạy lệnh:

   ```bash
   docker compose up -d --build
   ```

   Hệ thống sẽ tự động thực hiện toàn bộ quy trình sau:
   - Khởi động container **PostgreSQL 16** (`finance_tracker_db`) trên cổng `5432`.
   - Cài đặt thư viện Node.js, tạo Prisma Client và build bản Production của Next.js.
   - Đồng bộ 3 bảng dữ liệu (`npx prisma db push`).
   - Nạp sẵn **13 danh mục mặc định** và **3 tài khoản Demo** kèm dữ liệu mẫu (`npm run db:seed`).
   - Khởi động máy chủ web (`finance_tracker_web`) tại cổng `3000`.

3. Kiểm tra quá trình khởi động (tùy chọn — đợi thấy dòng `Ready in ...` là xong):

   ```bash
   docker compose logs -f web
   ```
   *(Nhấn `Ctrl + C` để thoát màn hình xem log; web vẫn tiếp tục chạy nền).*

4. Mở trình duyệt và truy cập: **[http://localhost:3000](http://localhost:3000)**

#### Các lệnh quản lý Docker thường dùng
- **Dừng phần mềm** (giữ nguyên dữ liệu đã nhập):
  ```bash
  docker compose down
  ```
- **Khởi động lại sau khi đã dừng:**
  ```bash
  docker compose up -d
  ```
- **Xóa sạch dữ liệu CSDL để nạp lại từ đầu:**
  ```bash
  docker compose down -v
  docker compose up -d --build
  ```

---

### Cách 2: Cài đặt & chạy thủ công bằng Node.js (Chế độ Development)

Phù hợp khi bạn muốn vừa chạy vừa chỉnh sửa code (tự động tải lại khi lưu file).

#### Bước 2.1: Chuẩn bị Database PostgreSQL
- **Nếu máy có Docker:** Bật nhanh PostgreSQL bằng lệnh:
  ```bash
  docker compose up -d db
  ```
- **Nếu dùng PostgreSQL cài sẵn trên máy:** Tạo một database tên `expense_tracker` (cổng mặc định `5432`).

#### Bước 2.2: Tạo file cấu hình môi trường `.env`
Copy file mẫu `.env.example` thành `.env`:
- Trên **PowerShell (Windows)**:
  ```powershell
  Copy-Item .env.example .env
  ```
- Trên **Git Bash / macOS / Linux**:
  ```bash
  cp .env.example .env
  ```

Mở file `.env` và kiểm tra 3 dòng cấu hình (nếu dùng `docker compose up -d db` thì giữ nguyên mặc định là chạy được ngay):

```env
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/expense_tracker?schema=public"
JWT_SECRET="change-me-in-production-at-least-32-chars-secret-key"
NODE_ENV="development"
```
*(Nếu dùng PostgreSQL cài sẵn trên máy với username/password khác, hãy sửa lại `postgres:postgrespassword` trong `DATABASE_URL` cho đúng với máy bạn).*

#### Bước 2.3: Cài đặt thư viện, khởi tạo CSDL và chạy ứng dụng

Chạy lần lượt các lệnh sau:

```bash
# 1. Cài đặt toàn bộ dependencies
npm install

# 2. Tạo Prisma Client
npx prisma generate

# 3. Tạo các bảng trong PostgreSQL
npx prisma db push

# 4. Nạp 13 danh mục mặc định và 3 tài khoản Demo
npm run db:seed

# 5. Khởi động ứng dụng ở chế độ Development
npm run dev
```

Sau khi terminal báo `Ready`, mở trình duyệt và truy cập: **[http://localhost:3000](http://localhost:3000)**

*(Nếu muốn chạy bản Production bằng Node.js: thay bước 5 bằng `npm run build` rồi `npm run start`).*

---

## 5. Tài khoản Demo để đăng nhập thử

Sau khi chạy xong bước khởi tạo, bạn có thể tự đăng ký tài khoản mới tại `/register` hoặc dùng nhanh **1 trong 3 tài khoản Demo** dựng sẵn (trên màn hình `/login` cũng có nút bấm chọn nhanh 1-click):

| STT | Họ và tên | Email đăng nhập | Mật khẩu |
| :-: | :--- | :--- | :--- |
| **1** | Nguyễn Văn An (Demo 1) | `demo1@financetracker.vn` | `Password123!` |
| **2** | Trần Thị Bình (Demo 2) | `demo2@financetracker.vn` | `Password123!` |
| **3** | Lê Hoàng Cường (Demo 3) | `demo3@financetracker.vn` | `Password123!` |

---

## 6. Kiểm thử & Xem cơ sở dữ liệu

- **Chạy Unit Test (Vitest):**
  - Nếu chạy trên máy (Node.js):
    ```bash
    npm run test
    ```
  - Nếu đang chạy trong Docker:
    ```bash
    docker compose exec web npm run test
    ```
- **Mở giao diện xem/sửa trực tiếp bảng dữ liệu (Prisma Studio):**
  ```bash
  npm run db:studio
  ```

---

## 7. Xử lý một số lỗi thường gặp

| Lỗi gặp phải | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| `error during connect... dockerDesktopLinuxEngine` | Chưa mở Docker Desktop | Mở **Docker Desktop**, đợi trạng thái chuyển sang *Running* rồi chạy lại lệnh. |
| `port is already allocated (3000 hoặc 5432)` | Cổng `3000` (web) hoặc `5432` (PostgreSQL) đang bị chương trình khác chiếm | Tắt ứng dụng/PostgreSQL đang chạy trên cổng đó, hoặc đổi cổng ánh xạ trong `docker-compose.yml` (ví dụ `"3001:3000"`). |
| `P1001: Can't reach database server` (khi chạy Cách 2) | PostgreSQL chưa bật hoặc sai `DATABASE_URL` trong `.env` | Kiểm tra dịch vụ PostgreSQL đã chạy chưa (`docker compose up -d db`) và đối chiếu lại user/password/cổng trong `.env`. |
| `401` hoặc không đăng nhập được khi chạy Production trên `localhost` | Trình duyệt chặn cookie `Secure` trên HTTP | Đảm bảo trong `docker-compose.yml` (hoặc `.env` production) có `COOKIE_SECURE="false"` khi chạy qua `http://localhost`. |

---

## 8. Cấu trúc thư mục

```text
├── docker-compose.yml       # Điều phối container web và postgres
├── Dockerfile               # Docker image Production cho Next.js
├── .env.example             # Mẫu biến môi trường (.env)
├── prisma/
│   ├── schema.prisma        # Thiết kế CSDL (User, Category, Transaction)
│   └── seed.ts              # Nạp 13 danh mục mặc định & 3 tài khoản Demo
├── src/
│   ├── app/
│   │   ├── (auth)/          # Trang Đăng nhập (/login), Đăng ký (/register)
│   │   ├── (dashboard)/     # Trang chủ (/), Danh mục (/categories), Giao dịch (/transactions), Báo cáo (/reports)
│   │   └── api/             # RESTful API Routes (auth, categories, transactions, reports)
│   ├── components/
│   │   ├── ui/              # Shadcn UI components (Button, Card, Dialog, Input, Tabs...)
│   │   └── category-icon.tsx# Danh sách icon và bảng màu danh mục
│   ├── lib/
│   │   ├── auth.ts          # Mã hóa bcryptjs, đọc session từ cookie
│   │   ├── jwt.ts           # Ký và xác thực JWT bằng jose
│   │   ├── prisma.ts        # Prisma Client singleton
│   │   ├── validations.ts   # Zod validation schemas
│   │   ├── utils.ts         # Định dạng tiền VND (₫) và ngày tháng VN
│   │   └── __tests__/
│   │       └── core.test.ts # Unit test cho auth, JWT, validation và utils
│   └── middleware.ts        # Bảo vệ route bằng JWT Cookie
└── README.md
```

---

## 9. Thành viên thực hiện

- **Kienbeez** — Khởi tạo dự án, Thiết kế CSDL (Prisma), Hệ thống xác thực (Auth/JWT/Middleware), API Giao dịch & API Báo cáo, Unit Test.
- **baonq3101** — Giao diện khung Dashboard & UI Components, Quản lý Danh mục Thu/Chi, Giao diện Giao dịch, Giao diện Báo cáo & Biểu đồ trực quan, Đóng gói Docker & Tài liệu.
