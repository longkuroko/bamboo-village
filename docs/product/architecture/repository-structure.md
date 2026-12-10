# Cấu trúc repo code

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · Quyết định: ADR-0001
Repo code thật: `~/Projects/thu-thanh-lang-tre` (hiện là app Vite đơn, **chưa có commit**). Tài liệu này mô tả đích
và lộ trình chuyển — **không** áp dụng trước v1.0 (7/1/2027).

## 1. Cây thư mục đích

```
thu-thanh-lang-tre/
├── apps/
│   ├── web/                  # vỏ Vite cho domain/itch/cổng: index.html, main.ts, PWA, adapters web
│   └── mobile/               # vỏ Capacitor (A3): capacitor.config.ts, ios/, android/, fastlane/, adapters native
├── packages/
│   ├── game-core/            # sim tất định: grid, path, entities, waves, economy, skills, scoring, replay, rng
│   │   └── src/ … test/      #   KHÔNG DOM, KHÔNG I/O, không phụ thuộc package nào khác
│   ├── content/              # levels/*.json, enemies, towers, difficulty, story, i18n/{vi,en}.json, schema zod
│   ├── client/               # renderer/ (Renderer interface, canvas2d/, pixi/ sau này), ui/, audio/, input/
│   ├── platform/             # interface Save/Analytics/Ads/Iap/Auth + bản cài web dùng chung
│   ├── api-contract/         # schema zod request/response /v1, sinh OpenAPI; dùng chung client + server (A2)
│   ├── api-client/           # fetch có kiểu, retry + jitter, hàng đợi offline (A2)
│   └── config/               # tsconfig gốc, eslint (gồm luật cấm cho game-core), vitest preset
├── services/
│   ├── api/                  # Cloudflare Worker (Hono): routes/, middleware/ (auth, rate limit), wrangler.jsonc
│   ├── workers/              # consumer runs, verify; cron (chốt BXH, partition, dọn dẹp, backup trigger)
│   └── db/                   # schema Drizzle, migrations/*.sql, seed staging
├── tools/                    # balance-bot, sim-batch, export-sprites, bench, loadtest (k6), rebuild-leaderboards
├── infra/                    # README (tài nguyên, tên secret), script khởi tạo Neon/Upstash/R2 lifecycle
├── docs/                     # runbooks/, releases/ (manifest version business ↔ version thành phần)
├── .github/workflows/        # ci.yml, deploy-web.yml, deploy-backend.yml, mobile.yml, nightly.yml, backup.yml
├── .changeset/               # ghi thay đổi theo thành phần
├── package.json  pnpm-workspace.yaml  turbo.json
```
Tên package: `@ttlt/game-core`, `@ttlt/content`… (tất cả `private: true`, không publish npm).

## 2. Quy tắc phụ thuộc (kiểm bằng `dependency-cruiser` hoặc `eslint-plugin-boundaries` trong CI)
```
game-core   ← (không phụ thuộc ai)
content     → game-core (chỉ import type)
client      → game-core, content, platform
platform    → (không phụ thuộc client)
api-contract→ (chỉ zod)
api-client  → api-contract
apps/*      → client, platform, api-client, content
services/*  → game-core, content, api-contract, db     ✗ KHÔNG BAO GIỜ import client/apps
tools       → game-core, content (+ client cho export-sprites)
```
Luật riêng `game-core`: không `window/document/localStorage/fetch/Date.now/performance`, không
`Math.random/sin/cos/tan/atan2/pow/exp/log` (ESLint `no-restricted-*`); thời gian = số tick nguyên.

## 3. Quy ước
| Mục | Quy ước |
|---|---|
| File/thư mục | `kebab-case.ts`; test cạnh mã `*.test.ts`; một module một trách nhiệm |
| Mã định danh | Kiểu `PascalCase`, hàm/biến `camelCase`, hằng `UPPER_SNAKE`; ID nội dung `r1-l3`, khoá i18n `level.r1l3.name` |
| API | `/v1/<danh-từ-số-nhiều>`, JSON `snake_case`, lỗi `{ error: { code, message } }` |
| Commit | Conventional Commits: `feat(game-core): …`, `fix(web): …` |
| Nhánh | Trunk-based: `main` luôn deploy được (→ staging); nhánh ngắn `feat/…`, `fix/…` ≤ 3 ngày; tính năng dở dang sau feature flag. Chỉ mobile có `hotfix/mobile-X.Y` |

