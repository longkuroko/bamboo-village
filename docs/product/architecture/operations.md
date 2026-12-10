# Vận hành

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng · **[GĐ]** giả định
Áp dụng từ A2 (A0 chỉ cần mục 7 phần "A0" và runbook R1).

## 1. Chống OOM
Workers có giới hạn bộ nhớ ~128 MB mỗi isolate và giới hạn CPU theo cấu hình [KC] — vượt thì request/message
bị huỷ, **không làm sập dịch vụ khác**. Mục tiêu: không bao giờ chạm giới hạn trong vận hành bình thường.
| Biện pháp | Chi tiết |
|---|---|
| Giới hạn kích thước đầu vào | Body request ≤ 64 KB (`/runs`), 16 KB (`/save`), 32 KB (`/events`); kiểm `Content-Length` **trước** khi đọc body |
| Giải nén có trần | Replay gzip giải nén qua `DecompressionStream`, đếm byte, huỷ khi > 256 KB (chống bom nén) |
| Replay dạng lệnh, chạy dạng luồng | Replay = header + danh sách lệnh (varint delta-tick) — đọc tuần tự, không dựng mảng trạng thái theo tick; `stateHash` gộp dồn mỗi 60 tick → bộ nhớ O(1) theo độ dài trận |
| Trần mô phỏng | Dừng xác minh khi tick > `maxTicks(mode)` hoặc số thực thể > trần của `game-core`; vượt → `needs_review`, không retry vô hạn |
| Worker xác minh tách riêng | Queue `verify` có consumer riêng, `max_batch_size` 1–5, `max_concurrency` cố định, `cpu_ms` giới hạn [KC]; API không bao giờ chạy sim |
| Không cache vô hạn trong isolate | Biến toàn cục chỉ giữ dữ liệu bất biến nhỏ (content, khoá JWKS); Map/LRU có trần số phần tử |
| Truy vấn phân trang | Mọi truy vấn trả danh sách có `LIMIT` (≤ 100); script admin/xuất dữ liệu dùng cursor, không `SELECT *` toàn bảng |
| Client | Giới hạn hạt hiệu ứng (pool cố định), hàng đợi analytics cục bộ ≤ 500, dọn listener khi đổi màn; test bộ nhớ 30 phút Vô tận trên máy yếu |
| Nếu sau này chạy container (lối thoát) | Đặt giới hạn bộ nhớ container, `--max-old-space-size` = 75% giới hạn, auto-restart + cảnh báo khi > 80% |

## 2. Chống đầy disk
Không có disk tự quản. Thứ "đầy" được là dung lượng Postgres, Redis, R2 và hạn mức log — mỗi thứ có TTL.
| Dữ liệu | Nơi | Chính sách |
|---|---|---|
| Log ứng dụng | Workers Logs (giữ vài ngày [KC]) + Logpush → R2 `logs/` | Log JSON có cấu trúc, **không log body/token**; info lấy mẫu 10%, warn/error 100%; R2 lifecycle xoá sau **30 ngày** |
| Replay | R2 `replays/<board>/<runId>` | Lifecycle **30 ngày**; replay top-100 khi chốt kỳ được copy sang `replays-keep/` (giữ mãi, nhỏ) |
| Analytics thô | R2 `events/YYYY/MM/DD/HH.ndjson.gz` | Lifecycle **13 tháng** |
| Sao lưu DB | R2 `backups/` | Lifecycle **35 ngày** |
| Bảng `runs` | Postgres, partition theo tháng | Cron tạo trước partition 2 tháng tới; `DROP` partition > 90 ngày (tức thì, không bloat) |
| `best_scores` ngày/tuần | Postgres | Xoá kỳ > 35 ngày (đã có snapshot top 100) |
| Player ẩn danh bỏ đi | Postgres | Xoá sau 13 tháng không hoạt động nếu không có identity/entitlement (ghi trong chính sách quyền riêng tư) |
| Khoá Redis | Upstash | Mọi khoá kỳ có `EXPIRE`; idempotency 24 h; rate limit theo cửa sổ. Không có khoá không hạn ngoài `lb:all:*` |
| Cảnh báo | Neon storage, Upstash memory, R2 tổng | **70% cảnh báo, 85% khẩn** |

