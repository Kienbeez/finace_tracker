# Báo cáo Thực thi Kiểm thử (Test Execution Report)

## 1. Tóm tắt kết quả

| Loại kiểm thử | Số lượng ca | Đạt (Pass) | Lỗi (Fail) | Ghi chú |
| :--- | :---: | :---: | :---: | :--- |
| **Unit Test tự động (`core.test.ts`)** | 11 | 11 | 0 | Chạy bằng `npm run test` (Vitest) |
| **Kịch bản kiểm thử người dùng (Demo 1–3)** | 3 | 3 | 0 | Kiểm thử End-to-End trên `localhost:3000` |
| **Đóng gói & Build Production (`Dockerfile`)** | 1 | 1 | 0 | `next build` & Docker Compose khởi chạy thành công |

---

## 2. Chi tiết 11 Unit Test Cases (`src/lib/__tests__/core.test.ts`)

| ID | Nhóm kiểm thử | Mô tả test case | Kết quả |
| :---: | :--- | :--- | :---: |
| **UT-01** | `auth.ts / jwt.ts` | Mã hóa mật khẩu và kiểm tra mật khẩu chính xác (`bcryptjs`) | Pass |
| **UT-02** | `auth.ts / jwt.ts` | Ký và giải mã JWT Token hợp lệ (`jose`) | Pass |
| **UT-03** | `auth.ts / jwt.ts` | Trả về `null` khi JWT Token bị giả mạo hoặc không hợp lệ | Pass |
| **UT-04** | `auth.ts / jwt.ts` | Bắt buộc có `JWT_SECRET` đủ 32 ký tự trên môi trường production | Pass |
| **UT-05** | `validations.ts` | Chấp nhận dữ liệu Đăng ký hợp lệ và tự động chuẩn hóa email | Pass |
| **UT-06** | `validations.ts` | Từ chối Đăng ký nếu mật khẩu ngắn hơn 6 ký tự | Pass |
| **UT-07** | `validations.ts` | Kiểm tra hợp lệ `categorySchema` (whitelist icon và mã màu HEX) | Pass |
| **UT-08** | `validations.ts` | Kiểm tra `loginSchema` (chặn email sai định dạng) | Pass |
| **UT-09** | `validations.ts` | Kiểm tra `transactionSchema` (số tiền > 0, trim ghi chú, ngày hợp lệ) | Pass |
| **UT-10** | `utils.ts` | Định dạng số tiền sang chuẩn VND (`1.500.000 ₫`) | Pass |
| **UT-11** | `utils.ts` | Xử lý an toàn khi đầu vào `formatCurrencyVND` không phải số hợp lệ | Pass |

---

## 3. Kết quả kiểm thử kịch bản (3 Tài khoản Demo)

| Kịch bản | Tài khoản sử dụng | Nội dung kiểm thử | Kết quả |
| :---: | :--- | :--- | :---: |
| **TS-01** | `demo1@financetracker.vn` | Đăng nhập 1-Click, kiểm tra Dashboard, tạo/lọc/sửa/xóa giao dịch và kiểm tra biểu đồ tháng tại `/reports` | Pass |
| **TS-02** | `demo2@financetracker.vn` | Kiểm tra danh mục cá nhân riêng (*Cà phê & Trà sữa*), thử sửa danh mục mặc định bị chặn, thêm/xóa danh mục cá nhân | Pass |
| **TS-03** | `demo3@financetracker.vn` | Kiểm tra tính cô lập dữ liệu (không thấy giao dịch của Demo 1/Demo 2), kiểm tra cảnh báo ngân sách & xuất CSV | Pass |
