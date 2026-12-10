# ADR-0006: Database chính là Neon Postgres qua Hyperdrive (không dùng D1)
- Trạng thái: Đề xuất — **thay đề xuất D1 trong `engineering/tech.md` §3**
- Ngày: 2026-12-10
- Áp dụng từ: A2

## Bối cảnh
Chủ nhân yêu cầu DB không quá tải, không đầy khi nhiều người chơi, và sẵn sàng cho mobile. D1 có trần 10 GB/DB và
xử lý truy vấn một luồng mỗi DB [KC]; BXH toàn cục không chia nhỏ theo người dùng được.

## Các phương án
| | D1 | **Neon Postgres** | Supabase Postgres | AWS RDS/Aurora |
|---|---|---|---|---|
| Trần dung lượng | 10 GB/DB [KC] | Không thực tế | Theo gói | Không thực tế |
| Ghi đồng thời | Một luồng | MVCC | MVCC | MVCC |
| Partition, JSONB, `pg_stat_statements` | Không | Có | Có | Có |
| Branch DB cho staging/PR | Không | Có | Trả phí [KC] | Không |
| Read replica | Beta [KC] | Có | Có | Có |
| Chi phí khởi điểm [KC] | ~0 | ~5–20 USD | 25 USD | ≥ 30 USD |
| Đường thoát | Không | `pg_dump` | `pg_dump` | — |
So sánh chi tiết: `../tech-stack.md` §2.

## Quyết định
Neon Postgres khu vực Singapore, compute luôn bật ở prod (tắt scale-to-zero), kết nối qua Hyperdrive, Drizzle +
migration SQL. Partition `runs` theo tháng ngay từ đầu.

## Hệ quả
- Tốt: hết rủi ro trần 10 GB/ghi một luồng; công cụ chẩn đoán đầy đủ; dễ chuyển nhà.
- Xấu: thêm một nhà cung cấp; độ trễ Worker→Singapore (giảm bằng Smart Placement + cache).
- Việc phải làm: role `api`/`worker` riêng, timeout, index ở `../operations.md` §3; backup §5.

## Khi nào xem lại
Postgres > 8 CU vẫn CPU > 60% lúc cao điểm, hoặc chi phí Neon > chi phí RDS reserved tương đương → cân nhắc Aurora/RDS.
