# Class Diagram — Personal Finance Tracker

Sơ đồ lớp dữ liệu dựa trực tiếp trên thiết kế Prisma Schema (`prisma/schema.prisma`) trong PostgreSQL.

```mermaid
classDiagram
    class TransactionType {
        <<enumeration>>
        INCOME
        EXPENSE
    }

    class User {
        +String id PK
        +String name
        +String email UK
        +String passwordHash
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Category {
        +String id PK
        +String name
        +TransactionType type
        +String icon
        +String color
        +String description
        +Boolean isDefault
        +String userId FK
        +DateTime createdAt
        +DateTime updatedAt
    }

    class Transaction {
        +String id PK
        +Decimal amount
        +TransactionType type
        +DateTime date
        +String note
        +String userId FK
        +String categoryId FK
        +DateTime createdAt
        +DateTime updatedAt
    }

    User "1" --> "0..*" Category : "so huu (onDelete Cascade)"
    User "1" --> "0..*" Transaction : "thuc hien (onDelete Cascade)"
    Category "1" --> "0..*" Transaction : "phan loai (onDelete Restrict)"
    Category --> TransactionType : "su dung"
    Transaction --> TransactionType : "su dung"
```

## Ghi chú thiết kế
- **`User`**: Mỗi người dùng có email duy nhất (`@unique`) và mật khẩu lưu dưới dạng `passwordHash` (`bcryptjs`).
- **`Category`**:
  - Danh mục mặc định hệ thống: `isDefault = true`, `userId = null` (mọi người dùng đều sử dụng được, API chặn sửa/xóa với mã `403`).
  - Danh mục cá nhân: `isDefault = false`, `userId = <ID người dùng>`. Ràng buộc `@@unique([userId, type, name])` chống trùng tên trong cùng loại Thu/Chi.
- **`Transaction`**: Trường `amount` dùng `@db.Decimal(15, 2)` đảm bảo tính chính xác tuyệt đối cho tiền tệ VND; `onDelete: Restrict` ngăn xóa danh mục đã phát sinh giao dịch.
