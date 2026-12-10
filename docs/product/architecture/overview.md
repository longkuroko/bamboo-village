# Tổng quan kiến trúc

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng · **[GĐ]** giả định

## 1. Sơ đồ khối (kiến trúc đích, giai đoạn A2 + A3)

```mermaid
flowchart LR
  subgraph Clients["Client (TypeScript, chung ~95% mã)"]
    WEB["apps/web<br/>domain · itch · CrazyGames/Poki"]
    MOB["apps/mobile<br/>Capacitor iOS/Android"]
    CL["packages/client<br/>Canvas 2D · UI HTML/CSS · Web Audio"]
    CORE["packages/game-core<br/>sim tất định + replay"]
    CON["packages/content<br/>JSON + i18n"]
    WEB --> CL
    MOB --> CL
    CL --> CORE
    CL --> CON
  end

  subgraph Edge["Cloudflare (edge)"]
    PAGES["Pages<br/>static web"]
    API["Worker API /v1<br/>Hono + zod"]
    CACHE["Cache API / KV<br/>cấu hình ngày, top-100, remote config"]
    RL["Rate limit + WAF + Turnstile"]
    Q1[["Queue: runs"]]
    Q2[["Queue: verify"]]
    WK["Worker nền<br/>ghi lô · xác minh replay · cron"]
    AE[("Analytics Engine")]
    R2[("R2<br/>replay · backup · log · analytics thô")]
  end

  subgraph Data["Dữ liệu (managed)"]
    HD["Hyperdrive<br/>connection pool"]
    PG[("Neon Postgres<br/>Singapore")]
    RD[("Upstash Redis<br/>sorted set BXH")]
  end

  EXT["Sentry · RevenueCat · AdMob · Apple/Google ID"]

  WEB -. tải tĩnh .-> PAGES
  CL -- HTTPS /v1 --> RL --> API
  API --> CACHE
  API --> RD
  API --> HD --> PG
  API --> Q1 --> WK
  WK --> Q2 --> WK
  WK --> HD
  WK --> RD
  API --> R2
  WK --> R2
  API --> AE
  MOB -.-> EXT
  EXT -. webhook .-> API
```

## 2. Thành phần

| Thành phần | Trách nhiệm | Stateless? | Giai đoạn |
|---|---|---|---|
| `game-core` | Luật chơi, tìm đường, đợt quái, kinh tế, kỹ năng, chấm điểm, `stateHash`, ghi/chạy replay. Không DOM, không I/O | — (thư viện) | A1b |
| `content` | Dữ liệu màn/quái/tháp/độ khó/thoại, chuỗi i18n, schema zod, script `content:check` | — | A1a |
| `client` | Renderer Canvas 2D (sau interface `Renderer`), UI HTML/CSS, Web Audio, input, nội suy giữa 2 tick | — | A1a |
| `platform` | Adapter: `Save`, `Analytics`, `Ads`, `Iap`, `Auth`, `Share` — mỗi nền tảng một bản cài | — | A1a/A3 |
| `apps/web` | Vỏ web: chọn adapter theo `VITE_PLATFORM=web\|itch\|crazygames\|poki`, PWA (chỉ domain) | — | A0→A1a |
| `apps/mobile` | Vỏ Capacitor: plugin native (IAP, ads, secure storage, push, Sign in with Apple/Google) | — | A3 |
| Worker API | REST `/v1`: xác thực, kiểm tra đầu vào, rate limit, đọc cache/Redis/Postgres, đẩy hàng đợi | Có | A2 |
| Worker nền | Consumer `runs` (gom lô ghi Postgres + ZADD Redis), consumer `verify` (chạy lại replay), cron (chốt BXH ngày, dọn dữ liệu, tạo partition) | Có | A2 |
| Neon Postgres | Nguồn sự thật: player, identity, save, run, best_score, snapshot BXH, entitlement | Không (managed) | A2 |
| Upstash Redis | BXH (ZSET), rate limit theo player, khoá idempotency. **Dựng lại được từ Postgres** | Không (managed, mất được) | A2 |
| R2 | Replay, sao lưu `pg_dump`, log đẩy ra, analytics thô — đều có lifecycle | — | A2 |
| Analytics Engine | Sự kiện chơi + số đo vận hành; truy vấn SQL | — | A2 |

## 3. Mô hình dữ liệu chính (Postgres)

