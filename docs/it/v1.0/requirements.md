# v1.0 — Bản Đồng bằng

Ngày: 2026-12-11 · BA: pegasus · Trạng thái: **chờ Kuroko/chủ nhân duyệt (hạn 12/12)**
AC MVP gốc (MP/GP/TB/QB/KN/UI/KT): `../mvp/requirements.md`.
Nguồn: `data/products/thu-thanh-lang-tre/` — `business/roadmap.md` (Q1, Q2 đã chốt), `business/prd.md` §5.0, `engineering/tech.md` (bảng v1.0
gọn), `engineering/testing.md` §0, `business/go-live.md` §0, `business/story.md` §4a. Code: `~/Projects/thu-thanh-lang-tre` (giữ cấu trúc MVP).

**Mốc:** T1 = Tuần 1 (10–16/12) · T2 = Tuần 2 (17–23/12, kiểm giữa tuần 20/12, **đóng tính năng 23/12**) ·
T3 = Tuần 3 (24–30/12, **RC 30/12**) · T4 = Tuần 4 (soft launch 2/1/2027, launch 7/1/2027).
Nhãn `[T1]`… = tuần phải xong (draco đã đóng). Sau 23/12 chỉ sửa lỗi và chỉnh số.

**Ràng buộc chung**
- **Không `git commit` / `git tag` / `git push`** cho tới khi chủ nhân đồng ý (Kuroko ghi vào `status.md`). Hệ
  quả: chưa dùng Cloudflare Pages nối GitHub và GitHub Actions → deploy bằng tải lên trực tiếp
  (`wrangler pages deploy`), kiểm tra chạy local bằng `npm run check`.
- Agent **không** tạo tài khoản, không đăng nhập, không nhập/lưu mật khẩu hay token, không chạy lệnh
  deploy/publish. Các bước đó ghi rõ **Chủ nhân:** trong AC; DEV chỉ chuẩn bị config, script, tài liệu.
- Không thêm phạm vi ngoài `business/roadmap.md` "Phạm vi v1.0"; mọi thứ khác dời v1.1+.
- Không viết cứng tên miền; mặc định `*.pages.dev`, gắn domain sau không sửa code (V1-REL-05).

## User story (v1.0)
1. Là người chơi Việt mở link từ TikTok/Facebook, tôi muốn chơi trọn vùng Đồng bằng 4 màn có mở đầu và kết vùng,
   để có một trải nghiệm hoàn chỉnh ~30–40 phút.
2. Là người chơi, tôi muốn chọn Dễ / Thường / Ác mộng, để độ khó hợp với mình.
3. Là người chơi, tôi muốn dùng Gọi trâu đẩy quái lùi lại trên đường vòng do luỹ tạo ra, để có thêm cách uốn trận.
4. Là người chơi, tôi muốn gặp Rắn độc luồn qua luỹ, để phải đổi cách dùng luỹ (Should).
5. Là người đã chơi MVP, tôi muốn giữ sao và màn đã mở, để không phải chơi lại từ đầu.
6. Là người chơi trên Safari/iPhone/Android, tôi muốn game chạy đúng, nghe được âm thanh, nhìn rõ quái ban đêm.
7. Là chủ nhân, tôi muốn số liệu ẩn danh (lượt chơi, qua màn, lỗi JS) mà không thu dữ liệu cá nhân và có trang
   `/privacy`, để cân bằng và vá lỗi sau ra mắt.
8. Là chủ nhân, tôi muốn tự phát hành lên Cloudflare Pages và itch.io bằng vài lệnh có hướng dẫn, gắn tên miền sau
   không cần sửa code.
9. Là chủ nhân, tôi muốn đổi tên làng/nhân vật/thoại sau khi chốt Q3 chỉ bằng sửa một file dữ liệu.

## AC MVP: còn áp dụng / thay đổi
Mọi AC MVP **không** có trong bảng dưới vẫn áp dụng nguyên văn cho cả 4 màn và mọi độ khó. MVP chưa được QA đủ 84
AC (`status.md`) → draco hồi quy toàn bộ trong T3 (V1-REL-12).

| AC MVP | Ở v1.0 |
|---|---|
| MP-03 | 4 thẻ màn; sao hiển thị theo độ khó đang chọn; có bộ chọn độ khó (V1-DIFF-02) |
| MP-04 | Lần đầu: Màn 2, 3, 4 khoá |
| MP-05 | N+1 ≤ 4; mở khoá tính chung mọi độ khó (V1-DIFF-05) |
| MP-06 | Sao tốt nhất lưu riêng theo màn × độ khó |
| MP-07 | Giữ thêm: độ khó đã chọn, cờ đã xem truyện/gợi ý, số lần chơi |
| MP-08 | Key đổi thành `thu-thanh-lang-tre:save:v2`; chuyển từ v1 theo V1-SAVE-02 |
| MP-09 | Xoá thêm: sao mọi độ khó, cờ truyện/gợi ý, độ khó đã chọn (Ác mộng khoá lại); vẫn giữ tắt tiếng |
| GP-01 | 4 màn theo Bảng M |
| GP-02 | Tre khởi đầu = tre màn × hệ số độ khó (V1-DIFF-01); HUD có nhãn độ khó |
| GP-13, GP-14, GP-15, KN-04 | Áp dụng cả cho Gọi trâu (hồi chiêu, choáng, chậm) |
| TB-06 | Bổ sung bởi V1-FIX-04 |
| QB-01 | Thêm Rắn độc (nếu không cắt C1); máu nhân thêm hệ số độ khó |
| QB-07 | Boss ở **Màn 4** (Gò đình) đợt 8, không còn ở Màn 3 |
| UI-01 | HUD thêm nút Gọi trâu (màn có kỹ năng) và nhãn độ khó |
| UI-09 | "Màn tiếp" có ở Màn 1–3. Màn 4: thắng lần đầu → nút "Tiếp" sang kết vùng (V1-STORY-05); các lần sau "Về menu" |
| UI-11 | Thêm thao tác chạm cho Gọi trâu và chọn độ khó |
| KT-03 | Màn 1–4, mọi độ khó; thêm iOS Safari, Chrome Android (V1-FIX-05) |
| KT-04 | Bảng debug thêm nút theo V1-TEST-04 |
| KT-05 | Thêm Android tầm thấp ≥ 45 FPS (V1-REL-11) |
| KT-07 | Thay bằng V1-ANA-01 (request ngoài chỉ tới analytics đã cấu hình); `dist/` vẫn ≤ 3 MB |
| KT-08 | Gồm cả độ khó, Gọi trâu, Rắn độc, Màn 3 mới; chữ truyện ở file riêng (V1-STORY-01) |
| KT-09 | README thêm lệnh mới, biến môi trường, link `docs/RELEASE.md` |
| Bảng "Màn chơi", "Danh sách đợt" MVP | Thay bằng Bảng M, Bảng W. Số Màn 3 MVP sau chỉnh của DEV (tre 350, ×1.25, đợt 2 = 10 Chuột + 4 Thằn lằn, bản đồ bỏ 2 lối tắt) chuyển nguyên thành Màn 4 |

