# ADR-0008: Chống gian lận bằng xác minh replay bất đồng bộ
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A2 (cần A1b)

## Bối cảnh
Client web/mobile có thể bị sửa; nộp điểm thô sẽ bị giả. Game chơi offline nên server không thể làm trọng tài
từng tick. Theo `engineering/tech.md` §4, có tinh chỉnh dưới đây.

## Các phương án
| | Tin điểm client + kiểm hợp lý | **Replay + chạy lại** | Server-authoritative realtime |
|---|---|---|---|
| Chống điểm giả | Yếu | Mạnh (chỉ chặn được hành vi không hợp lệ, không chặn bot chơi giỏi) | Mạnh |
| Chi phí server | ~0 | CPU khi xác minh | Rất cao, mất offline |

## Quyết định
1. Client nộp replay (gzip ≤ 64 KB); điểm BXH = điểm server tính lại.
2. Kiểm rẻ trong request: `sim_version` hợp lệ, `period_key` đúng, tick ≈ thời gian thực, ≤ N lệnh/s, idempotency.
3. Chỉ lưu replay lên R2 khi: kỷ lục cá nhân, lọt top-N ước tính, hoặc mẫu 5% → giảm chi phí ghi R2.
4. Xác minh trong queue `verify` có trần đồng thời/CPU/bộ nhớ (`../operations.md` §1): mọi run vào top 100, mọi
   run có điểm > p99 của board, mẫu ngẫu nhiên 5%.
5. Lệnh làng: seed = HMAC(bí mật server, ngày) công bố lúc reset (câu C7). Chế độ xếp hạng tắt quảng cáo hồi sinh.
6. Tên hiển thị ghép từ danh sách có sẵn; cờ `shadow_ban`; Turnstile/App Attest/Play Integrity khi tạo tài khoản.

## Hệ quả
- Tốt: điểm giả bị loại; cùng mã sim nên không có "hai luật".
- Xấu: điểm hiện "chờ xác minh" vài giây–phút; bot TAS hợp lệ vẫn lọt (chấp nhận).
- Việc phải làm: định dạng replay ổn định có version; công cụ xem lại replay cho admin.

## Khi nào xem lại
Tỉ lệ bị từ chối > 5% kéo dài, hoặc CPU xác minh > 30% chi phí Workers.