| Bảng | Khoá / chỉ mục | Kích thước dòng [GĐ] | Giữ bao lâu |
|---|---|---|---|
| `players(id uuidv7, created_at, last_seen_date, display_name_id, flags)` | PK `id` | ~0,3 KB | Xoá player ẩn danh không hoạt động > 13 tháng, không có identity/mua hàng |
| `identities(provider, subject, player_id)` | PK `(provider, subject)`, idx `player_id` | ~0,2 KB | theo player |
| `credentials(player_id, secret_hash, rotated_at)` | PK `player_id` | 0,1 KB | theo player |
| `saves(player_id, version int, schema_version, data jsonb ≤ 16 KB, updated_at)` | PK `player_id` | 1–4 KB (TOAST nén) | theo player; 1 dòng/người, ghi đè |
| `runs(id uuidv7, player_id, board_id, period_key, mode, sim_version, client_version, claimed_score, verified_score, status, replay_key, created_at)` | **phân vùng theo tháng** `created_at`; idx `(board_id, player_id)`, `(status, created_at)` | ~0,3 KB kèm index | **90 ngày** → `DROP PARTITION` |
| `best_scores(board_id, player_id, score, run_id, verified, achieved_at)` | PK `(board_id, player_id)`; idx `(board_id, score DESC)` | ~0,1 KB | BXH ngày/tuần: 35 ngày; mọi thời đại: mãi |
| `leaderboard_snapshots(board_id, rank, player_id, score)` | PK `(board_id, rank)` | top 100/board | mãi (nhỏ) |
| `daily_challenges(date_key, seed, config jsonb)` | PK `date_key` | ~1 KB | mãi |
| `entitlements(player_id, sku, source, granted_at, revoked_at)` | PK `(player_id, sku)` | ~0,1 KB | mãi (nghĩa vụ mua hàng) |
| `transfer_codes(code, player_id, expires_at)` | PK `code` | — | 24 h (cron xoá) |

Không có bảng sự kiện analytics, không có bảng log, không lưu replay trong DB (chỉ `replay_key` trỏ R2).

## 4. Luồng dữ liệu chính

### 4.1 Chơi offline (mọi giai đoạn)
1. Web: tải `index.html` (no-cache) + asset có hash (cache 1 năm) từ Pages/itch. Mobile: asset đóng gói trong app.
2. `game-core` chạy cục bộ ở 60 tick/s; client vẽ và nội suy. Không gọi mạng trong trận.
3. Save qua `SaveAdapter` (localStorage / SDK cổng / Capacitor Preferences). Sự kiện analytics vào hàng đợi
   cục bộ (tối đa 500 sự kiện, bỏ cũ nhất khi đầy) và gửi khi có mạng.
4. Mất mạng giữa chừng: không ảnh hưởng. Backend sập: chỉ BXH/đồng bộ hiện "tạm thời không khả dụng".

### 4.2 Đồng bộ tiến trình (A2)
1. Tài khoản tạo **lười**: chỉ khi người chơi dùng tính năng online đầu tiên → `POST /v1/players` (web kèm
   Turnstile; mobile kèm App Attest/Play Integrity ở A3) → nhận `player_id` + secret 32 byte (lưu cục bộ;
   server chỉ giữ hash).
2. `POST /v1/auth/token` đổi secret → JWT 1 giờ.
3. `PUT /v1/save` với `If-Match: <version>` lúc kết thúc màn / app vào nền, tối đa 1 lần/phút. Server ghi
   trực tiếp (1 dòng, nhỏ). `409` → client gộp: tiến trình đơn điệu (sao = max, màn mở = max, cài đặt = bản mới
   nhất) rồi gửi lại. Tài sản trả tiền **không** nằm trong save — lấy từ `entitlements`.
4. Chuyển máy: mã 8 ký tự hạn 24 h (web) hoặc đăng nhập Apple/Google liên kết `identities` (A3).

