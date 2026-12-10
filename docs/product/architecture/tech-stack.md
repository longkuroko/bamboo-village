# Công nghệ theo lớp

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng · **[GĐ]** giả định

Nguyên tắc chọn: (1) TypeScript ở mọi lớp để 1 người + agent AI đọc/sửa được tất cả; (2) dịch vụ managed,
trả theo dùng, có gói miễn phí/rẻ cho giai đoạn đầu; (3) có đường thoát (Postgres chuẩn, S3 API chuẩn);
(4) không Kubernetes, không VM tự quản trước giai đoạn A4.

## 1. Bảng tổng hợp

| Lớp | Chọn | Lý do | Phương án thay thế | Từ giai đoạn |
|---|---|---|---|---|
| Ngôn ngữ / build | **TypeScript strict**, Vite, pnpm workspaces + **Turborepo** | Đã dùng ở MVP; một ngôn ngữ cho client/server/tool; Turborepo cache build/test theo package | npm workspaces (đơn giản hơn, không cache); Nx (nặng) | A1a |
| Shared game core (sim) | **`game-core` thuần TS, tất định**: tick nguyên 60/s, PRNG có seed (mulberry32/xoshiro128), cấm `Math.random/sin/cos/atan2/pow/exp` (ESLint), góc/hướng tính bằng vector/bảng tra; replay = header + lệnh theo tick | Chạy cùng mã trên trình duyệt, WebView, Worker → xác minh replay không cần viết lại | Rust → WASM (tất định mạnh, nhưng viết lại toàn bộ logic, khó cho agent sửa nhanh) | A1b |
| Content | JSON + schema **zod**; i18n `vi`/`en` JSON + hàm `t()` | Kiểm lỗi dữ liệu trong CI; dịch không đụng code | YAML; CMS (thừa) | A1a |
| Client web — render | **Canvas 2D tự viết** sau interface `Renderer`; **PixiJS v8** dự phòng (ADR-0002) | MVP 60 FPS/50 quái, ~300 KB; vẽ bằng code hợp Canvas path | Phaser (viết lại vòng lặp, +~1 MB [KC]); Godot/Unity web (nặng, kém trên iOS) | A0 |
| Client web — UI/âm thanh | HTML/CSS + SVG inline, Web Audio tổng hợp | Có sẵn, 0 KB asset | Framework UI (Preact) chỉ khi màn hình phức tạp (cửa hàng, hồ sơ) | A0 |
| Client mobile | **Capacitor** (ADR-0004) | Dùng lại 100% sim + renderer + UI; plugin IAP/ads/push có sẵn | React Native, Flutter, native — xem §3 | A3 |
| Backend API | **Cloudflare Workers + Hono** + zod validator | Serverless, stateless, scale tự động, không quản lý máy/disk; cùng nhà với Pages; chạy được `game-core` (V8) | Node/Fastify trên Cloud Run hoặc Fly.io (portable hơn, nhưng tự lo bộ nhớ/instance) | A2 |
| Xử lý nền / hàng đợi | **Cloudflare Queues** + Cron Triggers; consumer là Worker | Gom lô ghi DB, xác minh replay ngoài request; retry + dead-letter queue | BullMQ + Redis trên container; Cloud Tasks. Lối thoát nếu xác minh vượt giới hạn CPU Worker: Cloud Run Jobs chạy cùng `game-core` | A2 |
| Xác thực | **Tự làm**: tài khoản ẩn danh (secret băm SHA-256) + JWT ngắn hạn (`jose`); A3 liên kết **Sign in with Apple / Google** bằng ID token xác minh qua JWKS | Không thu dữ liệu cá nhân; không vendor; ~300 dòng mã | Firebase Auth, Supabase Auth, Better Auth (khi cần email/mật khẩu) | A2 |
| Database chính | **Neon Postgres** (khu vực Singapore [KC]) qua **Hyperdrive**; ORM **Drizzle** + migration SQL (ADR-0006) | Không trần 10 GB, ghi đồng thời thật, partition/index/replica đầy đủ, branch DB cho staging/PR, `pg_dump` mang đi đâu cũng được | Supabase Postgres; AWS RDS/Aurora (A4); **D1 bị loại làm DB chính** — §2 | A2 |
| Cache / BXH | **Upstash Redis** (sorted set, rate limit, idempotency) + **Cache API/KV** cho dữ liệu bất biến (ADR-0007) | `ZREVRANK` O(log n) cho "hạng của tôi"; serverless, gọi qua HTTP từ Worker | Durable Objects làm BXH; chỉ SQL + cache (đủ cho ≤ 10k DAU nhưng "hạng của tôi" O(n)) | A2 |
| Lưu trữ file | **Cloudflare R2** + lifecycle rule | Không phí egress [KC]; S3 API; xoá tự động theo tiền tố | AWS S3; Backblaze B2 | A2 |
| Analytics | A0: CF Web Analytics + bộ đếm sự kiện không cookie. A2: **Workers Analytics Engine** + lưu thô R2 (ADR-0009) | Rẻ, SQL được, không chạm DB chính, không cookie | PostHog Cloud (phễu/retention đẹp, nhưng đắt khi > vài chục triệu sự kiện/tháng [KC]); ClickHouse Cloud/BigQuery ở A4 | A0/A2 |
| Observability | **Sentry** (lỗi + release health web/Capacitor/Workers), Workers Logs + Logpush → R2, uptime check (Better Stack/UptimeRobot gói free), metric của Neon/Upstash | Managed, có source map, có SDK cho cả 3 nơi | Tự viết báo lỗi qua Worker (như `engineering/tech.md` §7) — rẻ nhưng tốn công tra cứu | A2 (A0 dùng bộ đếm `js_error`) |
| Remote config / feature flag | `GET /v1/config` đọc từ KV (sửa bằng script, có lịch sử trong git) | Kill switch, buộc cập nhật, bật/tắt tính năng theo nền tảng không cần phát hành | GrowthBook, ConfigCat | A2 |
| Chống bot | Cloudflare WAF + Rate Limiting binding [KC] + Turnstile (web) + App Attest/Play Integrity (mobile) | Có sẵn trong Cloudflare; không làm phiền người chơi | hCaptcha | A2/A3 |
| Thanh toán mobile | **RevenueCat** (StoreKit 2 + Play Billing) | Xác minh biên lai, hoàn tiền, webhook; miễn phí tới ngưỡng doanh thu [KC] | Tự tích hợp StoreKit/Play Billing + xác minh server (tốn công, dễ sai) | A3 |
| Quảng cáo | Web: SDK cổng (CrazyGames/Poki). Mobile: **AdMob** (+ mediation sau) | Chuẩn thị trường, plugin Capacitor có sẵn [KC] | AppLovin MAX, Unity Ads | A3 (web: khi lên cổng) |
| CI/CD | **GitHub Actions** + Turborepo cache; Wrangler deploy; Pages; `butler` (itch); **Fastlane** cho iOS/Android | Một nơi cho mọi pipeline; GitHub Environments có duyệt tay cho prod | Codemagic cho mobile (nếu phút macOS runner đắt [KC]) | A0→A3 |
| Hạ tầng như mã | `wrangler.jsonc` theo môi trường + script khởi tạo (`infra/`) | Đủ cho 1 người, ít khái niệm | OpenTofu/Terraform (provider Cloudflare, Neon, Upstash) khi > 3 môi trường hoặc có người thứ hai | A2 (OpenTofu ở A4) |
| Hosting web | Cloudflare Pages (preview mỗi nhánh) + itch.io + zip cho cổng | Miễn phí, CDN toàn cầu [KC] | Netlify, Vercel | A0 |