## Acceptance criteria v1.0

### V1-FIX — 4 lỗi tồn đọng + kiểm thiết bị thật (Must)
- [ ] **V1-FIX-01** [T1] Ban đêm mọi quái vẽ to hơn MVP 15% (bán kính trúng đạn giữ nguyên) và có viền sáng ≥ 2 px CSS màu ánh trăng `#A9C6E8` hoặc sáng hơn quanh sprite; Ban ngày không đổi. Draco + chủ nhân xác nhận phân biệt rõ 6 loại quái trên nền đất ở 1280×720 và trên điện thoại thật cầm ngang.
- [ ] **V1-FIX-02** [T1] Hướng dẫn Màn 1 ở 1280×720, 1024×768, 800×600, 844×390: hộp chữ không chồng lên máu đình, tre, đợt, nút đợt, tua nhanh, tạm dừng, Gõ mõ (kiểm bằng `getBoundingClientRect` hoặc ảnh chụp); vòng đánh dấu bao trọn phần tử mục tiêu, lệch ≤ 4 px mỗi cạnh; đổi cỡ cửa sổ giữa một bước → vòng và hộp chữ đặt lại đúng trong ≤ 0.5 s.
- [ ] **V1-FIX-03** [T1] Tên mục trên thanh xây dựng tối đa 2 dòng ở mọi khung rộng ≥ 800 px và 844×390; không chữ nào bị cắt mất nửa dòng; tên đầy đủ vẫn có trong tooltip.
- [ ] **V1-FIX-04** [T1] Đang chọn mục xây (bằng chuột, phím 1–7 hoặc chạm) hoặc đang chọn vùng Gọi trâu: Esc chỉ huỷ chọn, Tạm dừng **không** mở; Esc lần nữa khi không chọn gì → mở Tạm dừng. Đang mở bảng thông tin công trình: Esc chỉ đóng bảng. Có Vitest cho xử lý phím này.
- [ ] **V1-FIX-05** [T1 dò, T3 chốt] Draco cùng chủ nhân chạy MP-01..09, GP-04..16, TB-04..09, TB-19, KN-01..03, UI-11..13 và chơi hết Màn 1 trên Safari macOS, iOS Safari (iOS 17+), Chrome Android 11+ máy thật; ghi kết quả theo thiết bị vào `qa-report.md`. Lỗi mới ghi `status.md` kèm mức P0–P3 (`engineering/testing.md` §8); P0/P1 tìm thấy ở T1 phải sửa xong trong T2.
- [ ] **V1-FIX-06** [T1] Nghe thật trên 3 thiết bị trên + 1 máy tính: mọi SFX và nhạc nền phát được; không rè/vỡ tiếng ở âm lượng tối đa; nhạc lặp không khựng; tắt tiếng → im ngay; không phát trước tương tác đầu tiên; ẩn tab/khoá màn hình rồi quay lại → có tiếng lại sau lần chạm/bấm kế tiếp. iPhone bật công tắc im lặng mà không có tiếng: chấp nhận **[KC]**.
- [ ] **V1-FIX-07** [T1, phần itch khi chủ nhân đã tạo trang] Lưu tiến trình chạy trên iOS Safari và trong khung nhúng itch.io (Chrome + Safari): thắng 1 màn, tải lại → sao còn. Trình duyệt chặn lưu → game vẫn chạy, không lỗi uncaught; ghi kết quả vào `status.md` để Kuroko quyết.

### V1-DIFF — Độ khó (Must; Ác mộng cắt được — C3)
- [ ] **V1-DIFF-01** [T1] Hệ số theo Bảng D nằm trong 1 file dữ liệu (vd `src/data/difficulty.ts`), áp lúc vào trận: máu quái = máu gốc × hệ số màn (như MVP: boss, Rắn con không nhân hệ số màn) × hệ số máu độ khó (áp **mọi** quái, gồm boss, Rắn con, Rắn độc); tốc quái × hệ số tốc; tre đầu = `floor(tre màn × hệ số tre / 5) × 5`. Máu đình 20, mốc sao, thưởng tre, thưởng đợt không đổi theo độ khó.
- [ ] **V1-DIFF-02** [T1] Màn Chọn màn có bộ chọn 3 nút "Dễ", "Thường", "Ác mộng", mỗi nút có mô tả 1 câu (Bảng D); nút đang chọn nổi rõ; thẻ màn hiện sao của độ khó đang chọn.
- [ ] **V1-DIFF-03** [T1] Lần đầu bấm "Chơi" khi chưa từng chọn độ khó → hộp chọn độ khó (mặc định tô "Thường") hiện trước khi vào trận; chọn xong được lưu; các lần sau "Chơi" dùng độ khó đã lưu, không hỏi lại.
- [ ] **V1-DIFF-04** [T1] HUD trong trận hiện độ khó hiện tại; không đổi được độ khó giữa trận; "Chơi lại" giữ độ khó.
- [ ] **V1-DIFF-05** [T1] Mở khoá màn tính chung: thắng màn N ở bất kỳ độ khó → mở màn N+1 cho mọi độ khó đang mở. Ác mộng khoá (mờ + "Thắng Màn 4 ở Thường để mở") tới khi thắng Màn 4 ở Thường (thắng Màn 4 ở Dễ không mở).
- [ ] **V1-DIFF-06** [T1] Sao lưu riêng theo màn × độ khó: thắng Màn 1 Dễ 3★ không đổi sao Màn 1 Thường.
- [ ] **V1-DIFF-07** [T1] Cắt C3 = đổi 1 cờ dữ liệu (vd `nightmareEnabled: false`): nút Ác mộng ẩn hẳn, save đã có sao Ác mộng vẫn đọc được, không sửa logic.
- [ ] **V1-DIFF-08** [T2 chạy 23/12, T3 chạy lại 29/12] Kết quả mô phỏng (V1-TEST-03) 4 màn × 3 độ khó nằm trong Bảng B. Lệch → DEV chỉnh số (ghi `status.md`) hoặc báo Kuroko để kích hoạt C3.

