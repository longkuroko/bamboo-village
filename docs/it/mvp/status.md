# Status: Thủ Thành Làng Tre — MVP demo

Cập nhật: 2026-12-10 · DEV: hercules · Trạng thái: **đã triển khai xong, chờ QA (draco)**

Code: `~/Projects/thu-thanh-lang-tre` (đã `git init`, chưa commit).

## Cách chạy
```bash
cd ~/Projects/thu-thanh-lang-tre
npm install
npm run dev          # http://localhost:5173 ; thêm ?debug=1 để có bảng debug
npm run build        # tsc --noEmit + vite build → dist/ (≈300 KB, base './')
npm run preview
```

## Đã làm
- Vite 8 + TypeScript strict; Canvas 2D cho phần chơi, HTML/CSS cho menu/HUD; số liệu ở `src/data/`.
- 3 màn đủ bản đồ và đợt quái theo bảng; ngày → đêm → bình minh, thắng/thua, sao, lưu tiến trình
  (`localStorage`), mở khoá màn.
- 4 tháp × 2 cấp, 2 bẫy, luỹ tre; 6 loại quái gồm boss Thuồng luồng con (đẻ Rắn con, thanh máu boss).
- Tìm đường Dijkstra theo từng loại quái; luỹ tre: quái chọn đi vòng hay phá luỹ theo chi phí; không
  cho chặn kín đường (TB-19); xem trước đường đi khi đặt luỹ.
- TB-21 (Màn 1): đặt luỹ ở (9,8) → Chuột/Thằn lằn đi vòng bờ ruộng, đường dài 26 → 34 ô (+8);
  Cọp phá luỹ. Đã kiểm bằng mô phỏng headless.
- Kỹ năng Mõ làng, gọi đợt sớm (thưởng tre), tốc độ x2, tạm dừng tự động khi mất focus/ẩn tab.
- Hướng dẫn 7 bước ở Màn 1 (bỏ qua được, chỉ hiện lần đầu).
- Đồ hoạ vẽ bằng code phong cách Đông Hồ: mỗi tháp/quái hình dáng riêng; đêm ánh trăng xanh + đèn lồng;
  đạn bay, bụi/nổ, lửa, số dame nổi, thanh máu, nháy khi trúng, preview tầm bắn và ô hợp lệ/không hợp lệ.
- UI: font Be Vietnam Pro + Playfair Display đóng gói từ `@fontsource` (không CDN), nút có
  hover/active/disabled, panel giấy/gỗ, chuyển cảnh mờ dần, menu có cảnh làng đêm trăng, hộp xác nhận
  "Xoá tiến trình", lớp phủ "xoay ngang màn hình" khi dọc.
- Âm thanh Web Audio tổng hợp (SFX + nhạc nền ngũ cung), nút tắt tiếng ở menu và màn tạm dừng.
- `?debug=1`: FPS (hiện tại + TB 30s), mở khoá mọi màn, +500 tre, sinh 50 Chuột, hạ toàn bộ quái;
  bảng thu gọn được.
- README.md trong repo.

## Thay đổi cân bằng / diễn giải so với requirement
- **Màn 3**: tre đầu 300 → **350**, hệ số máu ×1.4 → **×1.25**, đợt 2: 6 → **4** Thằn lằn. Lý do: mô
  phỏng với số gốc thua ở đợt 2–3 dù đặt tháp hợp lý; sau chỉnh, bot đơn giản thắng 2★ (có luỹ + mõ),
  1★ khi không dùng mõ — người chơi biết dùng luỹ có thể đạt 3★.
- Màn 1 và 2 giữ nguyên số gốc (bot thắng Màn 1 3★, Màn 2 2★).
- Bản đồ Màn 3: vành đai quanh đình + nhiều nhánh rẽ; mỗi cửa cách đình 21 ô theo đường ngắn nhất (đã bỏ 2 nhánh tắt ngang đình để quái không tới quá nhanh).
- Thiêu đốt (Lò rèn) bỏ qua giáp; nạp lại lửa lấy dps cao hơn và làm mới thời gian.
- Khoảng cách xuất quái tính chung cho cả màn, 2 cửa luân phiên. Boss 2.0s, Rắn con 0.5s (spec không
  ghi).
- Xem trước đường đi khi đặt luỹ dùng chi phí của Chuột đồng (quái đất thường).
- "Xoá tiến trình" giữ nguyên cài đặt tắt tiếng.

## Đã tự kiểm (chưa phải xác nhận QA)
- `npm run build` (gồm `tsc --noEmit`) không lỗi; console không lỗi/cảnh báo khi chơi.
- Đã xem trên trình duyệt nhúng (Chromium): menu, chọn màn (khoá/mở), hướng dẫn, đặt/nâng cấp/bán,
  tooltip, bảng thông tin, đêm Màn 3 với boss, màn thắng/thua, bố cục 844×390 và lớp phủ xoay màn hình.
- Chi phí vẽ 1 khung ≈ 1.5 ms với 60 quái + 15 công trình (canvas 1100×660).

## Còn lại / chưa chắc
- Chưa thử trên **Safari** và thiết bị cảm ứng thật (chỉ giả lập kích thước).
- FPS thật chưa đo được: trình duyệt nhúng bị bóp requestAnimationFrame khi ẩn; QA nên đo bằng `?debug=1`
  trên Chrome/Safari thật (KT về hiệu năng).
- Âm thanh chỉ kiểm bằng code, chưa nghe thử thực tế.
- Độ khó Màn 3 dựa trên bot mô phỏng — cần người chơi thử để chốt.

## Vướng mắc
- Không có.

## Chốt MVP — 2026-12-10 (Kuroko/PM)
- Chủ nhân đã chơi thử và **duyệt bản MVP demo**. QA đầy đủ theo 84 AC được dừng theo quyết định của chủ nhân → chưa có `qa-report.md`.
- PM chấp nhận thay đổi cân bằng Màn 3 của DEV (tre 350, máu ×1.25, đợt 2 còn 4 Thằn lằn, bỏ 2 lối tắt).
- Kuroko kiểm tay trên trình duyệt (Chrome nhúng, 1280×800): menu, đặt tháp, đêm/đèn lồng, luỹ tre đổi đường, 50 quái giữ 60 FPS, không lỗi console.
- Tồn đọng cho vòng sau (không chặn MVP):
  1. Quái ban đêm tối màu, hơi nhỏ, khó nhìn trên nền đất.
  2. Khung hẹp (~800px): khung hướng dẫn bước 1 che HUD, vòng đánh dấu lệch khỏi thẻ "Chòi cung nỏ".
  3. Tên tháp trên thanh xây dựng xuống 3 dòng.
  4. Esc mở luôn bảng tạm dừng thay vì chỉ huỷ chế độ xây.
  5. Chưa thử Safari, thiết bị cảm ứng thật, chưa nghe âm thanh thực tế.

## Commit MVP — 2026-12-11 (Kuroko/PM)
- Chủ nhân đồng ý commit (quyết định KT-C1 = Có). Code đã push lên `github.com/longkuroko/bamboo-village`
  (nhánh `main`, commit `88ec15c`), tag `mvp-demo`. Thư mục làm việc `~/Projects/thu-thanh-lang-tre` giờ là
  bản clone của repo này.