## 2. Đánh giá lại Cloudflare D1 (đề xuất cũ trong `engineering/tech.md` §3)

| Tiêu chí | D1 | Neon Postgres + Hyperdrive | Ảnh hưởng tới dự án |
|---|---|---|---|
| Dung lượng tối đa / DB | **10 GB** [KC] | Không trần thực tế (trả theo GB) | Run + save ở 100k DAU tăng ~2 GB/tháng → D1 cần chia nhiều DB sau vài tháng |
| Ghi đồng thời | **Một luồng mỗi DB**: truy vấn xử lý tuần tự, thông lượng ≈ 1 / thời gian truy vấn TB [KC] | MVCC, nhiều kết nối ghi song song | Spike nộp điểm lúc reset dồn vào một hàng đợi duy nhất; truy vấn chậm (báo cáo) chặn mọi ghi |
| Mở rộng | Thiết kế cho **nhiều DB nhỏ** (theo user/tenant); read replica qua Sessions API (beta) [KC] | Autoscale compute, read replica chung storage [KC] | BXH toàn cục không chia theo user được → phải tự sharding |
| Tính năng SQL | SQLite: không partition, ít kiểu dữ liệu, không `pg_stat_statements` | Partition, JSONB, index một phần, `pg_partman`, công cụ chẩn đoán | Cần partition + TTL để không phình DB |
| Sao lưu | Time Travel 30 ngày [KC] | PITR (độ dài theo gói [KC]) + `pg_dump` | Tương đương |
| Chi phí khởi điểm | Gần 0 (trong Workers Paid 5 USD) [KC] | ~5–20 USD/tháng [KC] | Chênh nhỏ so với ngân sách |
| Khoá nhà cung cấp | Chỉ chạy trên Cloudflare | Postgres chuẩn, chuyển RDS/Supabase bằng `pg_dump` | Cần đường thoát khi lớn |
| Mobile | Như nhau (đều qua API) | Như nhau | — |

