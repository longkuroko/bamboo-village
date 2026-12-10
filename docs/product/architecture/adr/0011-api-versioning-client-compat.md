# ADR-0011: Versioning API theo URL `/v1` + buộc cập nhật qua remote config
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A2 (web), bắt buộc trước A3 (mobile)

## Bối cảnh
Bản mobile cũ tồn tại hàng tháng; tab web/PWA/iframe cổng có thể chạy bản cũ nhiều ngày. Luật game (`SIM_VERSION`)
đổi theo bản cân bằng.

## Các phương án
| | **URL major `/v1` + chỉ thêm** | Header version | Không version, buộc cập nhật mọi lần |
|---|---|---|---|
| Dễ hiểu, dễ cache | Có | TB | Có |
| Giữ client cũ chạy | Có | Có | Không (trải nghiệm xấu) |

## Quyết định
- `/v1` chỉ thêm trường/endpoint; thay đổi phá vỡ → `/v2`, giữ `/v1` ≥ 6 tháng hoặc tới khi < 1% lưu lượng.
- Header bắt buộc: `X-Client`, `X-Client-Version`, `X-Sim-Version`; contract zod chung trong `packages/api-contract`,
  test contract trong CI với snapshot của client đang hỗ trợ.
- `GET /v1/config` → `min_supported_version` + `latest_version` theo nền tảng + feature flag/kill switch.
- `SIM_VERSION`: nhận bản hiện hành + bản trước 7 ngày (web) / 14 ngày (mobile).
- Save có `schemaVersion`; client cũ không ghi đè save mới hơn.

## Hệ quả
- Tốt: tắt/bật tính năng và buộc cập nhật không cần phát hành; không làm hỏng client cũ.
- Xấu: phải duy trì mã cũ trong thời gian chuyển tiếp.
- Việc phải làm: màn "Cần cập nhật" ở cả web và mobile; theo dõi lưu lượng theo `X-Client-Version`.

## Khi nào xem lại
Có > 2 major API cùng chạy, hoặc cần realtime (WebSocket) cho tính năng mới.
