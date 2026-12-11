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

Bản hiện tại: **v1.0 đang làm** (4 màn vùng Đồng bằng, 3 độ khó). Đồ hoạ vẽ bằng code (Canvas 2D,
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
npm test           # Vitest (tìm đường, save v1 → v2, độ khó, bản đồ, Esc, vị trí hướng dẫn)
npm run sim -- --level all --difficulty all --bot all --runs 50   # mô phỏng cân bằng headless
npm run check      # typecheck + test + build + check:art + mô phỏng smoke — phải xanh trước khi báo xong
npm run check:art  # bảng dung lượng ảnh minh hoạ, báo lỗi khi vượt trần (không cần mạng/trình duyệt)
ART_SRC=<thư mục PNG gốc> npm run make-art   # PNG gốc → WebP/JPG đúng cỡ, xoá dấu sao ✦, đặt vào public/
```

### Ảnh minh hoạ ngoài (V1-ART)

- Ảnh nằm ở `public/art/<nhóm>/` (`menu`, `story`, `enemies`, `towers`, `map`) và `public/og/`; chỉ hiện bằng `<img>`/CSS ở lớp HTML, không vẽ vào canvas trận.
- Tên file: `<nhóm>-<id>-v<N>.webp` (chữ thường, không dấu, gạch ngang; OG là `.jpg`). Đổi ảnh = file mới tăng `-vN` + sửa `src/data/art.ts`, không ghi đè file đã deploy.
- Trần dung lượng (Bảng G, khai báo trong `src/data/art.ts`): nền menu 250 KB, tranh truyện 220 KB, chân dung quái 30 KB (boss 60 KB), OG 300 KB; tổng `public/art/` ≤ 1,9 MB, `dist/` ≤ 3 MB. `npm run check:art` kiểm.
- Tắt toàn bộ ảnh: cờ `externalArt` trong `src/data/features.ts` (game dùng bản vẽ bằng code, 0 request `/art/`). Giả lập lỗi tải: `?debug=1&artfail=all` hoặc `&artfail=enemy-rat,menu-bg`.
- Ảnh không thuộc giấy phép MIT của repo: xem `public/art/LICENSE-ART.md`.

Phát hành (chủ nhân chạy): `npm run deploy:preview`, `npm run deploy:prod`, `npm run itch:push` — xem
[`docs/RELEASE.md`](docs/RELEASE.md). Biến môi trường: sao chép `.env.example` thành `.env.local` (không commit).

Quy ước commit: commit nhỏ, message có mã AC (`feat(V1-DIFF-02): …`, `fix(V1-FIX-01): …`). Tag phát hành:
`web-v1.0.0-rc.N`, `web-v1.0.0`, `web-v1.0.x` (không xoá/di chuyển tag đã push).

`dist/` dùng đường dẫn tương đối (`base: './'`), có thể đặt ở bất kỳ thư mục con nào trên máy chủ tĩnh.

### Chế độ debug

Thêm `?debug=1` vào URL (ví dụ `http://localhost:5173/?debug=1`) để hiện bảng debug (bấm tiêu đề để
thu gọn):

- FPS hiện tại và trung bình 30 giây, số quái, số công trình
- **Mở khoá mọi màn**, **Mở Ác mộng**, chọn độ khó **Dễ / Thường / Ác mộng**
- **+500 tre**, **Hồi chiêu kỹ năng ngay**
- **Đặt lại cờ đã xem** (hướng dẫn, truyện, gợi ý), **Gây 1 lỗi JS thử**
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

Tiến trình lưu trong `localStorage`, key `thu-thanh-lang-tre:save:v2` (màn đã mở, sao theo độ khó, độ khó đã
chọn, tắt tiếng, cờ đã xem). Save MVP (`…:save:v1`) được chuyển tự động lần đầu mở bản mới và được giữ lại.

### Cấu trúc

```
src/
  main.ts            ứng dụng: menu, chọn màn + độ khó, Thông tin, chuyển cảnh, debug panel
  data/              số liệu: tháp, quái, màn chơi (bản đồ + đợt), độ khó, cờ tính năng (features.ts),
                     credits, cấu hình chung, bảng màu
  game/              mô phỏng (game.ts), tìm đường (path.ts, grid.ts), hiệu ứng (fx.ts),
                     vẽ (render.ts, sprites.ts, terrain.ts)
  core/              âm thanh Web Audio, lưu tiến trình
  ui/                HUD/thanh xây dựng/bảng thông tin (game-screen.ts), hướng dẫn, cảnh nền menu
  styles.css, fonts.css
tests/               Vitest
scripts/             sim.ts (mô phỏng cân bằng), release.mjs (deploy Pages / push itch)
public/_headers      header cache cho Cloudflare Pages
```
