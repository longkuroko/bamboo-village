# ADR-0010: Tài khoản ẩn danh + JWT; liên kết Sign in with Apple/Google ở mobile
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A2 (ẩn danh), A3 (liên kết)

## Bối cảnh
Nhiều người chơi nhỏ tuổi; PRD không muốn đăng nhập/dữ liệu cá nhân; mobile cần khôi phục tiến trình khi đổi máy
và quyền lợi mua hàng dùng chéo.

## Các phương án
| | **Tự làm ẩn danh + xác minh ID token Apple/Google** | Firebase Auth | Supabase Auth / Better Auth |
|---|---|---|---|
| Dữ liệu cá nhân | Không (chỉ `subject` của provider) | Vendor giữ | DB mình |
| Vendor thêm | Không | Có | Có / thư viện |
| Công sức | ~300 dòng (`jose`) | Thấp | Thấp–TB |
| Email/mật khẩu | Không hỗ trợ | Có | Có |

## Quyết định
Tạo tài khoản lười khi dùng tính năng online; secret 32 byte lưu ở client (server giữ hash); JWT 1 giờ ký bằng
khoá trong Workers secret, có `kid` để xoay khoá; mã chuyển máy 8 ký tự hạn 24 h. A3: client dùng plugin native lấy
ID token Apple/Google → server xác minh qua JWKS → bảng `identities`. Không email/mật khẩu.

## Hệ quả
- Tốt: không lưu dữ liệu cá nhân, không vendor auth, tuân thủ Apple 4.8 khi có Google.
- Xấu: mất máy + chưa liên kết = mất tiến trình online (đã cảnh báo trong UI).
- Việc phải làm: xoá tài khoản (runbook R10), xoay khoá JWT định kỳ.

## Khi nào xem lại
Business cần đăng nhập web bằng email hoặc tính năng xã hội (bạn bè) → cân nhắc Better Auth/Firebase Auth.
