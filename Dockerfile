# ==========================================
# Backend Build Stage
# ==========================================
FROM golang:1.23-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache git

# Download Go modules
COPY go.mod go.sum ./
RUN go mod download

# Copy source code
COPY . .

# Build binary
RUN CGO_ENABLED=0 GOOS=linux go build -o server ./cmd/api/main.go

# ==========================================
# Backend Production Stage
# ==========================================
FROM alpine:3.19 AS prod

WORKDIR /app

# Install runtime dependencies (check certificates)
RUN apk add --no-cache ca-certificates tzdata

COPY --from=builder /app/server /app/server

# Expose port (default 8080)
EXPOSE 8080

CMD ["./server"]

# ==========================================
# Frontend Build Stage
# ==========================================
FROM node:18-alpine AS frontend_builder
WORKDIR /frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/. .
RUN npm run build

# ==========================================
# Frontend Production Stage (Static Serve)
# ==========================================
FROM node:18-alpine AS frontend
RUN npm install -g serve
COPY --from=frontend_builder /frontend/dist /app/dist
EXPOSE 5173
CMD ["serve", "-s", "/app/dist", "-l", "5173"]
