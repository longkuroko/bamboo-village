# Khả năng mở rộng — giai đoạn tải

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng · **[GĐ]** giả định

## 1. Giả định mỗi người chơi hoạt động/ngày (DAU) [GĐ]
| Hạng mục | Giá trị | Ghi chú |
|---|---|---|
| Request API (gồm cả lượt trúng edge cache) | ~25 | config 2, cấu hình ngày 1, xem BXH 6, nộp run 1,5, sync save 3, lô analytics 8, token 1… |
| Run có xếp hạng (Vô tận + Lệnh làng) | 1,5 | Run chiến dịch không lưu server, chỉ analytics |
| Dòng ghi Postgres | ~6 | run 1,5 + best_score 0,5 + save 3 + player `last_seen` 1 |
| Sự kiện analytics | ~100 | Không vào Postgres |
| Replay | 2–4 KB gzip; chỉ lưu ~30% run (kỷ lục cá nhân, top-N, mẫu 5%) | |
| Người chơi mới/tháng | ~3 × DAU | web casual retention thấp; tài khoản tạo **lười** nên ít hơn số lượt chơi |
| Giờ cao điểm | 12% lưu lượng ngày trong 1 giờ (20–22h VN), đột biến phút ×2 | → đỉnh req/s ≈ **DAU / 600** |

## 2. Bảng giai đoạn

| | **S0** | **S1** | **S2** | **S3** |
|---|---|---|---|---|
| Quy mô | bất kỳ, chưa backend | ≤ 10k DAU | ≤ 100k DAU | ≤ 1M DAU |
| Người chơi đồng thời đỉnh [GĐ] | — | ~600 | ~6k | ~60k |
| Request/giây đỉnh (API) | 0 (chỉ static CDN) | ~17 | ~170 (+~100 đọc hạng lúc reset) | ~1,7k |
| Ghi Postgres/giây | 0 | TB 0,7 · đỉnh ~4 | TB 7 · đỉnh ~40 | TB 70 · đỉnh ~400 (gom lô → ~10–40 câu lệnh/s) |
| Sự kiện analytics/ngày | ≤ quota bộ đếm | 1M | 10M | 100M |
| Postgres tăng/tháng | 0 | ~0,2 GB | ~2 GB (ổn định ~8 GB nhờ TTL run 90 ngày) | ~20 GB (ổn định ~70 GB) |
| R2 tăng/tháng (replay) | 0 | ~0,5 GB | ~5 GB | ~55 GB (lifecycle 30 ngày → ổn định ≈ 1 tháng) |
| Redis bộ nhớ | — | < 25 MB | < 250 MB | ~1–2 GB |
| Kiến trúc | **A0** Pages + itch + bộ đếm sự kiện | **A2** cơ bản: 1 Neon primary (0,25–1 CU tự co giãn), 1 Upstash DB, 2 queue, AE | A2 + **A4 bước 1**: Neon autoscale tới 4 CU + 1 read replica (lịch sử BXH, admin, báo cáo); Upstash gói cố định; tăng song song consumer verify; Sentry lấy mẫu | **A4 bước 2**: Postgres 4–8 CU + 2 replica hoặc chuyển Aurora/RDS có reserved; Redis gói lớn; kho analytics riêng (ClickHouse/BigQuery) hoặc lấy mẫu AE; xác minh replay chuyển batch job; push rải đều; cân nhắc thuê người trực |
| Chi phí/tháng [KC] | ~0 USD (+ domain ~10–15 USD/năm) | **~25–40 USD** (Workers 5 + Neon ~19 + Upstash 0–10 + R2 ~1; Sentry/uptime free) | **~200–450 USD** | **~1,5–3k USD** |
| Giới hạn đã biết | Quota bộ đếm sự kiện miễn phí [KC]; không đo retention | Neon nhỏ: ít kết nối trực tiếp → bắt buộc qua Hyperdrive | Upstash trả theo lệnh sẽ đắt hơn gói cố định từ ~vài chục triệu lệnh/tháng [KC] | Workers CPU cho verify, AE quá hạn mức, R2 class-A ops [KC] |

### Ngưỡng kích hoạt chuyển giai đoạn (cái nào tới trước)
| Ngưỡng | Đo ở đâu | Hành động |
|---|---|---|
| DAU trung bình 7 ngày > 70% trần giai đoạn | AE | Lên kế hoạch giai đoạn sau (2–4 tuần trước khi chạm trần) |
| Postgres CPU > 60% trong giờ cao điểm 3 ngày liền, hoặc kết nối > 70% giới hạn | Neon metrics | Tăng CU tối đa → thêm read replica → rà `pg_stat_statements` |
| p95 API > 300 ms (trừ `/runs` 202) 3 ngày liền | Workers analytics/Sentry | Tìm truy vấn chậm, thêm cache |
| Dung lượng Postgres > 70% ngân sách lưu trữ đặt ra | Neon | Rút TTL, kiểm partition đã drop, nâng gói |
| Redis bộ nhớ > 70% gói | Upstash | Nâng gói; kiểm EXPIRE của khoá kỳ |
| Tuổi message cũ nhất của queue > 2 phút lúc cao điểm | Queues metrics | Tăng `max_concurrency`, giảm tỉ lệ verify ngẫu nhiên |
| Chi phí tháng > 80% trần chủ nhân duyệt (câu C4) | Billing alert | Bật lấy mẫu analytics, giảm verify, xem lại gói |
| Quota bộ đếm sự kiện A0 > 80% | Dashboard dịch vụ | Lấy mẫu sự kiện hoặc kéo A2 sớm (chỉ phần analytics) |

