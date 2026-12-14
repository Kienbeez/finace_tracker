# Activity Diagrams — Personal Finance Tracker

Tài liệu mô tả 2 luồng hoạt động nghiệp vụ cốt lõi của hệ thống.

## 1. Luồng Đăng nhập & Kiểm tra phiên (Auth & Middleware)

```mermaid
flowchart TD
    Start(["Bắt đầu"]) --> Visit["Người dùng truy cập trang Dashboard (/, /categories, /transactions, /reports)"]
    Visit --> CheckCookie{"Có cookie finance_auth_token<br/>hợp lệ không?"}
    CheckCookie -- "Có (Hợp lệ)" --> ShowDashboard["Hiển thị trang Dashboard được yêu cầu"]
    ShowDashboard --> End(["Kết thúc"])

    CheckCookie -- "Không / Hết hạn" --> RedirectLogin["Middleware chuyển hướng về /login"]
    RedirectLogin --> InputCreds["Nhập Email + Mật khẩu<br/>(hoặc bấm nút Demo 1/2/3)"]
    InputCreds --> CallLogin["Gửi POST /api/auth/login"]
    CallLogin --> ValidateAuth{"Email tồn tại &<br/>Mật khẩu bcrypt khớp?"}
    ValidateAuth -- "Sai" --> ShowError["Hiển thị thông báo lỗi 401<br/>yêu cầu nhập lại"]
    ShowError --> InputCreds
    ValidateAuth -- "Đúng" --> SetCookie["Ký JWT & gắn HTTP-Only Cookie"]
    SetCookie --> ShowDashboard
```

---

## 2. Luồng Thêm mới Giao dịch Thu/Chi

```mermaid
flowchart TD
    S(["Bắt đầu"]) --> OpenModal["Mở Modal Thêm Giao dịch tại /transactions"]
    OpenModal --> ChooseType["Chọn Loại giao dịch: Khoản Chi (EXPENSE) / Khoản Thu (INCOME)"]
    ChooseType --> FilterCat["Hệ thống tự động lọc danh sách Danh mục theo Loại đã chọn"]
    FilterCat --> FillForm["Nhập Số tiền (> 0), chọn Danh mục, Ngày & Ghi chú"]
    FillForm --> Submit["Bấm Lưu giao dịch -> POST /api/transactions"]
    Submit --> ValidateZod{"Dữ liệu qua Zod<br/>transactionSchema?"}
    ValidateZod -- "Không hợp lệ" --> Err400["Trả lỗi 400 Bad Request & hiển thị lên Form"]
    Err400 --> FillForm
    ValidateZod -- "Hợp lệ" --> CheckOwner{"Danh mục thuộc Hệ thống<br/>hoặc chính User hiện tại?"}
    CheckOwner -- "Không" --> Err403["Trả lỗi 403 Forbidden"]
    CheckOwner -- "Có" --> CheckMatch{"category.type === transaction.type?"}
    CheckMatch -- "Lệch loại" --> ErrType["Trả lỗi 400: Loại giao dịch không khớp danh mục"]
    ErrType --> FillForm
    CheckMatch -- "Khớp" --> SaveDB["Lưu vào bảng transactions (PostgreSQL)"]
    SaveDB --> ReloadUI["Đóng Modal, tải lại danh sách & Tổng Thu/Chi/Số dư"]
    ReloadUI --> E(["Kết thúc"])
```
