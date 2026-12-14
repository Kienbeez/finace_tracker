# Product Vision — Personal Finance Tracker

## 1. Bối cảnh & Vấn đề thực tế
Sinh viên và người đi làm trẻ thường quản lý thu chi cá nhân bằng ghi chú rời rạc, file Excel thủ công hoặc nhớ ước lượng. Cách làm này dễ dẫn đến các vấn đề:
- Không nắm được tổng thu, tổng chi và số dư thực tế tại thời điểm hiện tại.
- Không biết nhóm chi tiêu nào (Ăn uống, Di chuyển, Mua sắm, Giải trí...) đang chiếm tỷ trọng cao nhất trong tháng.
- Khó tìm lại lịch sử giao dịch cũ theo khoảng ngày hoặc từ khóa ghi chú.

## 2. Đối tượng sử dụng
- **Người dùng cá nhân** (sinh viên, nhân viên văn phòng) muốn ghi chép nhanh các khoản thu/chi hằng ngày bằng tiền tệ Việt Nam Đồng (`₫`) và theo dõi báo cáo trực quan theo tháng.

## 3. Tầm nhìn & Mục tiêu sản phẩm
Xây dựng hệ thống **Personal Finance Tracker (Quản lý Thu Chi Cá nhân)** theo kiến trúc Web Fullstack hiện đại trên nền tảng **Next.js 14 + PostgreSQL**, đáp ứng:
- **Đơn giản & Trực quan:** Ghi nhận giao dịch Thu/Chi chỉ trong vài giây, hỗ trợ định dạng chuẩn VND (`1.500.000 ₫`) và ngày tháng Việt Nam (`dd/MM/yyyy`).
- **Riêng tư & An toàn:** Mỗi tài khoản quản lý dữ liệu độc lập, mật khẩu mã hóa bằng `bcryptjs`, xác thực phiên qua JWT lưu trong HTTP-Only Cookie và kiểm soát truy cập tại Edge Middleware.
- **Thống kê rõ ràng:** Tự động tổng hợp Tổng Thu, Tổng Chi, Số dư, cơ cấu tỷ trọng từng danh mục và biểu đồ xu hướng dòng tiền theo tháng.
- **Dễ triển khai:** Đóng gói hoàn chỉnh bằng Docker Compose (`PostgreSQL 16` + `Next.js 14`), khởi tạo sẵn dữ liệu mẫu và 3 tài khoản Demo để kiểm thử ngay.

## 4. Phạm vi chức năng (3 Sprint / 9 Features)

| Sprint | Feature | Tên chức năng | Trạng thái |
| :---: | :---: | :--- | :---: |
| **Sprint 1** | 1.1 | Thiết kế CSDL (Prisma + PostgreSQL) & Giao diện khung (UI) | Hoàn thành |
| **Sprint 1** | 1.2 | Đăng ký & Đăng nhập tài khoản (JWT HTTP-Only Cookie + Middleware) | Hoàn thành |
| **Sprint 1** | 1.3 | Quản lý Danh mục Thu/Chi (Thêm / Sửa / Xóa danh mục cá nhân) | Hoàn thành |
| **Sprint 2** | 2.1 | Thêm mới khoản giao dịch Thu/Chi | Hoàn thành |
| **Sprint 2** | 2.2 | Xem danh sách, Sửa & Xóa giao dịch | Hoàn thành |
| **Sprint 2** | 2.3 | Tìm kiếm từ khóa & Lọc giao dịch theo ngày / loại / danh mục | Hoàn thành |
| **Sprint 3** | 3.1 | Thống kê Tổng Thu, Tổng Chi & Số dư | Hoàn thành |
| **Sprint 3** | 3.2 | Vẽ biểu đồ trực quan thu chi theo tháng & cơ cấu danh mục | Hoàn thành |
| **Sprint 3** | 3.3 | Kiểm thử hệ thống (Vitest) & Đóng gói (Docker + README) | Hoàn thành |

## 5. Yêu cầu phi chức năng (Non-Functional Requirements)
- **Bảo mật:** Không lưu mật khẩu dạng plain-text (`bcryptjs` 10 salt rounds); chặn XSS qua `HttpOnly` cookie; phân quyền sở hữu dữ liệu theo `userId` trên mọi API.
- **Độ chính xác tiền tệ:** Lưu cột `amount` trong PostgreSQL bằng kiểu `Decimal(15, 2)` để tránh sai số dấu phẩy động.
- **Tính khả dụng & Responsive:** Giao diện dùng TailwindCSS & Shadcn/ui, hiển thị tốt trên cả máy tính (Sidebar) và thiết bị di động (Mobile Menu).
- **Khả năng bảo trì:** Validate tập trung bằng `Zod` (`src/lib/validations.ts`), kiểm tra type bằng `TypeScript` strict mode và chạy unit test bằng `Vitest`.