### V1-SAVE — Lưu v2
- [ ] **V1-SAVE-01** [T1] Key `thu-thanh-lang-tre:save:v2`, tối thiểu gồm: `version: 2`, màn đã mở (1–4), sao [độ khó][màn] (0–3), độ khó đã chọn (hoặc chưa chọn), tắt tiếng, đã xem hướng dẫn, cờ đã xem từng đoạn truyện (tranh mở đầu, thoại trước Màn 1–4, kết vùng), cờ đã xem gợi ý Gọi trâu / Rắn độc / boss, số lần bắt đầu mỗi màn × độ khó (dùng cho tham số `attempt` của analytics).
- [ ] **V1-SAVE-02** [T1] Chưa có v2 mà có v1 hợp lệ → chuyển: sao v1 `[a,b,c]` → sao Thường `[a,b,0,c]`, Dễ/Ác mộng = 0; màn mở v1 1→1, 2→2, 3→3, và nếu `c ≥ 1` → 4; giữ tắt tiếng và đã xem hướng dẫn; cờ truyện = chưa xem; độ khó = chưa chọn; Ác mộng khoá. Ghi v2 ngay; **không xoá** key v1.
- [ ] **V1-SAVE-03** [T1] v2 hỏng (`abc`, JSON sai cấu trúc, màn mở ngoài 1–4, sao ngoài 0–3) → mặc định, không lỗi uncaught. Có v2 hợp lệ → bỏ qua v1. v1 hỏng và không có v2 → mặc định.
- [ ] **V1-SAVE-04** [T1] Vitest: chuyển v1 → v2 ≥ 4 ca (mới tinh; qua Màn 1; qua Màn 2; đã thắng Gò đình 2★), save hỏng, sao tốt nhất theo độ khó, mở Ác mộng.

### V1-MAP — Vùng 1 đủ 4 màn (Must; C4)
- [ ] **V1-MAP-01** [T1] Game có 4 màn theo Bảng M: Gò đình (bản đồ, đợt, số liệu MVP sau chỉnh) thành Màn 4. Trong T1, Màn 3 tạm dùng bản sao Màn 2, tên có hậu tố "(tạm)", để lưu v2 và luồng 4 màn kiểm được ngay.
- [ ] **V1-MAP-02** [T2, chơi được trên preview trước 20/12] Màn 3 "Cánh đồng khô": lưới 20×12, 2 cửa rừng, 6 đợt, tre 300, hệ số máu ×1.2 (khởi điểm). Bản đồ khác 3 màn kia; đường ngắn nhất từ mỗi cửa tới đình ≥ 22 ô; có ≥ 2 đoạn Đường thẳng dài ≥ 5 ô; có ≥ 2 vị trí đặt 1 luỹ làm đường ngắn nhất của Chuột dài thêm ≥ 8 ô (ghi toạ độ + độ dài trước/sau trong `status.md`, dùng làm ca Vitest hồi quy).
- [ ] **V1-MAP-03** [T2] Màn 3 có ô Cản mới "ruộng khô nứt nẻ" (ký hiệu riêng trong bản đồ), vẽ khác Ruộng lúa MVP (màu đất khô, vết nứt), viền mực theo UI-02.
- [ ] **V1-MAP-04** [T2] Đợt Màn 3, 4 đúng Bảng W; cột "Có Rắn độc" hay "C1" chọn bằng 1 cờ dữ liệu.
- [ ] **V1-MAP-05** [T2] Trên link preview: chơi liền mạch Màn 1 → 4 ở cả 3 độ khó (debug được dùng để mở Ác mộng), thắng màn N mở N+1, "Màn tiếp" đúng thứ tự, không lỗi console.
- [ ] **V1-MAP-06** [T2] Cân bằng lại Màn 4 khi người chơi có Gọi trâu (và Rắn độc nếu có): chỉnh tre/hệ số máu/đợt nếu cần để V1-DIFF-08 đạt; ghi số mới trong `status.md`. Cắt C4 (23/12): Màn 3 dùng biến thể bản đồ Màn 2 (đổi cửa rừng, đổi đợt).

