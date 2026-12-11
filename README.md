# 🎋 Bamboo Village — Thủ Thành Làng Tre

Game thủ thành (tower defense) chơi trên trình duyệt, lấy cảm hứng từ làng quê và văn hoá dân gian Việt Nam:
xây luỹ tre để uốn đường quái, dựng chòi cung nỏ, máy bắn đá, trống đồng… để giữ làng qua những đêm trăng.
Phong cách hình ảnh tranh Đông Hồ. Định hướng: web trước, mobile sau.

> Repo chứa code game (thư mục gốc) và tài liệu kế hoạch (`docs/`).

## Tài liệu

| Thư mục | Nội dung |
|---|---|
| [`docs/product/business/`](docs/product/business/) | PRD, roadmap v1.0, cốt truyện, kế hoạch go-live |
| [`docs/product/releases/`](docs/product/releases/) | Kế hoạch release theo version: v1.0 → v2.0 (mobile) |
| [`docs/product/architecture/`](docs/product/architecture/) | Kiến trúc web + mobile + backend, kế hoạch mở rộng tải, ADR |
| [`docs/product/engineering/`](docs/product/engineering/) | Kỹ thuật v1.0, chiến lược kiểm thử |
| [`docs/it/`](docs/it/) | Requirement / status / QA theo từng version (`mvp/`, `v1.0/`) |

## Trạng thái

- **MVP demo:** xong (10/12/2026), tag `mvp-demo`.
- **v1.0 "Bản Đồng bằng":** đang lên kế hoạch, ra mắt dự kiến **7/1/2027** (itch.io + web).
- Kiến trúc dài hạn và các version sau: bản đề xuất, chờ duyệt.

## Phát triển

Bản hiện tại: **v1.0 đang làm** (4 màn vùng Đồng bằng, 3 độ khó). Đồ hoạ vẽ bằng code (Canvas 2D,
phong cách tranh Đông Hồ), âm thanh tổng hợp bằng Web Audio, font đóng gói kèm — không gọi mạng ngoài.

### Yêu cầu

- Node.js ≥ 20 (đã thử trên Node 24, npm 11)

### Chạy

```bash
npm install
npm run dev        # máy chủ phát triển Vite, mở địa chỉ in ra (mặc định http://localhost:5173)
npm run build      # kiểm tra kiểu (tsc --noEmit) + đóng gói vào dist/
npm run preview    # xem thử bản build trong dist/
npm run typecheck  # chỉ kiểm tra kiểu
npm test           # Vitest (tìm đường, save v1 → v2, độ khó, bản đồ, Esc, vị trí hướng dẫn)
npm run sim -- --level all --difficulty all --bot all --runs 50   # mô phỏng cân bằng headless
npm run check      # typecheck + test + build + check:art + mô phỏng smoke — phải xanh trước khi báo xong
npm run check:art  # bảng dung lượng ảnh minh hoạ, báo lỗi khi vượt trần (không cần mạng/trình duyệt)
ART_SRC=<thư mục PNG gốc> npm run make-art   # PNG gốc → WebP/JPG đúng cỡ, xoá dấu sao ✦, đặt vào public/
```

### Chạy bằng Docker (game + API + PostgreSQL)

Cần Docker Desktop (hoặc Docker Engine + Compose v2) và `make`. Gồm: `web` (game, nginx không root), `api` (đăng nhập + đồng bộ tiến trình, Node + Hono), `migrate` (chạy một lần trước `api`), `db` (PostgreSQL 16), `web-dev` (Vite, profile `dev`).

Chơi **Khách** không cần tài khoản (tiến trình lưu trong trình duyệt). **Đăng nhập** (email + mật khẩu) để tiến trình các màn đã mở khoá được lưu trên server và tự nạp lại ở lần sau hoặc trên thiết bị khác.

Lần đầu:

```bash
cp .env.example .env     # hoặc: make env
# Mở .env và ĐỔI cả 4 giá trị "DOI-TRUOC-KHI-DUNG" (Makefile từ chối chạy nếu còn giá trị mẫu). Lệnh sinh giá trị:
#   POSTGRES_PASSWORD, API_DB_PASSWORD, MIGRATOR_DB_PASSWORD:  openssl rand -hex 24
#   AUTH_SECRET:                                               openssl rand -hex 32
# Không commit .env.
make up                  # hoặc: docker compose up -d --build web api db
```

