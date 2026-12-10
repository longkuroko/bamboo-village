# 🎋 Thủ Thành Làng Tre — trang tổng

Tower defense web lấy cảm hứng làng quê Việt (phong cách tranh Đông Hồ). Web trước, mobile sau.
Đường dẫn trong mọi tài liệu sản phẩm tính từ thư mục này. Kuroko (PM) giữ trang này.

## Trạng thái (cập nhật 11/12/2026)
| Mục | Trạng thái |
|---|---|
| MVP demo | Đã chốt 10/12/2026 — code đã commit, tag `mvp-demo` (11/12/2026) |
| v1.0 "Bản Đồng bằng" | Scoped — requirement 77 AC chờ duyệt; soft launch 2/1/2027, launch 7/1/2027 |
| Kiến trúc dài hạn | Đề xuất (andromeda) — chờ duyệt C1–C7 |
| Kế hoạch version v1.1 → v2.0 | Đề xuất / Ý tưởng (orion) |
| Repo công khai | github.com/longkuroko/bamboo-village — code ở gốc, bản sao tài liệu trong `docs/`; clone tại `~/Projects/thu-thanh-lang-tre` |

## Bản đồ tài liệu
| Thư mục | Chủ | Nội dung |
|---|---|---|
| `business/` | orion | `prd.md`, `roadmap.md` (v1.0 4 tuần), `story.md`, `go-live.md` |
| `releases/` | orion | `README.md` (quy ước version, bảng version, vòng đời, quyết định chờ), `_template.md`, `vX.Y-<tên-mã>.md` |
| `architecture/` | andromeda | `README.md` (giai đoạn A0–A4 ↔ version), `tech-stack.md`, `scalability.md` (S0–S3), `operations.md`, `platforms/`, `adr/` |
| `design/` | cassiopeia | `art-direction.md` (bảng màu, luật nét, danh sách cấm "mùi AI"), `image-prompts.md` (prompt tạo ảnh ngoài), `palette/` |
| `engineering/` | orion/andromeda | `tech.md` (phần v1.0 gọn), `testing.md` |
| `data/it/thu-thanh-lang-tre/<version>/` | pegasus/hercules/draco | `requirements.md`, `status.md`, `qa-report.md` |

## Quy tắc
- Version business (`releases/`) và giai đoạn kiến trúc (`architecture/`) tách riêng; mỗi version ghi giai đoạn
  kiến trúc phải xong trước khi vào RC.
- Quyết định kiến trúc lớn → ADR mới trong `architecture/adr/`, không sửa đè ADR cũ.
- Bản gốc tài liệu nằm trong Kuroko (`data/`). Sau khi tài liệu thay đổi, Kuroko đồng bộ sang
  `~/Projects/thu-thanh-lang-tre/docs/product/` và `docs/it/` rồi commit + push.
- Quyết định KT-C1 (commit + tag): **Có**, chốt 11/12/2026.