### V1-SKL — Kỹ năng Gọi trâu (Must; số liệu Bảng K)
- [ ] **V1-SKL-01** [T2, bắt đầu T1] Nút Gọi trâu trên HUD cạnh Gõ mõ (biểu tượng đầu trâu vẽ bằng code, phím tắt W), chỉ có ở màn được bật trong dữ liệu màn (Màn 3, 4); Màn 1–2 không có nút. Chỉ dùng trong Ban đêm; sẵn sàng khi đợt 1 bắt đầu.
- [ ] **V1-SKL-02** [T2] Bấm nút/W → chế độ chọn vùng: vòng bán kính 2.0 ô theo con trỏ; bấm/chạm 1 ô trong lưới → kích hoạt tại tâm ô đó. Esc, chuột phải hoặc bấm lại nút → huỷ, không tốn hồi chiêu. Cảm ứng: chạm nút rồi chạm ô; vòng hiện ở ô vừa chạm trước khi kích hoạt không bắt buộc.
- [ ] **V1-SKL-03** [T2] Kích hoạt: mọi quái mặt đất không phải boss có tâm trong vùng nhận 20 dame (trừ giáp như đòn thường), bị đẩy lùi tối đa 3 ô **ngược theo chính đoạn đường nó đã đi**, rồi choáng 1.0 s (đứng yên, không phá luỹ), sau đó tính lại đường từ vị trí mới.
- [ ] **V1-SKL-04** [T2] Đẩy lùi dừng sớm (không vượt qua) khi gặp ô luỹ còn máu, ô không phải Đường, ô cửa rừng, hoặc hết đoạn đã đi. Không quái nào kết thúc ở ô luỹ còn máu hay ô Cản (trừ Rắn độc, V1-SNK-03). Quái đang phá luỹ bị đẩy thì ngừng phá; luỹ giữ nguyên máu.
- [ ] **V1-SKL-05** [T2] Boss trong vùng: nhận dame, không bị đẩy/choáng, bị chậm 50% trong 3 s. Ma trơi không bị ảnh hưởng. Bẫy **không** kích hoạt khi quái bị đẩy lùi qua; kích hoạt bình thường khi quái đi tiến lại vào ô bẫy.
- [ ] **V1-SKL-06** [T2] Hồi chiêu 40 s tính từ lúc kích hoạt; nút có lớp quạt + số giây; bấm khi đang hồi không tác dụng; tạm dừng → dừng hồi chiêu/choáng/chậm; x2 → nhanh gấp đôi; "Chơi lại" → reset.
- [ ] **V1-SKL-07** [T2] Hình + tiếng: đàn trâu (≥ 3 con vẽ bằng code) chạy qua vùng trong ≤ 1 s, có bụi; quái bị đẩy trượt lùi thấy được (không dịch chuyển tức thời), có dấu choáng; SFX tù và/tiếng trâu tổng hợp Web Audio, tuân theo tắt tiếng. Với 50 quái + 1 lần Gọi trâu vẫn đạt KT-05.
- [ ] **V1-SKL-08** [T2] Lần đầu (theo save) đợt 1 Màn 3 bắt đầu: 1 câu thoại của nhân vật chăn trâu (lấy từ file truyện) + làm nổi nút Gọi trâu; tự tắt sau 6 s hoặc khi dùng kỹ năng; không tạm dừng game; không hiện lại.
- [ ] **V1-SKL-09** [T2] Vitest trên bản đồ mẫu: đẩy đúng số ô theo đường đã đi; dừng trước luỹ; không đẩy qua cửa rừng; boss chỉ chậm; Ma trơi không đổi; quái tính lại đường sau choáng; bẫy không kích hoạt khi bị đẩy.
- [ ] **V1-SKL-10** [T2] Toàn bộ số liệu Bảng K nằm trong file dữ liệu (cạnh `SKILL_MO` trong `src/data/config.ts` hoặc file riêng).

### V1-SNK — Quái Rắn độc (Should — cắt đầu tiên, quyết C1 ngày 20/12; số liệu Bảng R)
- [ ] **V1-SNK-01** [T2] Rắn độc có chỉ số Bảng R; hình vẽ riêng, phân biệt Rắn con bằng hình dáng (dài hơn, đầu tam giác, khoang), không chỉ khác màu; biểu tượng có trên nút đợt (GP-07).
- [ ] **V1-SNK-02** [T2] Tìm đường: ô luỹ còn máu có chi phí 2 với Rắn độc; Rắn độc không bao giờ phá luỹ; trong ô luỹ tốc ×0.5; luỹ không mất máu. Kiểm trên Màn 1 với luỹ ở (9,8): Chuột đi vòng (34 ô), Rắn độc đi thẳng xuyên luỹ (26 ô).
- [ ] **V1-SNK-03** [T2] Rắn độc kích hoạt bẫy như quái đất; không phải quái nhỏ (hố chông gây 120 dame, không giết ngay); bị Gọi trâu đẩy lùi được cả qua/vào ô luỹ (vì nó đi được ô đó).
- [ ] **V1-SNK-04** [T2] Lần đầu (theo save) Rắn độc xuất hiện: 1 câu thoại trong trận từ file truyện ("luồn qua khe tre"), tự tắt sau 3 s, không tạm dừng.
- [ ] **V1-SNK-05** [T2] Cắt C1 = 1 cờ dữ liệu: đợt dùng cột C1, không còn Rắn độc, thoại hay biểu tượng của nó; không sửa logic.
- [ ] **V1-SNK-06** [T2] Vitest: chi phí tìm đường của Rắn độc, luỹ không mất máu khi Rắn độc đi qua.

### V1-STORY — Cốt truyện rút gọn (Must; tranh có C2)
- [ ] **V1-STORY-01** [T2] Mọi tên riêng (làng, nhân vật người, con trâu, tên vùng kế tiếp) và toàn bộ thoại, lời đề tranh, chữ màn "Còn tiếp", link kênh nằm trong **1 file dữ liệu** (vd `src/data/story.ts`): bảng `id → tên hiển thị`; thoại tham chiếu nhân vật bằng `id` và chèn tên bằng mã giữ chỗ (vd `{moc}`, `{lang}`). Kiểm: đổi 1 tên trong bảng → đổi ở mọi chỗ hiển thị; tìm "Trúc Nguyệt", "Mộc", "Bé Sen", "Cụ Từ", "Mộng", "Bác Thạch", "Cô Điệp" trong `src/` ngoài file này → 0 kết quả.
- [ ] **V1-STORY-02** [T2] Lần đầu vào mỗi màn (trước Ban ngày): thoại 2–4 câu; mỗi câu có chân dung vẽ bằng code (khung tròn đỏ son), tên, chữ ≤ 2 dòng ở 844×390; sang câu bằng chạm/click/Space/Enter; nút "Bỏ qua" bỏ hết. Chơi lại màn đó không hiện lại. Đóng xong → thao tác trận dùng được ngay (không kẹt input).
- [ ] **V1-STORY-03** [T2] Lần đầu vào Màn 1: Tranh 1 (mở đầu) → thoại Màn 1 → hướng dẫn, đúng thứ tự.
- [ ] **V1-STORY-04** [T2, quyết C2 ngày 20/12] Tranh vẽ bằng Canvas/SVG trên nền giấy dó, khung viền mực, lời đề 2 câu lục bát dưới tranh; không dùng file ảnh; hiển thị đủ tranh + lời đề, không bị cắt ở 1280×720, 800×600, 844×390; chuyển bằng chạm/click/Space; có "Bỏ qua".
- [ ] **V1-STORY-05** [T2] Thắng Màn 4 lần đầu (bất kỳ độ khó): màn Thắng → "Tiếp" → thoại kết (nếu có) → Tranh 2 → màn "Còn tiếp: <tên vùng 2>" có lời kêu gọi theo dõi kênh + nút "Về menu". Link kênh lấy từ file truyện, mở tab mới; để trống → không hiện link.
- [ ] **V1-STORY-06** [T2] Thoại trong trận (1 câu, tự tắt, không tạm dừng, không che HUD/nút) cho: boss xuất hiện lần đầu (Màn 4), V1-SKL-08, V1-SNK-04.
- [ ] **V1-STORY-07** [T2] Tổng chữ thoại + lời đề + màn "Còn tiếp" ≤ 400 từ; có test/script đếm chạy trong `npm run check`.
- [ ] **V1-STORY-08** [T2] Trước khi có bản duyệt, DEV dùng chữ nháp từ `business/story.md` §4a. Sau khi chủ nhân duyệt thoại (19–20/12) và chốt Q3, thay chữ/tên chỉ bằng sửa file truyện (không đổi file nào khác trong `src/`).
- [ ] **V1-STORY-09** [T2] Cắt C2 = 1 cờ dữ liệu: thay tranh bằng màn chữ trên nền giấy + chân dung + lời đề lục bát; luồng V1-STORY-03/05 giữ nguyên.