Mở http://localhost:8080 → menu chính → **Đăng nhập** → tab **Đăng ký**. `make up` tự chạy `migrate` (tạo vai trò + bảng) rồi mới bật `api`; chạy lại bao nhiêu lần cũng an toàn.

| Lệnh | Tác dụng |
|---|---|
| `make up` | Build và chạy `web` + `api` + `db` (và `migrate` một lần). Từ lần sau chỉ cần lệnh này |
| `make down` | Dừng và gỡ container, **giữ** dữ liệu Postgres |
| `make logs` | Xem log (Ctrl+C để thoát) |
| `make dev` | Máy chủ Vite có mount mã nguồn, `/api` được proxy sang `api` |
| `make psql` | Mở `psql` trong container `db` (kiểm kết nối Postgres, xem bảng `\dt auth.*` `\dt app.*`) |
| `make db-migrate` | Chạy lại `migrate` thủ công |
| `make reset-db` | **Xoá sạch** dữ liệu Postgres (gồm tài khoản) rồi tạo lại (hỏi xác nhận); sau đó `make up` |

Cổng (đổi trong `.env`):

| Dịch vụ | Địa chỉ | Biến |
|---|---|---|
| Game (bản build, nginx; `/api/` được proxy sang `api` cùng origin) | http://localhost:8080 | `WEB_PORT` |
| Game (dev, `make dev`) | http://localhost:5173 | `DEV_PORT` |
| PostgreSQL | `127.0.0.1:5432` (chỉ máy này, không lộ ra mạng) | `POSTGRES_PORT` |
| `api` | không mở ra máy chủ; chỉ truy cập qua `/api/` của web | — |

Mặc định `web` cũng chỉ nghe `127.0.0.1`; muốn thử bằng điện thoại cùng mạng LAN, đặt `WEB_BIND_ADDR=0.0.0.0`.

Kiểm Postgres đã kết nối: `make psql` rồi `\dt auth.*` (phải thấy `user`, `session`), hoặc `curl http://localhost:8080/api/v1/health` (trả `{"status":"ok"}` khi `api` nói chuyện được với DB). Nối bằng công cụ trên máy (DBeaver, TablePlus, `psql`…): host `127.0.0.1`, cổng `POSTGRES_PORT`, DB `POSTGRES_DB`, user `POSTGRES_USER`, mật khẩu `POSTGRES_PASSWORD` (superuser, chỉ để quản trị). `api` dùng vai trò riêng `ttlt_api` (không superuser, không DDL); `migrate` dùng `ttlt_migrator`. Từ container khác trong compose dùng host `db`, cổng 5432.

Ghi chú:

- Script trong `db/init/` chỉ chạy **một lần**, khi volume dữ liệu còn trống (chỉ tạo schema `app`). Bảng và vai trò đi qua `db/migrations/` + dịch vụ `migrate` (SQL thuần, chỉ tiến; sửa sai = thêm file migration mới, không sửa file đã chạy).
- Dữ liệu nằm trong volume Docker tên `ttlt-pgdata`, còn nguyên sau `make down`. Xoá hẳn: `make reset-db`, hoặc `docker compose down` rồi `docker volume rm ttlt-pgdata`. **Không khôi phục được.**
- Đổi `package.json`/`package-lock.json` khi đang dùng `make dev`: `docker compose --profile dev down` rồi `docker volume rm ttlt-dev-node-modules` và chạy lại `make dev` để cài lại thư viện.
- `SITE_URL` (canonical/og:url) có thể truyền khi build: `docker compose build --build-arg SITE_URL=https://… web`.
- Đổi `API_DB_PASSWORD`/`MIGRATOR_DB_PASSWORD` sau khi volume đã tạo: `make up` chạy lại `migrate`, nó đặt lại mật khẩu hai vai trò `ttlt_*` theo `.env`. Riêng mật khẩu superuser `POSTGRES_PASSWORD` không đổi theo (dùng `ALTER USER` trong `psql` hoặc `make reset-db`).
- Đổi `AUTH_SECRET` = mọi người đang đăng nhập bị đăng xuất (tiến trình trên server không mất).
- Chưa có: xác minh email, quên mật khẩu, xoá tài khoản (`REQUIRE_EMAIL_VERIFICATION` phải là `false`). Đây là bản chạy local.
- Chỉ server `api`: `cd server && npm ci && npm test` (test không cần Postgres).

### Ảnh minh hoạ ngoài (V1-ART)

