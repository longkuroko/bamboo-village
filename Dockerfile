# syntax=docker/dockerfile:1
# Đa tầng: deps -> build (đóng gói) -> runtime (nginx, không root) ; thêm tầng dev cho `web-dev`.

ARG NODE_VERSION=24
ARG NGINX_VERSION=1.28

# ---- deps: cài thư viện đúng theo package-lock.json -------------------------------------------
FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- dev: máy chủ Vite, mã nguồn được mount từ máy chủ (xem docker-compose.yml) ---------------
FROM deps AS dev
ENV NODE_ENV=development
# Vite ghi cache vào node_modules/.vite; npm ci chạy bằng root nên đổi chủ để user node ghi được.
RUN chown -R node:node /app/node_modules
EXPOSE 5173
USER node
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]

# ---- build: typecheck + vite build -> dist/ ----------------------------------------------------
FROM deps AS build
# SITE_URL tuỳ chọn (canonical/og:url); để trống cho bản chạy local.
ARG SITE_URL=""
ENV SITE_URL=${SITE_URL}
COPY . .
RUN npm run build

# ---- runtime: nginx không root (cổng 8080 trong container) -------------------------------------
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine AS runtime
COPY docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
