# ADR-0007: Bảng xếp hạng bằng Redis sorted set + edge cache; Postgres là nguồn sự thật
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A2

## Bối cảnh
"Hạng của tôi" là truy vấn nóng nhất, dồn lúc reset Lệnh làng (~100 req/s ở 100k DAU). Trên SQL nó là
`COUNT(*) WHERE score > x` — O(n).

## Các phương án
| | **Upstash Redis ZSET** | Chỉ SQL + cache | Durable Objects |
|---|---|---|---|
| Hạng của tôi | O(log n) | O(n) hoặc ước lượng | O(log n) nếu tự cài cấu trúc |
| Vận hành | Managed, HTTP từ Worker | Không thêm gì | Tự viết cấu trúc + lưu trữ |
| Dựng lại khi mất | Từ `best_scores` | — | Tự lo |
So sánh chi tiết: `../scalability.md` §3.2.

## Quyết định
Khoá `lb:<loại>:<kỳ>`, `ZADD GT`, `EXPIRE` cho kỳ ngày/tuần; top-100 cache edge 15–30 s; Redis cũng dùng cho
rate limit + idempotency. Postgres `best_scores` là nguồn sự thật; script dựng lại.

## Hệ quả
- Tốt: đọc hạng rẻ, reset không cần job, DB không chịu tải đọc BXH.
- Xấu: thêm một dịch vụ; dữ liệu hai nơi (nhất quán cuối cùng, trễ vài giây).
- Việc phải làm: fallback snapshot khi Redis lỗi (runbook R5).

## Khi nào xem lại
Bộ nhớ Redis > 70% gói lớn nhất hợp lý, hoặc chi phí Redis > chi phí một instance Redis tự quản × 3.