**Quyết định: không dùng D1 làm DB chính; dùng Neon Postgres từ ngày đầu A2** (ADR-0006). Lý do quyết định:
trần 10 GB + ghi một luồng là đúng hai rủi ro chủ nhân yêu cầu tránh (đầy dung lượng, DB quá tải), và đổi DB khi
đã có dữ liệu tốn hơn nhiều so với 10–20 USD/tháng chênh lệch lúc đầu. Vẫn giữ **Workers, Queues, R2, KV,
Analytics Engine** của Cloudflare (không có giới hạn tương tự). Có thể dùng D1/KV cho dữ liệu cấu hình nhỏ ở edge
nếu cần, nhưng không cho dữ liệu người chơi.

## 3. Framework mobile

| Tiêu chí | **Capacitor (bọc web)** | React Native | Flutter | Native (Swift + Kotlin) |
|---|---|---|---|---|
| Dùng lại `game-core` TS | 100% | 100% (Hermes/JSC) — nhưng tất định chéo engine phải kiểm lại | Không (Dart) → 2 bản sim, xác minh replay vỡ | Không → 3 bản sim |
| Dùng lại renderer Canvas 2D + UI HTML/CSS | 100% | Không — viết lại UI; render qua react-native-skia | Không — viết lại toàn bộ | Không |
| Công sức tới bản đầu [GĐ] | 3–5 tuần (vỏ + plugin + store) | 3–4 tháng | 4–6 tháng | 6+ tháng × 2 |
| Hiệu năng cho game 2D ~200 thực thể | Tốt trên iOS (WKWebView, Canvas tăng tốc GPU); Android đời thấp phụ thuộc WebView → dự phòng PixiJS/WebGL | Tốt | Rất tốt | Tốt nhất |
| IAP / ads | Plugin RevenueCat, AdMob [KC] | Thư viện trưởng thành | Thư viện trưởng thành | Gốc |
| Rủi ro duyệt store | Thấp nếu asset **đóng gói trong app**, chơi offline, có giá trị riêng (Apple 4.2 cấm app chỉ bọc website [KC]); không tải mã thực thi từ xa (2.5.2 [KC]) | Thấp | Thấp | Thấp |
| Một codebase với web | Có | Một phần | Không | Không |

**Chọn Capacitor** (ADR-0004). Điều kiện xem lại: benchmark Vô tận 200 quái < 45 FPS trên Android tầm thấp
**sau khi** đã thay renderer bằng PixiJS/WebGL, hoặc store từ chối vì "web wrapper" sau 2 lần sửa.

## 4. Phiên bản/khu vực đề xuất [KC]
- Node ≥ 22 LTS cho tool/CI; TypeScript bản đang dùng ở MVP; Capacitor bản ổn định mới nhất khi bắt đầu A3.
- Neon và Upstash đặt khu vực **Singapore** (gần VN nhất); Worker bật Smart Placement để chạy gần DB [KC].
