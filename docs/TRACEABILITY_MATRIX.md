# Ma trận Truy vết (Traceability Matrix)

Bảng ánh xạ từ **Yêu cầu / Feature (WBS 1.1 → 3.3)** đến **Mã nguồn triển khai**, **PR / Commit thực tế trên GitHub** và **Kiểm chứng**.

| WBS | Feature | Trang UI / Component | API Route / File lõi | PR & Commit SHA (`main`) | Kiểm chứng |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1.1** | Thiết kế CSDL & Giao diện khung (UI) | `src/app/layout.tsx`, `src/app/(dashboard)/layout.tsx`, `src/app/(dashboard)/page.tsx`, `src/components/ui/*` | `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/prisma.ts`, `src/lib/utils.ts`, `src/lib/validations.ts` | PR #1 (`58877bc`), PR #2 (`e3a854a`), PR #6 (`f22067e`) | Unit test `utils.ts` & build Docker |
| **1.2** | Đăng ký & Đăng nhập tài khoản | `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/app/(auth)/layout.tsx` | `src/lib/auth.ts`, `src/lib/jwt.ts`, `src/middleware.ts`, `src/app/api/auth/{register,login,logout,me}/route.ts` | PR #3 (`63e38c1`) | Unit test `auth.ts`/`jwt.ts` (UT-01..06, UT-08) |
| **1.3** | Quản lý Danh mục Thu/Chi (Thêm/Sửa/Xóa) | `src/app/(dashboard)/categories/page.tsx`, `src/components/category-icon.tsx` | `src/app/api/categories/route.ts`, `src/app/api/categories/[id]/route.ts` | PR #4 (`c32c775`), PR #6 (`f22067e`) | Unit test `categorySchema` (UT-07) & test TS-02 |
| **2.1** | Thêm mới khoản giao dịch Thu/Chi | `src/app/(dashboard)/transactions/page.tsx` (Modal Thêm) | `POST /api/transactions` (`src/app/api/transactions/route.ts`) | PR #5 (`a3083b1`), PR #7 (`091b5a3`) | Unit test `transactionSchema` (UT-09) & test TS-01 |
| **2.2** | Xem danh sách, Sửa & Xóa giao dịch | `src/app/(dashboard)/transactions/page.tsx` (Bảng & Modal Sửa/Xóa) | `GET /api/transactions`, `PUT/DELETE /api/transactions/[id]` | PR #5 (`a3083b1`), PR #7 (`091b5a3`) | Test thủ công TS-01..03 |
| **2.3** | Tìm kiếm & Lọc giao dịch theo ngày/loại | `src/app/(dashboard)/transactions/page.tsx` (Tabs, Search, Date filter) | `GET /api/transactions?type=&categoryId=&startDate=&endDate=&search=` | PR #5 (`a3083b1`), PR #7 (`091b5a3`) | Test thủ công TS-01 |
| **3.1** | Thống kê Tổng Thu, Tổng Chi & Số dư | `src/app/(dashboard)/page.tsx`, `src/app/(dashboard)/reports/page.tsx` | `GET /api/reports` (`src/app/api/reports/route.ts`), `summary` trong `GET /api/transactions` | PR #8 (`5395aed`), PR #9 (`76070c2`) | Test thủ công TS-01, TS-03 |
| **3.2** | Vẽ biểu đồ trực quan thu chi theo tháng | `src/app/(dashboard)/reports/page.tsx` (Donut SVG & Grouped Bar Chart) | `GET /api/reports` (`categoryBreakdown`, `monthlyTrend`, `budgetStatus`) | PR #8 (`5395aed`), PR #9 (`76070c2`) | Test thủ công TS-01, TS-03 |
| **3.3** | Kiểm thử hệ thống (Test) & Đóng gói | `README.md` | `vitest.config.ts`, `src/lib/__tests__/core.test.ts`, `Dockerfile`, `docker-compose.yml`, `.dockerignore` | PR #10 (`3329e0e`), PR #11 (`336f458`), PR #12 (`70beabc`) | `npm run test` (11/11 Pass) & `docker compose up -d --build` |