- Ảnh nằm ở `public/art/<nhóm>/` (`menu`, `story`, `enemies`, `towers`, `map`) và `public/og/`; chỉ hiện bằng `<img>`/CSS ở lớp HTML, không vẽ vào canvas trận.
- Tên file: `<nhóm>-<id>-v<N>.webp` (chữ thường, không dấu, gạch ngang; OG là `.jpg`). Đổi ảnh = file mới tăng `-vN` + sửa `src/data/art.ts`, không ghi đè file đã deploy.
- Trần dung lượng (Bảng G, khai báo trong `src/data/art.ts`): nền menu 250 KB, tranh truyện 220 KB, chân dung quái 30 KB (boss 60 KB), OG 300 KB; tổng `public/art/` ≤ 1,9 MB, `dist/` ≤ 3 MB. `npm run check:art` kiểm.
- Tắt toàn bộ ảnh: cờ `externalArt` trong `src/data/features.ts` (game dùng bản vẽ bằng code, 0 request `/art/`). Giả lập lỗi tải: `?debug=1&artfail=all` hoặc `&artfail=enemy-rat,menu-bg`.
- Ảnh không thuộc giấy phép MIT của repo: xem `public/art/LICENSE-ART.md`.

Phát hành (chủ nhân chạy): `npm run deploy:preview`, `npm run deploy:prod`, `npm run itch:push` — xem
[`docs/RELEASE.md`](docs/RELEASE.md). Biến môi trường: sao chép `.env.example` thành `.env.local` (không commit).

Quy ước commit: commit nhỏ, message có mã AC (`feat(V1-DIFF-02): …`, `fix(V1-FIX-01): …`). Tag phát hành:
`web-v1.0.0-rc.N`, `web-v1.0.0`, `web-v1.0.x` (không xoá/di chuyển tag đã push).

`dist/` dùng đường dẫn tương đối (`base: './'`), có thể đặt ở bất kỳ thư mục con nào trên máy chủ tĩnh.

### Chế độ debug

Thêm `?debug=1` vào URL (ví dụ `http://localhost:5173/?debug=1`) để hiện bảng debug (bấm tiêu đề để
thu gọn):

- FPS hiện tại và trung bình 30 giây, số quái, số công trình
- **Mở khoá mọi màn**, **Mở Ác mộng**, chọn độ khó **Dễ / Thường / Ác mộng**
- **+500 tre**, **Hồi chiêu kỹ năng ngay**
- **Đặt lại cờ đã xem** (hướng dẫn, truyện, gợi ý), **Gây 1 lỗi JS thử**
- **Sinh 50 Chuột đồng** ở cửa rừng
- **Hạ toàn bộ quái**

### Điều khiển

| Phím | Tác dụng |
|---|---|
| 1–7 | Chọn Chòi cung nỏ / Máy bắn đá / Chòi trống đồng / Lò rèn lửa / Cọc nhọn / Hố chông / Luỹ tre |
| Chuột trái / chạm | Đặt công trình, chọn công trình để nâng cấp/bán |
| Chuột phải / Esc | Huỷ chọn, đóng bảng; Esc khi không chọn gì = tạm dừng |
| Q | Kỹ năng Mõ làng |
| F | Đổi tốc độ x1/x2 |
| P | Tạm dừng |

Tiến trình lưu trong `localStorage`, key `thu-thanh-lang-tre:save:v2` (màn đã mở, sao theo độ khó, độ khó đã
chọn, tắt tiếng, cờ đã xem). Save MVP (`…:save:v1`) được chuyển tự động lần đầu mở bản mới và được giữ lại.

### Cấu trúc

```
src/
  main.ts            ứng dụng: menu, chọn màn + độ khó, Thông tin, chuyển cảnh, debug panel
  data/              số liệu: tháp, quái, màn chơi (bản đồ + đợt), độ khó, cờ tính năng (features.ts),
                     credits, cấu hình chung, bảng màu
  game/              mô phỏng (game.ts), tìm đường (path.ts, grid.ts), hiệu ứng (fx.ts),
                     vẽ (render.ts, sprites.ts, terrain.ts)
  core/              âm thanh Web Audio, lưu tiến trình
  ui/                HUD/thanh xây dựng/bảng thông tin (game-screen.ts), hướng dẫn, cảnh nền menu
  styles.css, fonts.css
tests/               Vitest
scripts/             sim.ts (mô phỏng cân bằng), release.mjs (deploy Pages / push itch)
public/_headers      header cache cho Cloudflare Pages
```
