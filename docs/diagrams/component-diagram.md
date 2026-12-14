# Component Diagram — Personal Finance Tracker

Sơ đồ thành phần mô tả kiến trúc phân lớp bên trong thư mục `src/` của ứng dụng Next.js 14 Fullstack.

```mermaid
flowchart TD
    subgraph ClientUI["Tầng Giao diện (Frontend - React 18 / Tailwind / Shadcn UI)"]
        AuthPages["Auth Pages<br/>(login/page.tsx, register/page.tsx)"]
        DashPages["Dashboard Pages<br/>(page.tsx, categories, transactions, reports)"]
        UIComps["UI Components<br/>(components/ui/*, category-icon.tsx)"]
        AuthPages --> UIComps
        DashPages --> UIComps
    end

    subgraph SecurityLayer["Tầng Bảo vệ Route"]
        MW["Edge Middleware<br/>(src/middleware.ts)"]
    end

    subgraph ApiLayer["Tầng API Route Handlers (Next.js App Router)"]
        AuthAPI["/api/auth/*<br/>(login, register, logout, me)"]
        CatAPI["/api/categories/*"]
        TxAPI["/api/transactions/*"]
        RepAPI["/api/reports"]
    end

    subgraph LibLayer["Tầng Nghiệp vụ & Tiện ích Dùng chung (src/lib/)"]
        AuthLib["auth.ts (bcryptjs, getSessionUser)"]
        JwtLib["jwt.ts (jose SignJWT / jwtVerify)"]
        ZodLib["validations.ts (Zod Schemas)"]
        UtilsLib["utils.ts (formatCurrencyVND, formatDateVN)"]
        PrismaLib["prisma.ts (Prisma Client Singleton)"]
    end

    subgraph DataLayer["Tầng Dữ liệu"]
        PG[("PostgreSQL 16<br/>(users, categories, transactions)")]
    end

    AuthPages --> AuthAPI
    DashPages --> MW
    MW --> DashPages
    MW --> CatAPI
    MW --> TxAPI
    MW --> RepAPI

    MW --> JwtLib
    AuthAPI --> AuthLib
    AuthAPI --> ZodLib
    AuthAPI --> PrismaLib
    CatAPI --> AuthLib
    CatAPI --> ZodLib
    CatAPI --> PrismaLib
    TxAPI --> AuthLib
    TxAPI --> ZodLib
    TxAPI --> PrismaLib
    RepAPI --> AuthLib
    RepAPI --> PrismaLib
    DashPages --> UtilsLib

    PrismaLib --> PG
```