## 3. Chống quá tải database
| Biện pháp | Chi tiết |
|---|---|
| Connection pooling | Worker → **Hyperdrive** → Neon (pooler) — Worker không mở kết nối trực tiếp [KC] |
| Timeout | `statement_timeout` 2 s cho role `api`, 30 s cho role `worker`, `idle_in_transaction_session_timeout` 10 s |
| Index cho truy vấn nóng | `players(id)`; `saves(player_id)`; `best_scores(board_id, score DESC)` và PK `(board_id, player_id)`; `runs(board_id, player_id)`, `runs(status, created_at)`; `identities(provider, subject)`. Migration mới phải kèm `EXPLAIN` cho truy vấn mới |
| Cache đọc nhiều | Cấu hình ngày (edge 24 h), top-100 (edge 15–30 s), remote config (KV 60 s), content (đóng gói client) |
| Hàng đợi cho ghi dồn | Run → queue gom lô; analytics → AE (không DB); chỉ save + tạo tài khoản ghi trực tiếp |
| Rate limit | Theo IP và player: tạo tài khoản 5/giờ/IP, nộp run 30/giờ/player, save 10/giờ, events 120/giờ; vượt → 429 + `Retry-After` |
| Read replica | Từ S2: truy vấn lịch sử BXH, hồ sơ, báo cáo admin dùng replica |
| Partition/TTL | `runs` theo tháng; dọn dữ liệu theo mục 2 |
| Migration an toàn | Expand → deploy code → contract; không khoá bảng lớn (`CREATE INDEX CONCURRENTLY`); chạy trong CI, có lệnh rollback |
| Rà định kỳ | Hằng tuần xem `pg_stat_statements` top 10 truy vấn theo tổng thời gian |

## 4. Giám sát và cảnh báo
| Tín hiệu | Nguồn | Ngưỡng cảnh báo |
|---|---|---|
| Uptime `/v1/health` (kiểm cả DB + Redis) | Uptime check 1 phút | 2 lần lỗi liên tiếp |
| Tỉ lệ lỗi 5xx API | Workers analytics | > 1% trong 5 phút |
| p95 latency | Workers analytics / Sentry | > 300 ms trong 15 phút |
| Lỗi client mới / crash-free | Sentry release health | Lỗi mới ở phiên bản mới; crash-free < 99,5% |
| Queue backlog, DLQ | Queues metrics | Tuổi message > 2 phút; DLQ > 0 |
| Postgres CPU / kết nối / dung lượng | Neon | CPU > 60% 30 phút; kết nối > 70%; dung lượng 70/85% |
| Redis bộ nhớ / lệnh | Upstash | 70/85% |
| Tỉ lệ run bị từ chối khi xác minh | AE | > 5%/giờ (gian lận hoặc lỗi tất định) |
| Chi phí | Billing alert từng dịch vụ + giới hạn chi (nếu có) [KC] | 50/80/100% trần tháng |
Kênh: email + một kênh chat (Telegram/Discord webhook). Dashboard: một trang tổng hợp (Grafana Cloud free hoặc
dashboard Cloudflare/Sentry) — chủ nhân xem 5 phút/ngày trong 2 tuần đầu sau mỗi lần bật tính năng online.

## 5. Sao lưu / khôi phục
| Dữ liệu | Sao lưu | RPO / RTO mục tiêu | Thử khôi phục |
|---|---|---|---|
| Postgres | PITR của Neon (độ dài theo gói [KC]) + `pg_dump` hằng ngày bằng GitHub Action → R2 (giữ 35 ngày) | RPO ≤ 24 h (≤ phút với PITR) / RTO ≤ 4 h | **Hằng quý**: khôi phục dump vào Neon branch, so số dòng, chạy smoke test API vào branch đó |
| Redis | Không sao lưu — dựng lại từ `best_scores` | RTO ≤ 30 phút | Mỗi lần phát hành lớn chạy `rebuild-leaderboards` trên staging |
| R2 | Replay mất được; `replays-keep/` + `backups/` sao chép sang bucket thứ hai (khác khu vực) hằng tuần | — | Hằng quý |
| Cấu hình/secrets | Mã trong git; secrets ghi danh sách tên (không giá trị) trong `infra/README.md`, giá trị trong trình quản lý mật khẩu của chủ nhân | — | Khi dựng môi trường mới |