### V1-ANA — Analytics không cookie, đếm lỗi JS, `/privacy` (Must; C5)
- [ ] **V1-ANA-01** [T2] Analytics gói trong 1 mô-đun (vd `src/core/analytics.ts`), cấu hình bằng biến môi trường lúc build. Không cấu hình (mặc định, `npm run dev`, build local) → **0 request** ra ngoài (kiểm tab Network). Có cấu hình → request chỉ tới endpoint đã cấu hình (+ beacon Cloudflare Web Analytics nếu chủ nhân bật trên Pages). Không tải script bên thứ ba ngoài beacon Cloudflare.
- [ ] **V1-ANA-02** [T2] Không cookie, không dùng localStorage/sessionStorage cho analytics, không ID người chơi lâu dài, không fingerprint; 1 lượt tải trang = 1 phiên. Kiểm DevTools Application: không cookie, không khoá mới ngoài save game.
- [ ] **V1-ANA-03** [T2] Gửi đúng sự kiện và tham số ở Bảng A, không gì khác; mọi sự kiện kèm `version` và `host` (`pages` / `itch` / `other` theo hostname).
- [ ] **V1-ANA-04** [T2] `window.onerror` + `unhandledrejection` → `js_error` với mã gộp (hash thông điệp + tên tệp:dòng đầu tiên; không URL đầy đủ, không query); cùng mã gửi 1 lần/phiên, tối đa 5 lỗi/phiên; lỗi đầu tiên trong phiên gửi thêm `session_error` (tỉ lệ phiên không lỗi = 1 − session_error/session_start). Lỗi trong chính mô-đun analytics không gây lỗi khác hay vòng lặp.
- [ ] **V1-ANA-05** [T2] Gửi không chặn game: mất mạng/bị chặn quảng cáo → im lặng, không lỗi console; `level_quit` khi đóng tab dùng `navigator.sendBeacon` hoặc `fetch(..., {keepalive: true})`.
- [ ] **V1-ANA-06** [T2] `?debug=1` → không gửi, in sự kiện ra console (để QA kiểm); `navigator.doNotTrack === '1'` → không gửi.
- [ ] **V1-ANA-07** [T2] Trang `/privacy` tĩnh trong cùng bản build (vd `privacy/index.html`), tiếng Việt + 1 đoạn tiếng Anh: thu gì (Bảng A, lỗi JS, thống kê trang), không thu gì (cookie, ID lâu dài, dữ liệu cá nhân), bên thứ ba (Cloudflare, dịch vụ đếm sự kiện đã chọn), tiến trình lưu trên máy người chơi + cách xoá (nút "Xoá tiến trình"), liên hệ. Email liên hệ do chủ nhân cung cấp; còn trống → chặn phát hành. Mở được từ màn Thông tin (V1-REL-07) trên Pages và trong itch (link tương đối, tab mới).
- [ ] **V1-ANA-08** [T3] Trên link preview đã cấu hình: 1 lượt Màn 1 (có hướng dẫn, thắng), 1 lượt thua, 1 lần thoát giữa trận, 1 lỗi thử (nút debug) → mỗi sự kiện có trên dashboard dịch vụ trong ≤ 30 phút với đúng tham số (chủ nhân mở dashboard cùng draco).
- [ ] **V1-ANA-09** [T2] Cắt C5 (23/12) = tắt mô-đun sự kiện bằng cấu hình, chỉ giữ Cloudflare Web Analytics; `/privacy` có đoạn tương ứng cho cả 2 trường hợp, chọn bằng cùng cấu hình.

### V1-TEST — Công cụ kiểm thử (Must)
- [ ] **V1-TEST-01** [T1] Vitest cài vào repo; `npm test` chạy được; có ca hồi quy tìm đường Màn 1 (26 → 34 ô với luỹ (9,8)) và chi phí ô luỹ (Chuột ≈ 49, Thằn lằn ≈ 11.5, Cọp ≈ 4.4, Boss ≈ 2.1).
- [ ] **V1-TEST-02** [T1] `npm run check` = typecheck + `npm test` + build + mô phỏng smoke (5 lượt/màn ở Thường); chạy không cần mạng; xanh là điều kiện trước khi DEV báo xong mỗi phần.
- [ ] **V1-TEST-03** [T1 khung, T2 đủ 4 màn + kỹ năng] `npm run sim -- --level <1-4|all> --difficulty <easy|normal|nightmare|all> --bot <naive|good> --runs 50` chạy headless trên Node, in bảng markdown: tỉ lệ thắng, phân bố sao, đợt thua phổ biến. Bot "Ngây thơ": tháp rẻ gần đường, nâng cấp khi dư, không luỹ/kỹ năng. Bot "Khá": luỹ kéo dài đường, tháp ở điểm hội tụ, dùng Gõ mõ + Gọi trâu khi đông quái. Kết quả 23/12 và 29/12 dán vào `status.md`. MVP còn `Math.random` → dùng tỉ lệ trung bình, không đòi tất định.
- [ ] **V1-TEST-04** [T1, nút mới thêm ở T2] `?debug=1` thêm: chọn độ khó + mở Ác mộng, hồi chiêu kỹ năng ngay, sinh 10 Rắn độc (nếu bật), đặt lại cờ đã xem truyện/gợi ý, gây 1 lỗi JS thử, in sự kiện analytics ra console.

