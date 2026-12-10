# ADR-0001: Monorepo pnpm workspaces + Turborepo
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: giai đoạn A1a (bước B1, ngay sau v1.0) — không áp dụng trong v1.0

## Bối cảnh
Sẽ có web, mobile, backend, tool — cùng dùng `game-core` và `content`. Một người + agent AI cần một chỗ để sửa
luật game và thấy ngay ảnh hưởng tới client lẫn server. `engineering/tech.md` §2 đề xuất npm workspaces.

## Các phương án
| | Polyrepo | npm workspaces | **pnpm + Turborepo** | Nx |
|---|---|---|---|---|
| Đồng bộ thay đổi `game-core` client↔server | Kém (publish package) | Tốt | Tốt | Tốt |
| Chặn phụ thuộc "ma" | — | Không | Có (pnpm strict) | Có |
| Cache build/test theo package | — | Không | Có (local + remote tuỳ chọn) | Có |
| Độ phức tạp | Thấp/repo, cao tổng | Thấp | Thấp–TB | Cao |

## Quyết định
Một repo, pnpm workspaces + Turborepo, cấu trúc ở `../repository-structure.md`. Quy tắc phụ thuộc kiểm trong CI.

## Hệ quả
- Tốt: một PR đổi luật cập nhật cả client, server, test; CI chỉ chạy phần bị ảnh hưởng.
- Xấu: chuyển npm → pnpm (1–2 ngày, bước B1); agent phải dùng lệnh `pnpm --filter`.
- Việc phải làm: B1 trong `repository-structure.md` §5.

## Khi nào xem lại
CI > 15 phút dù có cache, hoặc có đội riêng cho backend/mobile cần quyền truy cập tách biệt.