## 4. Versioning
| Thành phần | Phiên bản | Tag | Ghi chú |
|---|---|---|---|
| Web (mọi đích build) | SemVer | `web-v1.1.0` | Thường trùng số version business |
| Mobile | SemVer + build number | `mobile-v1.0.0` | iOS + Android chung số |
| Backend (api + workers + migration) | SemVer | `api-v1.3.0` | Triển khai cùng nhau; URL major `/v1` độc lập với số này |
| Luật game | Số nguyên `SIM_VERSION` trong `game-core` | — | Tăng khi đổi luật/số liệu ảnh hưởng điểm → BXH kỳ mới |
| Save | `schemaVersion` số nguyên | — | Có migrate cho mọi bước |
| Version business | do orion đặt (v1.1, v2.0…) | — | `docs/releases/v2.0.md` liệt kê `web-v…`, `api-v…`, `mobile-v…`, `SIM_VERSION` cần có |
Changesets sinh changelog theo thành phần; tag tạo bởi workflow release (chủ nhân bấm duyệt).

## 5. Lộ trình chuyển từ MVP (không làm trễ v1.0)
| Bước | Khi nào | Việc | Công [GĐ] | Ràng buộc |
|---|---|---|---|---|
| **B0** | Trong v1.0 (tới 30/12) | Chỉ các việc rẻ V1–V5 ở `README.md` (RNG có seed trong `game.ts`, giữ `src/game` không DOM, save `schemaVersion`, `app_version` trong analytics, commit baseline) | ≤ 1 ngày | Không đổi cấu trúc thư mục, không thêm dependency lớn; bỏ được toàn bộ nếu trễ |
| **B1** | Tuần đầu sau 7/1 | Chuyển sang pnpm workspace: `git mv` toàn bộ app vào `apps/web/` **không sửa mã**; thêm `packages/config`, `turbo.json`, CI typecheck + build + test qua Turborepo | 1–2 ngày | Build/đầu ra giống hệt trước (so hash `dist` hoặc chơi thử) |
| **B2** (A1a) | Song song v1.1 | Tách `packages/content` (data + story) và **i18n**; `packages/platform` (Save/Analytics adapter, đích `crazygames`); interface `Renderer` trong `packages/client` (di chuyển `render.ts`, `sprites.ts`, `terrain.ts`, `fx.ts`, `ui/*`, `audio.ts`) | 1–1,5 tuần | Mỗi lần tách một package = một PR, game chơi được sau mỗi PR |
| **B3** (A1b) | Trước Vô tận có xếp hạng / trước A2 | Tách `packages/game-core` từ `game.ts`, `path.ts`, `grid.ts` + kiểu dữ liệu; event bus thay gọi `this.fx.*` trực tiếp (~40 chỗ); thay `Math.atan2` trong logic bằng phép vector; lệnh có tick; ghi/chạy replay; `stateHash`; test tất định chéo Node ↔ Chromium ↔ WebKit (Playwright) trên 50 seed | 1,5–2 tuần | Chạy lại bộ mô phỏng cân bằng trước/sau: kết quả thống kê không lệch quá ±2% |
| **B4** (A2) | Trước bản bật BXH | `services/api`, `services/workers`, `services/db`, `packages/api-contract`, `packages/api-client`; môi trường staging | 3–4 tuần | Backend tắt bằng flag tới khi qua QA |
| **B5** (A3) | Trước bản mobile | `apps/mobile` + adapter native + Fastlane | 3–5 tuần | |
Nguyên tắc: strangler — luôn phát hành được giữa các bước; không có nhánh dài hạn "refactor".