## 3. Điểm nóng

### 3.1 Ghi điểm/replay dồn lúc reset Lệnh làng
Kịch bản [GĐ] ở S2: 30% DAU chơi Lệnh làng, 1,3 lần → ~40k run/ngày; 10% dồn trong 10 phút quanh reset (người
chơi gấp trước hạn + thông báo ngày mới) → ~7 run/s TB, đỉnh ~20 run/s; cùng lúc ~20% DAU mở BXH → ~100 req/s đọc hạng.
- **Cấu hình ngày**: endpoint bất biến, edge cache 24 h → tải đọc DB lúc reset ≈ 0.
- **Nộp run**: Worker chỉ kiểm rẻ (< 5 ms CPU) + PUT R2 khi cần + `send` queue → 202. Không chạm Postgres trong request.
- **Consumer `runs`**: lô 100 / 5 s → 1 `INSERT … VALUES (…×100) ON CONFLICT DO NOTHING` + 1 `UPSERT` best_scores.
  20 run/s ⇒ < 1 câu lệnh/s vào Postgres.
- **Xác minh**: queue riêng, `max_concurrency` cố định (vd 5) → spike chỉ làm tăng độ trễ xác minh (phút), không
  tăng tải DB/CPU tức thời. Điểm hiện "chờ xác minh" trong lúc đó.
- **Không có job reset**: khoá Redis theo kỳ + `EXPIRE`; chốt top 100 lúc 00:05 là 1 lệnh `ZREVRANGE`.
- **Chọn giờ reset** 00:00 UTC+7 nhưng thông báo đẩy rải 30 phút; client thử lại có jitter 0–120 s.

### 3.2 Bảng xếp hạng: Redis sorted set vs SQL
| | Redis ZSET (chọn) | SQL (`best_scores` + index `(board_id, score DESC)`) |
|---|---|---|
| Top 100 | `ZREVRANGE` O(log n + 100) | Index scan 100 dòng — nhanh |
| Hạng của tôi | `ZREVRANK` **O(log n)** | `COUNT(*) WHERE score > x` **O(n)** — 100k dòng × 100 req/s lúc reset = quá tải |
| Ghi | `ZADD GT` O(log n), chỉ nhận điểm cao hơn | UPSERT + cập nhật index |
| Bền vững | Không cần: dựng lại từ `best_scores` | Nguồn sự thật |
| Bộ nhớ | ~100 B/thành viên [GĐ] → 1M người ≈ 100 MB | Trên disk |
Quyết định: Postgres là nguồn sự thật, Redis là lớp phục vụ, top-100 cache edge 15–30 s (ADR-0007). Ở S1 nếu muốn
bớt một nhà cung cấp, chấp nhận được SQL + cache, nhưng "hạng của tôi" phải đổi thành ước lượng theo histogram —
không khuyến nghị.

### 3.3 Đồng bộ save
- 1 dòng/người, ghi đè, `jsonb ≤ 16 KB` (vượt → 413). Optimistic concurrency bằng `version`.
- Client debounce: chỉ gửi lúc kết thúc màn / app vào nền, ≤ 1 lần/phút; rate limit server 10 lần/giờ/player.
- S2: ~300k ghi/ngày ≈ 3,5/s TB — nhỏ; ghi trực tiếp (không qua queue) vì người chơi cần xác nhận.
- Không lưu lịch sử save trong DB; giữ 1 bản "trước khi gộp xung đột" trong cột `prev_data` để cứu khi gộp sai.

### 3.4 Sự kiện analytics
- 100M sự kiện/ngày ở S3 — nếu ghi Postgres sẽ là thứ duy nhất làm sập DB. Vì vậy **cấm** về kiến trúc: không có
  bảng sự kiện; endpoint `/v1/events` không có quyền DB (binding không được cấp).
- Client gom lô 50 sự kiện/60 s → ~8 request/DAU/ngày; Worker ghi AE không chờ. AE tự lấy mẫu khi lượng lớn [KC].
- Chi phí AE vượt hạn mức [KC] ở S2 ~40–80 USD/tháng; S3 chuyển sang lấy mẫu phía client (vd 20% sự kiện chi
  tiết, 100% sự kiện phễu chính) hoặc kho riêng.

## 4. Điểm lỗi đơn lẻ và cách giảm
| Thành phần | Khi lỗi | Giảm thiểu |
|---|---|---|
| Cloudflare (toàn bộ) | Mất web domain + API | itch.io/cổng/app vẫn chơi được (asset không ở Cloudflare); game offline-first |
| Neon primary | Không ghi save/run | Run vẫn vào queue (giữ tới 4 ngày [KC]) rồi ghi bù; save giữ cục bộ; BXH vẫn đọc Redis |
| Upstash Redis | Không xem hạng | Fallback top-100 từ `leaderboard_snapshots`/SQL có cache; dựng lại ZSET |
| Queue consumer lỗi lặp | Message vào DLQ | Cảnh báo DLQ > 0; script phát lại |
