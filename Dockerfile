FROM node:20-alpine

# Cài đặt openssl và libc6-compat cần thiết cho Prisma Engine trên Alpine Linux
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Copy file quản lý dependencies và schema Prisma để tận dụng Docker cache
COPY package.json ./
COPY prisma ./prisma/

# Cài đặt dependencies và khởi tạo Prisma Client
RUN npm install --no-audit --no-fund
RUN npx prisma generate

# Copy mã nguồn ứng dụng
COPY . .

# Build bản Production tối ưu của Next.js
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