### V1-REL — Phát hành & hạ tầng (Must)
- [ ] **V1-REL-01** [T1] DEV: cấu hình Pages (vd `wrangler.toml`) + `npm run deploy:preview` (build + `wrangler pages deploy dist --branch preview`) và `npm run deploy:prod`; tên project Pages lấy từ cấu hình/biến môi trường, không viết cứng tài khoản. **Chủ nhân:** tạo tài khoản Cloudflare, chạy `npx wrangler login` trên máy mình, chạy lệnh deploy (lần đầu tạo project).
- [ ] **V1-REL-02** [T1] Có ≥ 1 link preview `*.pages.dev` do chủ nhân deploy trước 16/12, chạy đủ game (KT-02) gồm chọn độ khó; Kuroko ghi link vào `status.md`.
- [ ] **V1-REL-03** [T1] `public/_headers` cho Pages: `/assets/*` (tên có hash) cache dài hạn `immutable`; `index.html` và `/privacy/` `no-cache` — bản vá tới người chơi ngay sau deploy.
- [ ] **V1-REL-04** [T1] DEV: `npm run itch:push` (`butler push dist <user>/<game>:html5 --userversion <version>`, user/game từ biến môi trường; cùng `dist/` với Pages). Game chạy trong khung nhúng itch (kích thước DEV đề xuất trong `docs/RELEASE.md`, ≥ 960×540), nút toàn màn hình dùng được, điện thoại ngang chơi được. **Chủ nhân:** tạo tài khoản itch.io, tạo trang dự án (loại HTML, chế độ Draft/Restricted), cài butler + `butler login`, chạy push lần đầu, tick "played in the browser", đặt kích thước nhúng, bật "Mobile friendly" + "Fullscreen button", tắt/để 0 USD mục ủng hộ.
- [ ] **V1-REL-05** [T1] Gắn tên miền sau không sửa code: mọi đường dẫn trong game tương đối (`base './'`); URL tuyệt đối duy nhất (Open Graph, canonical) sinh lúc build từ biến `SITE_URL`; tìm `pages.dev` trong `src/` → 0 kết quả. Gắn domain = chủ nhân thêm Custom domain trong Pages + đổi `SITE_URL` + build/deploy lại.
- [ ] **V1-REL-06** [T1] `docs/RELEASE.md` tiếng Việt, làm theo được không cần DEV, đánh dấu rõ bước **chủ nhân** làm: (a) Cloudflare: tạo tài khoản, login wrangler, deploy preview/prod, đặt `SITE_URL`, bật Web Analytics, gắn domain sau; (b) itch.io: tạo trang, cài/login butler, push, cấu hình nhúng, Restricted → Public, mật khẩu playtest; (c) dịch vụ đếm sự kiện: tạo site, đưa mã site vào biến môi trường (mã site không phải mật khẩu; token/mật khẩu không bao giờ đưa cho agent); (d) quy trình phát hành 1 bản: check → deploy prod → itch push → kiểm nhanh 5 bước; (e) quay lui về bản trước trên Pages và itch.
- [ ] **V1-REL-07** [T2] Màn "Thông tin" từ menu chính: phiên bản (từ `package.json`), credits (font Be Vietnam Pro, Playfair Display — SIL OFL 1.1; danh sách người playtest từ file dữ liệu), link Chính sách quyền riêng tư, liên hệ. Tệp giấy phép OFL có trong `dist/`.
- [ ] **V1-REL-08** [T2] Nhãn "Beta" ở menu bật/tắt bằng biến build (vd `VITE_RELEASE_LABEL=beta`); bỏ nhãn ngày 7/1 chỉ bằng build lại. Phiên bản: `1.0.0-beta.N` trước 7/1, `1.0.0` ngày 7/1, vá `1.0.x`.
- [ ] **V1-REL-09** [T2, cảnh Ban ngày/Ban đêm có trước 18/12 cho video 1] Xuất PNG từ renderer lặp lại được (script hoặc `?debug=1&shot=<cảnh>`): 1280×720 cho Ban ngày Màn 1 có luỹ + đường dự kiến, Ban đêm đông quái, boss, Gọi trâu đang chạy; thumbnail 630×500 **[KC]**; sprite từng tháp/quái nền trong suốt. Dùng cho itch và phòng Content (không ảnh Figma).
- [ ] **V1-REL-10** [T3] Trang Pages có thẻ Open Graph (title, description, `og:image` tuyệt đối từ `SITE_URL`, 1200×630), favicon xuất từ renderer, `robots.txt`; kiểm bằng xem nguồn HTML + chủ nhân dán link vào Messenger/Zalo thấy ảnh xem trước.
- [ ] **V1-REL-11** [T3] Hiệu năng (`engineering/testing.md` §6 trừ Vô tận): FPS TB ≥ 55 trên desktop P0, ≥ 45 trên Android tầm thấp với 50 quái + 15 tháp + 1 lần Gọi trâu; tới Menu chính ≤ 3 s với "Fast 4G" giả lập từ link preview; `dist/` ≤ 3 MB.
- [ ] **V1-REL-12** [T3] Draco hồi quy toàn bộ AC MVP (đã điều chỉnh theo bảng trên) + toàn bộ AC v1.0 trên Chrome desktop, và ma trận P0 `engineering/testing.md` §5 (trừ iframe cổng); kết quả vào `qa-report.md`.
- [ ] **V1-REL-13** [T3, 30/12] RC: `npm run check` xanh; 0 P0/P1 mở; tiêu chí `engineering/testing.md` §0 có kết quả trong `qa-report.md` (trừ phần playtest/chủ nhân); bản RC đã ở preview và itch (Restricted). **Chủ nhân:** chơi RC, đồng ý hoặc trả lỗi.
- [ ] **V1-REL-14** [T4] 2/1: **chủ nhân** chạy `deploy:prod` (lần production đầu tiên) + chuyển trang itch sang Public; draco kiểm nhanh 5 bước trên link công khai trong 1 giờ. 7/1: build không nhãn Beta, **chủ nhân** deploy + push itch.

## Bảng số liệu khởi điểm (chỉnh khi cân bằng, ghi thay đổi vào `status.md`)

