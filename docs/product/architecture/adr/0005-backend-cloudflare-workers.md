# ADR-0005: Backend serverless trên Cloudflare Workers + Queues + R2
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A2 (trước version bật BXH/đồng bộ)

## Bối cảnh
Cần API cho BXH, Lệnh làng, đồng bộ, analytics; chạy lại `game-core` để xác minh replay; nhiều người chơi không
được gây OOM/đầy disk; đội 1 người, ngân sách nhỏ; web đã ở Cloudflare Pages.

## Các phương án
| | **Workers + Queues** | Container (Cloud Run/Fly.io) + BullMQ | Supabase Edge Functions | Firebase Functions |
|---|---|---|---|---|
| Vận hành | Không máy, không disk | Tự đặt bộ nhớ/instance/scale | Thấp | Thấp |
| Chạy `game-core` TS | Có (V8) | Có (Node) | Có (Deno), CPU ngắn [KC] | Có, cold start |
| Hàng đợi | Có sẵn | Tự dựng Redis | Không sẵn | Pub/Sub |
| Chi phí khởi điểm [KC] | 5 USD/tháng | ~5–20 USD/tháng | 25 USD | trả theo dùng |
| Giới hạn | ~128 MB/isolate, CPU giới hạn [KC] | Linh hoạt | | |

## Quyết định
Workers (Hono) cho API stateless; Queues cho ghi dồn và xác minh; Cron Triggers cho việc định kỳ; R2 cho file.
DB không dùng D1 mà dùng Postgres (ADR-0006).

## Hệ quả
- Tốt: scale tự động, không có máy để đầy disk/OOM, chi phí thấp, cùng nhà với web.
- Xấu: phụ thuộc Cloudflare; giới hạn bộ nhớ/CPU buộc thiết kế replay nhỏ và stream (`../operations.md` §1).
- Việc phải làm: lối thoát — giữ logic trong module thuần, Hono chạy được trên Node nên chuyển Cloud Run được.

## Khi nào xem lại
CPU xác minh vượt giới hạn Worker cho > 1% replay; chi phí Workers > 30% tổng hạ tầng; cần kết nối lâu (realtime/PvP).
