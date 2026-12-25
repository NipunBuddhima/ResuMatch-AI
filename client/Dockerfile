# =========================================
# Stage 1 - Build React Application
# =========================================

FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --include=dev

COPY . .

ARG VITE_API_URL=/api

ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build


# =========================================
# Stage 2 - Nginx Runtime
# =========================================

FROM nginx/nginx-unprivileged:1-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080