# Báo cáo Lỗi (Bug Report)

Tổng hợp các lỗi thực tế đã phát hiện và khắc phục trong quá trình phát triển và tích hợp hệ thống.

| Mã lỗi | Mô tả lỗi | Mức độ | Nguyên nhân | Cách khắc phục & Trạng thái |
| :---: | :--- | :---: | :--- | :--- |
| **BUG-01** | Sau khi merge PR #2 và PR #4, giao diện Dashboard, Danh mục và API Danh mục không hiển thị (lỗi 404). | Nghiêm trọng | Copy nhầm 15 file của `app/` (7 file) và `components/` (8 file) vào bên trong thư mục `src/lib/` thay vì `src/`. | **Đã sửa (Fixed)** tại PR #6 (`f22067e`): di chuyển toàn bộ 15 file về đúng `src/app/` và `src/components/`. |
| **BUG-02** | Lệnh `docker compose up -d --build` báo lỗi TypeScript không tìm thấy module `@/lib/finance`. | Nghiêm trọng | Thư mục thử nghiệm phụ `simple-app/` nằm trong project root bị Docker copy vào container và TypeScript quét nhầm. | **Đã sửa (Fixed)**: thêm `simple-app` vào `.dockerignore` và `exclude` trong `tsconfig.json`. |
| **BUG-03** | Commit Đợt 4 (`c32c775`) trên GitHub không liên kết tới tài khoản cộng tác viên `baonq3101`. | Nhẹ | Chưa thay placeholder `<email-github-cua-baonq3101>` trong `git config user.email`. | **Đã sửa (Fixed)**: cập nhật đúng `baonq3101@gmail.com` cho tất cả các đợt từ PR #7 trở đi (`091b5a3`, `76070c2`, `336f458`). |
