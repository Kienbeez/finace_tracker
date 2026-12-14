# Use Case Diagram — Personal Finance Tracker

Sơ đồ Use Case mô tả các chức năng chính mà **Người dùng** tương tác trên hệ thống Quản lý Thu Chi Cá nhân.

```mermaid
flowchart LR
    User(["Người dùng"])

    subgraph System["Hệ thống Personal Finance Tracker"]
        UC1["UC-01: Đăng ký tài khoản"]
        UC2["UC-02: Đăng nhập / Đăng xuất"]
        UC3["UC-03: Chọn nhanh tài khoản Demo"]
        UC4["UC-04: Quản lý Danh mục Thu/Chi<br/>(Xem, Thêm, Sửa, Xóa danh mục cá nhân)"]
        UC5["UC-05: Thêm mới Giao dịch Thu/Chi"]
        UC6["UC-06: Xem, Sửa & Xóa Giao dịch"]
        UC7["UC-07: Tìm kiếm & Lọc giao dịch<br/>(Theo loại, danh mục, từ khóa, ngày)"]
        UC8["UC-08: Xem Thống kê Tổng Thu, Chi & Số dư"]
        UC9["UC-09: Xem Biểu đồ tròn & Biểu đồ cột theo tháng"]
        UC10["UC-10: Cảnh báo Ngân sách & Xuất CSV"]
    end

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
```

## Mô tả tóm tắt các nhóm Use Case
- **Xác thực (`UC-01` .. `UC-03`):** Người dùng tạo tài khoản mới hoặc đăng nhập bằng email/mật khẩu (hoặc nút chọn nhanh 3 tài khoản Demo) để nhận HTTP-Only Cookie JWT.
- **Danh mục (`UC-04`):** Xem 13 danh mục mặc định (có khóa bảo vệ, không cho sửa/xóa) và tạo/sửa/xóa danh mục cá nhân với biểu tượng & màu sắc riêng.
- **Giao dịch (`UC-05` .. `UC-07`):** Ghi nhận thu chi theo ngày và danh mục tương ứng, chỉnh sửa/xóa và lọc đa chiều.
- **Báo cáo (`UC-08` .. `UC-10`):** Theo dõi tổng quan tài chính, trực quan hóa tỷ trọng danh mục và xu hướng dòng tiền hàng tháng, thiết lập hạn mức cảnh báo và xuất file CSV.
