# Bảng Kiểm Hồi quy & Minh chứng (Regression Checklist & Evidence)

Thực hiện kiểm tra lại toàn bộ 9 Features sau khi hoàn tất tích hợp 12 PRs trên nhánh `main` (`https://github.com/Kienbeez/finace_tracker`).

## 1. Bảng kiểm Hồi quy (Regression Checklist)

| Feature | Hạng mục kiểm tra | Trạng thái |
| :---: | :--- | :---: |
| **1.1** | Khởi động `docker compose up -d --build` thành công, PostgreSQL tự động `db push` và `seed` 13 danh mục + 3 tài khoản Demo. | [x] Pass |
| **1.2** | Người dùng chưa đăng nhập truy cập `/`, `/categories`, `/transactions`, `/reports` bị chuyển về `/login`; đăng nhập & đăng ký thành công. | [x] Pass |
| **1.3** | Xem danh mục mặc định bị khóa sửa/xóa; thêm, sửa, xóa danh mục cá nhân hoạt động bình thường. | [x] Pass |
| **2.1** | Thêm mới giao dịch Thu và Chi; dropdown tự lọc danh mục theo loại giao dịch đang chọn. | [x] Pass |
| **2.2** | Hiển thị danh sách giao dịch, chỉnh sửa số tiền/ghi chú/ngày và xóa giao dịch thành công. | [x] Pass |
| **2.3** | Lọc theo Tabs (`Tất cả` / `Khoản Chi` / `Khoản Thu`), chọn danh mục, khoảng ngày và tìm kiếm từ khóa chính xác. | [x] Pass |
| **3.1** | Thẻ Tổng Thu, Tổng Chi, Số dư trên Trang chủ, Giao dịch và Báo cáo tính toán khớp nhau. | [x] Pass |
| **3.2** | Biểu đồ tròn cơ cấu danh mục (SVG) và biểu đồ cột đôi xu hướng theo tháng hiển thị đúng, có tooltip và xuất được CSV. | [x] Pass |
| **3.3** | Chạy `npm run test` đạt `11/11` test cases passed; `next build` trong Docker thành công không lỗi TypeScript. | [x] Pass |

---

## 2. Danh mục Ảnh minh chứng (Evidence) cần chụp lưu vào `docs/evidence/`

Khi thuyết trình hoặc đóng gói nộp đồ án, chụp 6 ảnh màn hình sau và lưu vào thư mục `docs/evidence/`:
1. `docs/evidence/vitest-pass.png` — Kết quả terminal chạy lệnh `docker compose exec web npm run test` (11 passed).
2. `docs/evidence/01-login.png` — Màn hình Đăng nhập (`/login`) kèm 3 nút chọn nhanh tài khoản Demo.
3. `docs/evidence/02-dashboard.png` — Trang chủ (`/`) với 3 thẻ tổng quan và 5 giao dịch gần nhất.
4. `docs/evidence/03-categories.png` — Trang Quản lý Danh mục (`/categories`).
5. `docs/evidence/04-transactions.png` — Trang Quản lý Giao dịch (`/transactions`) và bộ lọc đa chiều.
6. `docs/evidence/05-reports.png` — Trang Báo cáo & Biểu đồ Thống kê (`/reports`).