### 4.3 Nộp điểm / replay (A2)
```
client ──POST /v1/runs {runId, board, header, replay(gzip ≤ 64 KB)}──▶ Worker API
   ├─ kiểm: JWT, rate limit, kích thước, sim_version hợp lệ, period_key đúng, hợp lý (tick ≈ thời gian, ≤ N lệnh/s)
   ├─ idempotent: runId đã thấy → trả kết quả cũ
   ├─ nếu là kỷ lục cá nhân hoặc lọt top-N ước tính (ZCOUNT) hoặc rơi vào mẫu 5% → PUT replay lên R2
   ├─ send Queue "runs" (chỉ metadata + replay_key, không gửi thân replay)
   └─ 202 {provisionalRank}
Queue "runs" (lô ≤ 100, chờ ≤ 5 s) → 1 lệnh INSERT nhiều dòng vào runs + UPSERT best_scores
   ├─ chưa cần xác minh → ZADD GT lb:<board> (đánh dấu "chưa xác minh")
   └─ cần xác minh → Queue "verify"
Queue "verify" (song song có giới hạn) → tải replay từ R2 → game-core chạy lại → so điểm + stateHash
   ├─ khớp → verified, ZADD GT lb:<board>
   └─ lệch → rejected, ZREM, cộng điểm nghi vấn cho player (shadow_ban khi vượt ngưỡng)
```

### 4.4 Bảng xếp hạng (A2)
- `GET /v1/leaderboards/:board/top` → edge cache 15–30 s; khi hụt cache đọc `ZREVRANGE 0 99` từ Redis.
- `GET /v1/leaderboards/:board/me` → `ZREVRANK` + `ZSCORE` (O(log n)), không cache dùng chung.
- Board có khoá theo kỳ: `lb:daily:2027-03-01`, `lb:weekly:2027-W09`, `lb:all:endless`. Khoá ngày/tuần có
  `EXPIRE` 8/35 ngày → không có "job reset". Cron 00:05 (UTC+7) chốt top 100 kỳ trước vào `leaderboard_snapshots`.
- Redis mất dữ liệu → script `rebuild-leaderboards` nạp lại từ `best_scores`.

### 4.5 Analytics (A0 → A2)
- A0: Cloudflare Web Analytics (trang) + bộ đếm sự kiện không cookie (theo `engineering/tech.md` v1.0 gọn).
- A2: client gom lô (≤ 50 sự kiện hoặc 60 s, `sendBeacon` khi ẩn trang) → `POST /v1/events` → Worker kiểm schema,
  lấy mẫu nếu cần → `writeDataPoint` vào Analytics Engine (không chờ) → tuỳ chọn đẩy Queue → R2 NDJSON gzip theo giờ.
- Lỗi: Sentry SDK (web, Capacitor, Workers) có tỉ lệ lấy mẫu + hạn mức. **Không bao giờ ghi sự kiện vào Postgres.**

### 4.6 Thử thách mỗi ngày "Lệnh làng" (A2)
1. Cron 23:55 tạo `daily_challenges(date_key, seed = HMAC(secret, date_key), config)` cho ngày mai (đề xuất C7).
2. Tại giờ reset, `GET /v1/daily/:date` trả cấu hình; header `Cache-Control: public, max-age=86400, immutable`
   → cả triệu lượt mở game lúc reset chỉ chạm Postgres 1 lần/điểm edge.
3. Client lưu cấu hình ngày vào máy → chơi offline cả ngày; nộp run như 4.3 với `period_key = date_key`.
4. Không có mạng/chưa tải cấu hình: chơi "luyện tập" từ seed cục bộ, không xếp hạng.
5. Chống dồn tải: client nộp run lỗi mạng sẽ thử lại với jitter 0–120 s; thông báo đẩy (A3) rải trong 30 phút.

### 4.7 Mua hàng / quảng cáo (A3+, sau tham vấn pháp lý)
- Mobile IAP: StoreKit / Play Billing qua RevenueCat SDK → RevenueCat xác minh biên lai → webhook
  `POST /v1/webhooks/revenuecat` (kiểm chữ ký) → `entitlements` → client `GET /v1/entitlements`. Không có A2:
  dùng quyền lợi trực tiếp từ RevenueCat SDK (không dùng chéo web).
- Quảng cáo thưởng: cổng web dùng SDK cổng; mobile dùng AdMob (+ UMP consent, ATT trên iOS). Thưởng chỉ là vật
  phẩm trang trí/tài nguyên chế độ thường; **bị vô hiệu trong chế độ xếp hạng** (game-core từ chối lệnh "hồi sinh"
  khi `mode.ranked`).
- Theo PRD: không bán sức mạnh → không cần server-authoritative economy cho trận đấu.