**Bảng M — Màn chơi v1.0** (tre là mức Thường)
| Màn | Tên | Cửa | Đợt | Tre đầu | Hệ số máu | Kỹ năng | Ghi chú |
|---|---|---|---|---|---|---|---|
| 1 | Bờ ruộng đầu làng | 1 | 5 | 200 | ×1.0 | Gõ mõ | như MVP |
| 2 | Bến sông | 2 | 7 | 250 | ×1.2 | Gõ mõ | như MVP |
| 3 | Cánh đồng khô (mới) | 2 | 6 | 300 | ×1.2 | Gõ mõ, Gọi trâu | V1-MAP-02 |
| 4 | Gò đình | 2 | 8 | 350 | ×1.25 (chỉnh theo V1-MAP-06) | Gõ mõ, Gọi trâu | bản đồ + đợt Màn 3 MVP; boss đợt 8 |

**Bảng W — Đợt Màn 3, 4** (khoảng xuất như MVP; Rắn độc 1.0 s; 2 cửa chia luân phiên)
| Đợt | Màn 3 — có Rắn độc | Màn 3 — C1 | Màn 4 — có Rắn độc | Màn 4 — C1 |
|---|---|---|---|---|
| 1 | 14 Chuột | 14 Chuột | 15 Chuột | 15 Chuột |
| 2 | 10 Chuột + 4 Thằn lằn | như trái | 10 Chuột + 4 Thằn lằn | như trái |
| 3 | 8 Ma trơi + 4 Cọp | như trái | 12 Ma trơi + 4 Cọp | như trái |
| 4 | 15 Chuột + 6 Rắn độc | 15 Chuột + 4 Thằn lằn | 25 Chuột + 4 Thằn lằn | như trái |
| 5 | 10 Ma trơi + 5 Thằn lằn + 4 Cọp | như trái | 10 Ma trơi + 6 Cọp + 4 Rắn độc | 10 Ma trơi + 6 Cọp |
| 6 | 20 Chuột + 6 Rắn độc + 5 Cọp | 25 Chuột + 3 Thằn lằn + 5 Cọp | 15 Chuột + 8 Thằn lằn + 6 Cọp | như trái |
| 7 | — | — | 30 Chuột + 12 Ma trơi + 6 Rắn độc | 30 Chuột + 12 Ma trơi |
| 8 | — | — | Boss + 10 Chuột + 4 Cọp | như trái |

**Bảng D — Độ khó** (hệ số toàn cục)
| | Dễ | Thường | Ác mộng |
|---|---|---|---|
| Máu quái (mọi loại) | ×0.75 | ×1.0 | ×1.4 |
| Tốc quái | ×1.0 | ×1.0 | ×1.1 |
| Tre đầu (làm tròn xuống bội 5) | ×1.25 | ×1.0 | ×0.85 |
| Ví dụ tre Màn 1 / Màn 4 | 250 / 435 | 200 / 350 | 170 / 295 |
| Mở | luôn | luôn | sau khi thắng Màn 4 ở Thường |
| Mô tả 1 câu | "Quái yếu hơn, nhiều tre hơn — cho người mới." | "Đúng ý đồ thiết kế." | "Quái lì và nhanh hơn, ít tre — cho tay lão luyện." |

**Bảng K — Gọi trâu**
| Thông số | Giá trị |
|---|---|
| Phím tắt / màn có | W / Màn 3, 4 (cờ trong dữ liệu màn) |
| Vùng tác dụng | tròn bán kính 2.0 ô, tâm do người chơi chọn |
| Dame | 20 mỗi quái đất (trừ giáp) |
| Đẩy lùi | tối đa 3 ô theo đường đã đi; trượt ~6 ô/s (≤ 0.5 s) |
| Choáng sau đẩy | 1.0 s |
| Boss | không đẩy, không choáng; chậm 50% trong 3 s |
| Ma trơi | không ảnh hưởng |
| Hồi chiêu | 40 s; sẵn sàng khi đợt 1 bắt đầu |

**Bảng R — Rắn độc**
| Máu | Giáp | Tốc | Thưởng tre | Trừ máu đình | Phá luỹ | Chi phí ô luỹ | Nhân hệ số máu màn | Quái nhỏ | Miễn Bỏng |
|---|---|---|---|---|---|---|---|---|---|
| 70 | 0 | 1.0 (×0.5 trong ô luỹ) | 6 | 2 | không | 2 | có | không | không |

**Bảng B — Khung cân bằng mô phỏng** (50 lượt/màn/độ khó; `engineering/testing.md` §0, §3)
| Độ khó | Bot Ngây thơ | Bot Khá |
|---|---|---|
| Dễ | ≥ 85% | ≥ 98% |
| Thường | 15–50% (Màn 1 được phép cao hơn — màn dạy chơi) | 60–90% |
| Ác mộng | ≤ 5% | 10–40% (lệch lúc 23/12 → C3) |

**Bảng A — Sự kiện analytics** (mọi sự kiện kèm `version`, `host`)
| Sự kiện | Khi | Tham số |
|---|---|---|
| `session_start` | tới Menu chính lần đầu trong lượt tải | `ref` (`tiktok`/`fb`/`yt`/`other`/trống, từ `?ref=`), `device` (`touch`/`desktop`), họ trình duyệt (`chrome`/`safari`/`firefox`/`other`) |
| `tutorial_step` | xong hoặc bỏ qua 1 bước hướng dẫn | `step` (1–7), `skipped` |
| `story` | đóng tranh/thoại trước màn/kết | `id` đoạn, `skipped` |
| `level_start` | vào Ban ngày | `level` (1–4), `difficulty`, `attempt` (1, 2, 3, 4+) |
| `level_end` | Thắng hoặc Thua | `level`, `difficulty`, `result`, `stars`, `wave` (khi thua), `shrine_hp`, `duration` (làm tròn 30 s), `attempt`, `mo_uses`, `trau_uses` |
| `level_quit` | rời trận chưa kết thúc (Chọn màn/Menu từ Tạm dừng, Chơi lại giữa trận, đóng tab) | `level`, `difficulty`, `wave` |
| `js_error` / `session_error` | V1-ANA-04 | `code` (mã gộp), họ trình duyệt |

## Giả định v1.0
- **Gọi trâu chọn vùng** (2 thao tác, như đặt công trình) thay vì tác dụng toàn bản đồ: hợp trụ cột "uốn đường"
  (chọn đúng khúc đường vòng), giữ sức mạnh vừa phải. Đẩy lùi theo đoạn đường quái đã đi (MVP đã lưu `trail`) nên
  không bao giờ xuyên luỹ/ô Cản.
