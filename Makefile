# Lối tắt Docker local. Chạy `make help` để xem danh sách.
COMPOSE  := docker compose
DB_VOLUME := ttlt-pgdata

.DEFAULT_GOAL := help
.PHONY: help env up down logs dev psql reset-db db-migrate

help: ## Liệt kê lệnh
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-11s %s\n", $$1, $$2}'

env: ## Tạo .env từ .env.example nếu chưa có
	@test -f .env && echo ".env đã có, giữ nguyên." || { cp .env.example .env && echo "Đã tạo .env — mở và đặt POSTGRES_PASSWORD trước khi 'make up'."; }

up: ## Build và chạy web + api + db nền (http://localhost:8080)
	@test -f .env || { echo "Chưa có .env — chạy 'make env' trước."; exit 1; }
	@! grep -qE '^(POSTGRES_PASSWORD|API_DB_PASSWORD|MIGRATOR_DB_PASSWORD|AUTH_SECRET)=DOI-TRUOC-KHI-DUNG' .env || { echo "Còn giá trị mẫu trong .env — đổi POSTGRES_PASSWORD, API_DB_PASSWORD, MIGRATOR_DB_PASSWORD, AUTH_SECRET (lệnh sinh ở README)."; exit 1; }
	$(COMPOSE) up -d --build web api db

down: ## Dừng và gỡ container (giữ dữ liệu Postgres)
	$(COMPOSE) --profile dev down

logs: ## Xem log (Ctrl+C để thoát)
	$(COMPOSE) --profile dev logs -f --tail=100

dev: ## Chạy máy chủ phát triển Vite có mount mã nguồn (http://localhost:5173)
	$(COMPOSE) --profile dev up --build web-dev

db-migrate: ## Chạy lại migrate (bootstrap vai trò + áp migration còn thiếu)
	$(COMPOSE) build api
	$(COMPOSE) run --rm migrate

psql: ## Mở psql trong container db
	$(COMPOSE) exec db sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

reset-db: ## XOÁ SẠCH dữ liệu Postgres rồi tạo lại (hỏi xác nhận)
	@printf 'CẢNH BÁO: xoá toàn bộ dữ liệu Postgres (volume $(DB_VOLUME)), không khôi phục được.\nGõ "xoa" để tiếp tục: ' && read ans && [ "$$ans" = "xoa" ] || { echo "Đã huỷ."; exit 1; }
	$(COMPOSE) rm -sf db
	docker volume rm $(DB_VOLUME)
	$(COMPOSE) up -d db
	$(MAKE) db-migrate
