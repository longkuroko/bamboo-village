# ADR-0002: Giữ Canvas 2D tự viết, đặt sau interface `Renderer`; PixiJS dự phòng
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A0 (giữ nguyên); interface `Renderer` ở A1a

## Bối cảnh
MVP chạy 60 FPS với ~50 quái, build ~300 KB, mọi hình vẽ bằng Canvas path (phong cách Đông Hồ). Vô tận (v1.1+)
có thể tới ~200 quái + hiệu ứng; mobile chạy trong WebView.

## Các phương án
| | **Canvas 2D tự viết** | PixiJS v8 | Phaser | Godot/Unity web |
|---|---|---|---|---|
| Viết lại | Không | Chỉ lớp vẽ | Vòng lặp + vẽ | Toàn bộ |
| Dung lượng thêm [KC] | 0 | ~200–450 KB | ~1 MB | nhiều MB |
| Hiệu năng nhiều hạt | TB | Cao (WebGL) | Cao | Cao |
| Hợp tách sim tất định | Có | Có | Khó (game loop của engine) | Khó |

## Quyết định
Giữ Canvas 2D. A1a đưa toàn bộ vẽ vào `packages/client/renderer` sau interface `Renderer` (nhận snapshot trạng
thái + sự kiện từ `game-core`). Sprite vẽ bằng code được bake sẵn ra atlas offscreen.

## Hệ quả
- Tốt: không viết lại; dung lượng nhỏ (quan trọng cho cổng web và tải đầu mobile).
- Xấu: tự lo tween/particle; có thể phải làm renderer thứ hai.
- Việc phải làm: benchmark Vô tận khi làm v1.1 và trước A3.

## Khi nào xem lại
Benchmark Vô tận 200 quái < 45 FPS (p5) trên Android tầm thấp hoặc iPhone cũ nhất hỗ trợ → làm `renderer/pixi`.
