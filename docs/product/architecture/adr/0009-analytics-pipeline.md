# ADR-0009: Analytics qua Workers Analytics Engine + R2, không bao giờ vào DB chính
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A0 (bộ đếm không cookie như `engineering/tech.md` v1.0 gọn) → A2 (pipeline dưới đây)

## Bối cảnh
~100 sự kiện/DAU/ngày → 10M/ngày ở 100k DAU, 100M/ngày ở 1M DAU. Ghi vào Postgres là cách nhanh nhất làm sập DB.

## Các phương án
| | Bảng Postgres | **Analytics Engine + R2** | PostHog Cloud | ClickHouse/BigQuery |
|---|---|---|---|---|
| Ảnh hưởng DB chính | Rất lớn | Không | Không | Không |
| Chi phí ở 100k DAU [KC] | — | ~40–80 USD | cao nếu không lấy mẫu | ~100+ USD |
| Phễu/retention có sẵn | Không | Tự viết SQL | Có | Tự viết |
| Không cookie / quyền riêng tư | Tự kiểm soát | Tự kiểm soát | Cấu hình được | Tự kiểm soát |

## Quyết định
Client gom lô → `/v1/events` (Worker không có binding DB) → `writeDataPoint` AE; lưu thô R2 13 tháng (tuỳ chọn);
báo cáo tuần bằng script SQL; lỗi qua Sentry. Mọi sự kiện có `app_version`, `platform`, `sim_version`.

## Hệ quả
- Tốt: rẻ, tách biệt hoàn toàn khỏi đường ghi chính.
- Xấu: AE lấy mẫu khi lượng lớn và giữ dữ liệu có hạn [KC]; dashboard phải tự dựng.
- Việc phải làm: danh mục sự kiện có schema trong `packages/api-contract`.

## Khi nào xem lại
> 300M sự kiện/tháng hoặc cần phân tích cohort phức tạp → kho riêng (ClickHouse/BigQuery) hoặc lấy mẫu client.