## 6. Runbook sự cố (bản rút gọn; bản đầy đủ trong repo `docs/runbooks/`)
| # | Triệu chứng | Làm ngay | Sau đó |
|---|---|---|---|
| R1 | Bản web mới lỗi (A0+) | Cloudflare Pages: rollback về deployment trước (1 cú bấm); itch: `butler push` bản trước | Ghi postmortem ngắn, thêm test |
| R2 | API lỗi sau deploy | `wrangler rollback`; migration chỉ là bước expand nên code cũ vẫn chạy | Sửa, deploy lại qua staging |
| R3 | Postgres CPU cao | Bật feature flag `leaderboard.readonly` (tạm dừng nộp run vào queue giữ lại), kiểm `pg_stat_statements`, tăng CU | Thêm index/cache |
| R4 | Queue tồn đọng | Tăng `max_concurrency` consumer `runs`; giảm tỉ lệ verify ngẫu nhiên về 0 | Xem lỗi trong DLQ, phát lại |
| R5 | Redis mất/bị xoá khoá | BXH tự fallback sang snapshot; chạy `rebuild-leaderboards` | Kiểm `EXPIRE`/eviction policy |
| R6 | Làn sóng gian lận | Bật verify 100% cho board đó; shadow-ban hàng loạt theo kết quả verify | Thêm kiểm hợp lý vào `game-core` |
| R7 | Lưu lượng bất thường/DDoS | Bật "Under Attack"/WAF rule, siết rate limit, Turnstile bắt buộc | — |
| R8 | Chi phí tăng đột biến | Kill switch analytics chi tiết (`events.sampling=0.1`), tắt verify ngẫu nhiên | Tìm nguồn (bot? vòng lặp client?) |
| R9 | Bản mobile lỗi nặng (không rollback được) | Remote config tắt tính năng lỗi; nếu cần đặt `min_supported_version` để buộc cập nhật sau khi bản sửa đã duyệt | Xin duyệt nhanh (expedited review) [KC] |
| R10 | Yêu cầu xoá dữ liệu | Nút "Xoá dữ liệu của tôi" trong game → `DELETE /v1/players/me` (xoá player, save, best_scores; run còn lại bị ẩn danh) | Ghi nhận trong nhật ký |

## 7. Môi trường
| Môi trường | Web | API/Worker | Postgres | Redis | Kích hoạt |
|---|---|---|---|---|---|
| dev (máy chủ nhân/agent) | `vite dev` | `wrangler dev` (local) | Neon branch `dev` hoặc Postgres Docker | Upstash DB dev / Redis local | thủ công |
| preview | Pages preview mỗi nhánh/PR | (tuỳ chọn) Worker preview | Neon branch theo PR (xoá khi đóng PR) | dùng chung dev | mỗi PR |
| staging | `beta.<domain>` | `api-staging.<domain>` | Neon branch `staging` (dữ liệu giả) | Upstash DB staging | push `main` |
| prod | domain chính + itch + cổng | `api.<domain>` | Neon `main` | Upstash prod | tag + duyệt tay (GitHub Environments) |
- A0: chỉ có preview (Pages) + prod (Pages + itch). Secrets chỉ trong Wrangler secrets / GitHub Environments;
  client không chứa bí mật nào (khoá Sentry DSN, Turnstile site key là công khai theo thiết kế).
- Feature flag trong remote config để merge sớm tính năng dở dang vào `main` mà không bật ở prod.

## 8. Trả lời checklist phi chức năng (skill `system-architecture`)
| Nhóm | Trả lời ngắn | Chi tiết |
|---|---|---|
| Database | Đỉnh S2 ~40 ghi/s, đọc nóng qua cache/Redis; Hyperdrive pool; index ở §3; queue cho run, AE cho analytics; TTL/partition ở §2 | §2, §3, `scalability.md` |
| Bộ nhớ/OOM | Trần đầu vào, giải nén có trần, sim O(1) bộ nhớ, verify tách worker, LRU có trần | §1 |
| Disk | Không disk tự quản; log → R2 30 ngày; lifecycle mọi bucket; cảnh báo 70/85% | §2 |
| Mở rộng | API/worker stateless; SPOF và giảm thiểu ở `scalability.md` §4; rate limit §3 | |
| Client | JS ≤ 600 KB gzip, FPS benchmark máy yếu, offline-first, sync gộp đơn điệu, tương thích client cũ qua `/v1` + `min_supported_version` | `platforms/*.md`, ADR-0011 |
| Bảo mật | Ẩn danh + JWT; replay verify; không bí mật trong client; không dữ liệu cá nhân; tên hiển thị chọn từ danh sách | ADR-0008, ADR-0010 |
| Vận hành | Giám sát §4, sao lưu + thử khôi phục hằng quý §5, runbook §6, trần chi phí (câu C4) | |
| Phát hành | dev/preview/staging/prod §7; rollback R1/R2; migration expand-contract; feature flag | `repository-structure.md` |
