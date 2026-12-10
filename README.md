# 🎋 Bamboo Village — Thủ Thành Làng Tre

Game thủ thành (tower defense) chơi trên trình duyệt, lấy cảm hứng từ làng quê và văn hoá dân gian Việt Nam:
xây luỹ tre để uốn đường quái, dựng chòi cung nỏ, máy bắn đá, trống đồng… để giữ làng qua những đêm trăng.
Phong cách hình ảnh tranh Đông Hồ. Định hướng: web trước, mobile sau.

> Repo chứa code game (thư mục gốc) và tài liệu kế hoạch (`docs/`).

## Tài liệu

| Thư mục | Nội dung |
|---|---|
| [`docs/product/business/`](docs/product/business/) | PRD, roadmap v1.0, cốt truyện, kế hoạch go-live |
| [`docs/product/releases/`](docs/product/releases/) | Kế hoạch release theo version: v1.0 → v2.0 (mobile) |
| [`docs/product/architecture/`](docs/product/architecture/) | Kiến trúc web + mobile + backend, kế hoạch mở rộng tải, ADR |
| [`docs/product/engineering/`](docs/product/engineering/) | Kỹ thuật v1.0, chiến lược kiểm thử |
| [`docs/it/`](docs/it/) | Requirement / status / QA theo từng version (`mvp/`, `v1.0/`) |

## Trạng thái

- **MVP demo:** xong (10/12/2026), tag `mvp-demo`.
- **v1.0 "Bản Đồng bằng":** đang lên kế hoạch, ra mắt dự kiến **7/1/2027** (itch.io + web).
- Kiến trúc dài hạn và các version sau: bản đề xuất, chờ duyệt.

## Phát triển

Bản hiện tại: **MVP demo** (3 màn). Đồ hoạ vẽ bằng code (Canvas 2D,
phong cách tranh Đông Hồ), âm thanh tổng hợp bằng Web Audio, font đóng gói kèm — không gọi mạng ngoài.

### Yêu cầu

- Node.js ≥ 20 (đã thử trên Node 24, npm 11)

### Chạy

```bash
npm install
npm run dev        # máy chủ phát triển Vite, mở địa chỉ in ra (mặc định http://localhost:5173)
npm run build      # kiểm tra kiểu (tsc --noEmit) + đóng gói vào dist/
npm run preview    # xem thử bản build trong dist/
npm run typecheck  # chỉ kiểm tra kiểu
```

`dist/` dùng đường dẫn tương đối (`base: './'`), có thể đặt ở bất kỳ thư mục con nào trên máy chủ tĩnh.

### Chế độ debug

Thêm `?debug=1` vào URL (ví dụ `http://localhost:5173/?debug=1`) để hiện bảng debug (bấm tiêu đề để
thu gọn):

- FPS hiện tại và trung bình 30 giây, số quái, số công trình
- **Mở khoá mọi màn**
- **+500 tre**
- **Sinh 50 Chuột đồng** ở cửa rừng
- **Hạ toàn bộ quái**

### Điều khiển

| Phím | Tác dụng |
|---|---|
| 1–7 | Chọn Chòi cung nỏ / Máy bắn đá / Chòi trống đồng / Lò rèn lửa / Cọc nhọn / Hố chông / Luỹ tre |
| Chuột trái / chạm | Đặt công trình, chọn công trình để nâng cấp/bán |
| Chuột phải / Esc | Huỷ chọn, đóng bảng; Esc khi không chọn gì = tạm dừng |
| Q | Kỹ năng Mõ làng |
| F | Đổi tốc độ x1/x2 |
| P | Tạm dừng |

Tiến trình (màn đã mở, số sao, tắt tiếng) lưu trong `localStorage`.

### Cấu trúc

```
src/
  main.ts            ứng dụng: menu, chọn màn, chuyển cảnh, debug panel
  data/              số liệu cân bằng: tháp, quái, màn chơi (bản đồ + đợt), cấu hình chung, bảng màu
  game/              mô phỏng (game.ts), tìm đường (path.ts, grid.ts), hiệu ứng (fx.ts),
                     vẽ (render.ts, sprites.ts, terrain.ts)
  core/              âm thanh Web Audio, lưu tiến trình
  ui/                HUD/thanh xây dựng/bảng thông tin (game-screen.ts), hướng dẫn, cảnh nền menu
  styles.css, fonts.css
```
