# Deployment Diagram — Personal Finance Tracker

Sơ đồ triển khai hệ thống theo cấu hình Docker Compose thực tế (`Dockerfile` và `docker-compose.yml`).

```mermaid
flowchart LR
    subgraph Client["Máy người dùng (Client)"]
        Browser["Trình duyệt Web<br/>(Chrome / Edge)"]
    end

    subgraph Host["Docker Host (Docker Compose - Bridge Network)"]
        subgraph WebContainer["Container: finance_tracker_web"]
            NextApp["Node.js 20 Alpine<br/>Next.js 14 Production Server<br/>Port 3000"]
            PrismaClient["Prisma Client ORM"]
            NextApp --> PrismaClient
        end

        subgraph DbContainer["Container: finance_tracker_db"]
            Postgres["PostgreSQL 16 Alpine<br/>Port 5432<br/>DB: expense_tracker"]
        end

        Volume[("Docker Volume<br/>postgres_data")]
    end

    Browser -- "HTTP :3000<br/>(Cookie JWT HttpOnly)" --> NextApp
    PrismaClient -- "TCP :5432<br/>DATABASE_URL" --> Postgres
    Postgres --- Volume
```

## Thông số triển khai

| Thành phần | Image / Runtime | Cổng (Host : Container) | Ghi chú |
| :--- | :--- | :---: | :--- |
| **Web Server** | `node:20-alpine` (build từ `Dockerfile`) | `3000 : 3000` | Tự động chạy `npx prisma db push`, `npm run db:seed` và `npm run start` khi khởi động |
| **Database** | `postgres:16-alpine` (`finance_tracker_db`) | `5432 : 5432` | Có `healthcheck` (`pg_isready`), chỉ khởi chạy web sau khi DB healthy |
| **Lưu trữ bền vững** | Volume `postgres_data` | — | Lưu tại `/var/lib/postgresql/data`, không mất dữ liệu khi `docker compose down` |
