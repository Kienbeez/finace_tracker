# Sequence Diagrams — Personal Finance Tracker

Tài liệu mô tả 3 luồng xử lý tuần tự chính giữa Trình duyệt, Next.js Edge Middleware, API Route Handlers, Prisma ORM và PostgreSQL.

## 1. Luồng Đăng nhập (`POST /api/auth/login`)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as Login Page (/login)
    participant API as POST /api/auth/login
    participant Zod as loginSchema
    participant DB as PostgreSQL (Prisma)
    participant Auth as bcryptjs & jose JWT

    U->>UI: Nhập email & mật khẩu (hoặc chọn Demo)
    UI->>API: Gửi JSON { email, password }
    API->>Zod: safeParse(body)
    alt Dữ liệu không hợp lệ
        Zod-->>API: Lỗi validation
        API-->>UI: 400 Bad Request
    else Dữ liệu hợp lệ
        API->>DB: prisma.user.findUnique({ email })
        alt Không tìm thấy user
            DB-->>API: null
            API->>Auth: verifyPassword(password, DUMMY_PASSWORD_HASH)
            API-->>UI: 401 Unauthorized
        else Tìm thấy user
            DB-->>API: User record
            API->>Auth: verifyPassword(password, user.passwordHash)
            alt Sai mật khẩu
                API-->>UI: 401 Unauthorized
            else Đúng mật khẩu
                API->>Auth: signJwtToken({ userId, email, name })
                Auth-->>API: JWT Token (HS256, 7 ngày)
                API-->>UI: 200 OK + Set-Cookie finance_auth_token (HttpOnly)
                UI-->>U: Chuyển hướng vào Trang chủ (/)
            end
        end
    end
```

---

## 2. Luồng Thêm mới Giao dịch (`POST /api/transactions`)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as Transactions Page (/transactions)
    participant MW as Edge Middleware (middleware.ts)
    participant API as POST /api/transactions
    participant Zod as transactionSchema
    participant DB as PostgreSQL (Prisma)

    U->>UI: Điền số tiền, loại, danh mục, ngày, ghi chú
    UI->>API: POST /api/transactions (kèm Cookie JWT)
    API->>MW: Kiểm tra cookie finance_auth_token
    alt Token thiếu hoặc hết hạn
        MW-->>UI: 401 Unauthorized
    else Token hợp lệ
        MW->>API: Cho phép đi tiếp
        API->>Zod: safeParse(body)
        Zod-->>API: { amount, type, categoryId, date, note }
        API->>DB: prisma.category.findUnique({ id: categoryId })
        DB-->>API: targetCategory
        alt Danh mục thuộc user khác hoặc lệch loại (type)
            API-->>UI: 403 Forbidden / 400 Bad Request
        else Hợp lệ
            API->>DB: prisma.transaction.create({ data, userId })
            DB-->>API: Transaction mới tạo
            API-->>UI: 201 Created + transaction JSON
            UI-->>U: Cập nhật danh sách & Tổng Thu/Chi/Số dư
        end
    end
```

---

## 3. Luồng Xem Báo cáo & Biểu đồ (`GET /api/reports`)

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant UI as Reports Page (/reports)
    participant MW as Edge Middleware
    participant API as GET /api/reports
    participant DB as PostgreSQL (Prisma)

    U->>UI: Chọn kỳ báo cáo & hạn mức ngân sách
    UI->>API: GET /api/reports?startDate=...&endDate=...&months=6&budgetLimit=...
    MW->>API: Xác thực JWT Cookie
    API->>DB: prisma.transaction.findMany({ where: { userId }, include: category })
    DB-->>API: Danh sách giao dịch của người dùng
    API->>API: Lọc kỳ báo cáo, tính KPI (Thu/Chi/Số dư/Tiết kiệm)
    API->>API: Gom nhóm categoryBreakdown (%) & monthlyTrend (N tháng)
    API->>API: Đánh giá budgetStatus (SAFE / WARNING / DANGER)
    API-->>UI: 200 OK (overview, categoryBreakdown, monthlyTrend, budgetStatus)
    UI-->>U: Hiển thị thẻ KPI, Donut Chart SVG & Grouped Bar Chart
```