- Gọi trâu chỉ có ở Màn 3–4 (theo tiến độ học `business/prd.md`), kể cả khi chơi lại Màn 1–2; đổi được bằng dữ liệu màn.
- Độ khó không đổi máu đình, mốc sao, thưởng; mở khoá màn tính chung; Ác mộng mở sau Màn 4 Thường (theo `business/prd.md`
  4.2). Không đổi độ khó giữa trận.
- `skill_use` của `engineering/tech.md` gộp vào `level_end` (`mo_uses`, `trau_uses`) để giảm số request với dịch vụ miễn phí.
  Thêm `story` và `session_error` để đo bỏ qua thoại và tỉ lệ phiên không lỗi. Dịch vụ đếm sự kiện cụ thể (vd
  GoatCounter) và cách mã hoá tham số do DEV chọn trong khuôn `engineering/tech.md`; điều khoản miễn phí, hạn mức là **[KC]**.
- Cloudflare Web Analytics chỉ chắc chạy trên bản Pages (bật trong dashboard); trên itch chỉ có sự kiện game +
  thống kê của itch **[KC]**.
- Save v1 giữ nguyên (không xoá) để quay lui được; chuyển một chiều v1 → v2. Bản itch và bản `pages.dev` khác
  origin nên tiến trình lưu riêng — chấp nhận ở v1.0.
- Vì chưa được commit: không CI GitHub, không preview tự động theo nhánh; preview = `wrangler pages deploy --branch
  preview` từ máy chủ nhân. Production lần đầu là ngày 2/1; trước đó chỉ có preview + itch Restricted.
- Thoại/tranh chỉ tự hiện lần đầu; xem lại bằng "Xoá tiến trình" (hoặc nút debug), không làm nút "Xem lại truyện".
- Rắn độc không là quái nhỏ (để khác Rắn con); không có hiệu ứng "độc" vì v1.0 chưa có dân quân.
- Trong T1, Màn 3 là bản tạm (sao chép Màn 2) để làm save v2 và luồng 4 màn trước; bản đồ thật làm ở T2.
- Tiếng Anh chỉ có ở 1 đoạn trên `/privacy` và mô tả itch (aquila); trong game chỉ tiếng Việt.
- Số liệu ở các bảng trên là khởi điểm; hành vi đúng mô tả AC là tiêu chí pass, giá trị được chỉnh khi cân bằng.

## Câu hỏi mở (không chặn T1)
1. Chủ nhân có cho phép hercules tự chạy `npm run deploy:preview` trên phiên wrangler chủ nhân đã đăng nhập (agent
   không thấy/nhập token) để giảm việc cho chủ nhân không? Mặc định: **không**, chủ nhân tự chạy. Production và
   itch Public luôn do chủ nhân bấm.
2. Email liên hệ ghi trên `/privacy` và màn Thông tin (nên là hộp thư riêng cho game) — cần trước 20/12.

## Việc chủ nhân phải tự làm (agent không làm thay)
| Hạn | Việc | Liên quan |
|---|---|---|
| 12/12 | Duyệt requirement v1.0 này; tạo tài khoản Cloudflare và itch.io | V1-REL-01, 04 |
| 14/12 (sau khi DEV báo sẵn sàng) | Theo `docs/RELEASE.md`: `npx wrangler login`, chạy `npm run deploy:preview` lần đầu, gửi link cho Kuroko | V1-REL-02 |
| 14–16/12 | Kiểm máy thật cùng draco: iPhone Safari, Android, Safari Mac; nghe âm thanh; xác nhận quái đêm dễ nhìn | V1-FIX-01, 05, 06 |
| 16/12 | itch.io: tạo trang Draft/Restricted, cài + `butler login`, chạy `npm run itch:push` lần đầu, cấu hình nhúng | V1-REL-04, V1-FIX-07 |
| 16/12 | Chốt Q3 (tên làng/nhân vật/giọng kể) | V1-STORY-01, 08 |
| 19–20/12 | Duyệt thoại vùng 1 của orion | V1-STORY-08 |
| 20/12 | Tạo tài khoản dịch vụ đếm sự kiện, đưa **mã site** (không phải mật khẩu) cho DEV; bật Cloudflare Web Analytics cho project Pages; cung cấp email liên hệ | V1-ANA-01, 07 |
| 17–23/12 (mỗi lần DEV báo) | Chạy `deploy:preview` (trừ khi đã cho phép ở Câu hỏi mở 1) | V1-MAP-05 |
| 24/12 | Đặt mật khẩu/link riêng trang itch cho playtest 26–28/12 | `business/roadmap.md` T3 |
| 28/12 | Dán link Pages vào Messenger/Zalo kiểm ảnh xem trước; mở dashboard analytics cùng draco | V1-REL-10, V1-ANA-08 |
| 30/12 | Chơi RC, đồng ý hoặc trả lỗi | V1-REL-13 |
| 2/1/2027 | `npm run deploy:prod` + chuyển itch sang Public (soft launch Beta) | V1-REL-14 |
| 7/1/2027 | Deploy bản không nhãn Beta (Pages + itch) | V1-REL-08, 14 |
| Khi mua tên miền | Thêm Custom domain trong Pages, đổi `SITE_URL`, báo DEV build lại | V1-REL-05 |
| Khi muốn | Đồng ý commit → mở repo GitHub + CI (tuỳ chọn) | Ràng buộc chung |

## Tổng hợp AC v1.0
| Nhóm | Số AC | T1 | T2 | T3 | T4 |
|---|---|---|---|---|---|
| V1-FIX | 7 | 7 (FIX-05 chốt lại ở T3) | | | |
| V1-DIFF | 8 | 7 | 1 (chạy lại T3) | | |
| V1-SAVE | 4 | 4 | | | |
| V1-MAP | 6 | 1 | 5 | | |
| V1-SKL | 10 | | 10 | | |
| V1-SNK (Should) | 6 | | 6 | | |
| V1-STORY | 9 | | 9 | | |
| V1-ANA | 9 | | 8 | 1 | |
| V1-TEST | 4 | 4 | | | |
| V1-REL | 14 | 6 | 3 | 4 | 1 |
| **Tổng** | **77** | **29** | **42** | **5** | **1** |
