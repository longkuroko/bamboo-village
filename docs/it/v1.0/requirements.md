# v1.0 — Bản Đồng bằng

Ngày: 2026-12-11 (sửa lần 1 cùng ngày theo trọng tâm mới) · BA: pegasus · Trạng thái: **chờ chủ nhân duyệt (R9, hạn 13/12)**
AC MVP gốc (MP/GP/TB/QB/KN/UI/KT): `../mvp/requirements.md`.
Nguồn: `data/products/thu-thanh-lang-tre/` — **`releases/v1.0-dong-bang.md` (§0 trọng tâm mới, §2.1 H1–H16, §2.2, Bảng S, Bảng L,
§5.1 R10, §6 C1–C10, mục "Thay đổi cho requirement")**, `business/roadmap.md`, `business/prd.md` §5.0, `engineering/tech.md`,
`engineering/testing.md` §0, §5, §6, `business/go-live.md` §0, `business/story.md` §4a, §7, §8.
Code: `~/Projects/thu-thanh-lang-tre` = repo `github.com/longkuroko/bamboo-village`, nhánh `main`, tag `mvp-demo` (giữ cấu trúc MVP).

**Trọng tâm (chủ nhân, 11/12):** v1.0 dồn công vào **luật chơi, bối cảnh, hình ảnh, quái, cảnh quan** để lên production sớm;
phần hệ thống cắt tới mức tối thiểu, phần còn lại sang **v1.1 "Bản Rường cột"** (`releases/v1.1-ruong-cot.md`).

**Mốc:** T1 = Tuần 1 (10–16/12) · T2 = Tuần 2 (17–23/12, kiểm giữa tuần 20/12, **đóng tính năng 23/12**) ·
T3 = Tuần 3 (24–30/12, **RC 30/12**) · T4 = Tuần 4 (soft launch 2/1/2027, launch 7/1/2027).
Nhãn `[T1]`… = tuần phải xong (draco đã đóng). Sau 23/12 chỉ sửa lỗi, chỉnh số và "chỉnh hình" (màu, vị trí, mật độ trang trí,
tốc hiệu ứng); **không** thêm loại trang trí/hiệu ứng mới.

**Cách đọc nhãn**
- AC mới: `[Must · H1 · T1]` = mức MoSCoW · mã hạng mục (`releases/v1.0-dong-bang.md` §2.1) · tuần phải xong.
- AC cũ: mức MoSCoW ghi ở tiêu đề nhóm; `(sửa 11/12)` = nội dung đổi/mở rộng; `(giảm 11/12)` = bớt phạm vi;
  `~~…~~ [Dời v1.1]` = phần bị dời (giữ chữ để QA và lịch sử không gãy); `[Gộp vào …]` = AC gộp vào AC khác.
- **[GĐ]** = số/ngưỡng giả định, chỉnh được khi cân bằng hoặc "chỉnh hình" (ghi thay đổi vào `status.md`). **[KC]** = chưa kiểm chứng.

## Ràng buộc chung
- **Git (thay ràng buộc cũ "không commit", vì KT-C1 = Có ngày 11/12):**
  - Làm trên nhánh `main` của `github.com/longkuroko/bamboo-village` (quy trình nhánh/CI đầy đủ → v1.1).
  - Commit nhỏ, mỗi commit một phần việc; message có mã AC: `feat(V1-SCN-03): cổng làng màn 1`, `fix(V1-FIX-02): …`,
    `test(V1-SKL-09): …`, `chore(V1-REL-03): …`; nhiều AC thì `feat(V1-DIFF-01,V1-DIFF-04): …`.
  - Chỉ push khi `npm run build` qua (trước khi báo xong một phần việc thì `npm run check` phải xanh, V1-TEST-02).
  - **Không** force-push, **không** xoá hay di chuyển tag đã push (kể cả `mvp-demo`). RC lỗi → tag RC mới (tăng N).
  - Tag phát hành trên `main`, đặt đúng commit đã deploy: `web-v1.0.0-rc.N` (RC), `web-v1.0.0-beta.1` (bản chơi thử, chỉ khi
    R10 = Có), `web-v1.0.0` (phát hành), `web-v1.0.x` (vá). Chỉ đặt tag phát hành khi Kuroko đã ghi trong `status.md` rằng
    chủ nhân đồng ý (tag RC: sau khi draco xác nhận RC). Rollback = build + deploy lại từ tag trước (V1-REL-06).
  - Không commit bí mật: `.gitignore` có `.env*` (trừ `.env.example`); mã site analytics, tên project Pages, user itch nằm
    trong biến môi trường. DEV ghi hash commit khi báo xong phần việc trong `status.md`; draco ghi hash đã kiểm trong `qa-report.md`.
- **Deploy:** preview vẫn do chủ nhân chạy từ máy mình (`npm run deploy:preview`) **cho tới khi chủ nhân quyết R12** (nối
  Cloudflare Pages với GitHub, hạn 14/12). Production luôn do chủ nhân bấm.
- Agent **không** tạo tài khoản, không đăng nhập, không nhập/lưu/đọc mật khẩu hay token, không chạy lệnh deploy/publish.
  Các bước đó ghi rõ **Chủ nhân:** trong AC; DEV chỉ chuẩn bị config, script, tài liệu.
- Không thêm phạm vi ngoài `releases/v1.0-dong-bang.md` §2.1; mọi thứ khác (gồm các việc hệ thống ở §2.2 cột "Dời") → v1.1+.
- Không viết cứng tên miền; mặc định `*.pages.dev`, gắn domain sau không sửa code (V1-REL-05).
- **Cảnh quan chỉ trang trí:** không đổi loại ô (Đất xây / Đường / Cản / Cửa rừng / Đình) ở Màn 1, 2, 4 so với tag `mvp-demo`;
  Màn 3 theo V1-MAP-02. Cảnh/thời tiết/hiệu ứng không đổi bất kỳ chỉ số hay luật nào.
- **Mọi hình vẽ bằng Canvas 2D (hoặc CSS/SVG cho UI) như MVP**, không file ảnh/âm thanh trong game (ngoại lệ: favicon và ảnh
  OG xuất từ renderer, V1-REL-10); `dist/` ≤ 3 MB. Logic trong `src/game/` không gọi DOM/`window` (quy ước V2, không có AC riêng);
  phần vẽ nằm ở `render.ts`, `terrain.ts`, `sprites.ts`, `fx.ts` hoặc file vẽ mới cạnh đó.
- **Mỗi hạng mục Should/Could và mỗi điểm cắt có 1 cờ dữ liệu** (Bảng F) để tắt mà không sửa logic; cờ tắt → không còn dấu vết
  hạng mục đó (hình, chữ, âm, biểu tượng) và mọi AC Must vẫn đạt.

## Hercules làm được ngay từ 12/12 (trước khi R9 được duyệt)
Các AC dưới đây **không đổi** so với bản 77 AC (hoặc chỉ bớt việc), không phụ thuộc R9. Thứ tự gợi ý:
1. **V1-FIX-01..07** (FIX-04 nay không cần Vitest).
2. **V1-SAVE-01..04**: làm các trường của bản 77 AC trước; trường mới của SAVE-01 (thẻ quái, "Giảm hiệu ứng"…) thêm sau R9
   — thêm trường không phá save nhờ V1-SAVE-03 (sửa).
3. **V1-DIFF-01..07**.
4. **V1-MAP-01** (luồng 4 màn, Màn 3 tạm), **V1-MAP-02** (bản đồ thật Màn 3 "Cánh đồng khô"), **V1-MAP-03** (phần quy tắc ô Cản mới).
5. **V1-TEST-01, 02**, khung **V1-TEST-03**, các nút cũ của **V1-TEST-04**.
6. **V1-REL-03, 04, 05, 07**; **V1-REL-01** phần script `wrangler pages deploy` (cần cho tới khi R12 quyết).
7. Nếu xong sớm: logic **V1-SKL-01..06, 09, 10** (Gọi trâu đã duyệt từ Q1) và logic **V1-SNK-02, 03, 06** (Rắn độc: chỉ đổi mức
   ưu tiên, logic giữ nguyên); khung file truyện **V1-STORY-01** với chữ nháp.

**Chờ R9 (13/12):** toàn bộ V1-SCN, V1-VIS, V1-ENM, V1-GPL, V1-STORY-10..12, phần sửa của V1-ANA/V1-REL. Riêng **V1-SCN-01, 03, 07**
có hạn T1 (chủ nhân duyệt hướng hình ảnh Màn 1 ngày 16/12) nên chỉ còn 13–16/12; Kuroko có thể cho hercules dựng trước khung
V1-SCN-01 (dữ liệu cảnh + test bất biến loại ô, rủi ro thấp) từ 12/12 nếu muốn giữ mốc này.

## User story (v1.0)
1. Là người chơi Việt mở link từ TikTok/Facebook, tôi muốn chơi trọn vùng Đồng bằng 4 màn có mở đầu và kết vùng,
   để có một trải nghiệm hoàn chỉnh ~30–40 phút.
2. Là người chơi, tôi muốn chọn Dễ / Thường / Ác mộng, để độ khó hợp với mình.
3. Là người chơi, tôi muốn dùng Gọi trâu đẩy quái lùi lại trên đường vòng do luỹ tạo ra, để có thêm cách uốn trận.
4. Là người chơi, tôi muốn gặp Rắn độc luồn qua luỹ, để phải đổi cách dùng luỹ. *(sửa 11/12: nay Must)*
5. Là người đã chơi MVP (hoặc bản chơi thử), tôi muốn giữ sao và màn đã mở, để không phải chơi lại từ đầu.
6. Là người chơi trên Safari/iPhone/Android, tôi muốn game chạy đúng, mượt, nghe được âm thanh, nhìn rõ quái ban đêm.
7. Là chủ nhân, tôi muốn số liệu ẩn danh tối thiểu (lượt chơi, qua màn, lỗi JS) mà không thu dữ liệu cá nhân và có trang
   `/privacy`, để cân bằng và vá lỗi sau ra mắt.
8. Là chủ nhân, tôi muốn tự phát hành lên Cloudflare Pages và itch.io bằng vài lệnh có hướng dẫn, mỗi bản có tag git để quay
   lui, gắn tên miền sau không cần sửa code.
9. Là chủ nhân, tôi muốn đổi tên làng/nhân vật/thoại sau khi chốt Q3 chỉ bằng sửa một file dữ liệu.
10. *(mới)* Là người chơi, tôi muốn mỗi màn có một cảnh làng riêng (cổng làng, bến đò, đồng khô, gò đình) mà vẫn thấy rõ
    đường đi và ô đặt tháp, để nhớ từng màn và thấy không khí làng quê.
11. *(mới)* Là người chơi, tôi muốn đòn đánh có cảm giác (trúng thì nháy, quái tan thành khói/đom đóm, đình bị đánh thì rung),
    và tắt bớt được hiệu ứng nếu máy yếu hoặc thấy khó chịu.
12. *(mới)* Là người chơi, tôi muốn nhận ra từng loại quái bằng dáng và cách di chuyển, được giới thiệu ngắn khi gặp lần đầu,
    để biết nên đối phó thế nào.
13. *(mới)* Là người chơi mới, tôi muốn khi cầm luỹ thấy ngay đường của quái sẽ dài thêm bao nhiêu ô, để hiểu "luỹ không chặn,
    chỉ bẻ đường".

## AC MVP: còn áp dụng / thay đổi
Mọi AC MVP **không** có trong bảng dưới vẫn áp dụng nguyên văn cho cả 4 màn và mọi độ khó. MVP chưa được QA đủ 84
AC (`status.md`) → draco hồi quy toàn bộ trong T3 (V1-REL-12).

| AC MVP | Ở v1.0 |
|---|---|
| MP-03 | 4 thẻ màn; sao hiển thị theo độ khó đang chọn; có bộ chọn độ khó (V1-DIFF-02). Nếu làm H14: dạng tranh bản đồ (V1-VIS-08) |
| MP-04 | Lần đầu: Màn 2, 3, 4 khoá |
| MP-05 | N+1 ≤ 4; mở khoá tính chung mọi độ khó (V1-DIFF-05) |
| MP-06 | Sao tốt nhất lưu riêng theo màn × độ khó |
| MP-07 | Giữ thêm các trường của V1-SAVE-01 |
| MP-08 | Key đổi thành `thu-thanh-lang-tre:save:v2`; chuyển từ v1 theo V1-SAVE-02 |
| MP-09 | Xoá thêm: sao mọi độ khó, mọi cờ đã xem (truyện, gợi ý, thẻ quái), độ khó đã chọn (Ác mộng khoá lại); vẫn giữ tắt tiếng và "Giảm hiệu ứng" |
| GP-01 | 4 màn theo Bảng M |
| GP-02 | Tre khởi đầu = tre màn × hệ số độ khó (V1-DIFF-01); HUD có nhãn độ khó |
| GP-03 | Bổ sung nhãn "+N ô"/"−N ô" và phản hồi sau đặt/bán luỹ (V1-GPL-01..04) |
| GP-07 | Thêm biểu tượng Rắn độc, Lợn lòi (nếu H8) |
| GP-13, GP-14, GP-15, KN-04 | Áp dụng cả cho Gọi trâu (hồi chiêu, choáng, chậm), boss pha 2 (H7), đà lao của Lợn lòi (H8) |
| TB-06 | Bổ sung bởi V1-FIX-04 |
| QB-01 | Thêm Rắn độc (tắt được bằng C1) và Lợn lòi (nếu H8); máu nhân thêm hệ số độ khó; dáng theo V1-ENM-01 |
| QB-02 | Giữ (thanh máu chỉ hiện khi đã mất máu); chớp sáng theo V1-VIS-01 |
| QB-07 | Boss ở **Màn 4** (Gò đình) đợt 8, không còn ở Màn 3. Thông báo tên boss theo V1-ENM-07 nếu làm H7 |
| QB-09 | Giữ: thân quái biến mất ≤ 0.5 s; khói/đom đóm bay thêm theo V1-VIS-02 (không bị nhắm bắn) |
| UI-01 | HUD thêm nút Gọi trâu (màn có kỹ năng) và nhãn độ khó |
| UI-02 | Bảng màu MVP + bảng màu riêng từng màn (V1-SCN-01); viền mực vẫn bắt buộc cho mọi sprite và trang trí mới |
| UI-05 | Giữ; nếu làm H6 thì bổ sung theo V1-SCN-10 |
| UI-06 | Đình rung/chớp theo V1-VIS-03; Màn 4 dùng đình vẽ lại (V1-SCN-06) |
| UI-07 | Bổ sung kiểu di chuyển riêng (V1-ENM-02) và tháp bắn có lực (V1-VIS-01) |
| UI-09 | "Màn tiếp" có ở Màn 1–3. Màn 4: thắng lần đầu → nút "Tiếp" sang kết vùng (V1-STORY-05); các lần sau "Về menu". Nếu làm H11: thêm số liệu (V1-GPL-05) |
| UI-11 | Thêm thao tác chạm cho Gọi trâu, chọn độ khó, xem trước luỹ 2 chạm (V1-GPL-03) |
| KT-03 | Màn 1–4, mọi độ khó; thêm iOS Safari, Chrome Android (V1-FIX-05) |
| KT-04 | Bảng debug thêm nút theo V1-TEST-04 |
| KT-05 | Thay bằng V1-REL-11 (đo khi bật đủ cảnh quan + hiệu ứng; thêm Android tầm thấp ≥ 45 FPS) |
| KT-07 | Thay bằng V1-ANA-01 (request ngoài chỉ tới analytics đã cấu hình); `dist/` vẫn ≤ 3 MB khi có đủ cảnh quan |
| KT-08 | Gồm cả độ khó, Gọi trâu, Rắn độc, Màn 3 mới, cảnh quan; chữ truyện ở file riêng (V1-STORY-01) |
| KT-09 | README thêm lệnh mới, biến môi trường, quy ước commit/tag, link `docs/RELEASE.md` |
| Bảng "Màn chơi", "Danh sách đợt" MVP | Thay bằng Bảng M, Bảng W. Số Màn 3 MVP sau chỉnh của DEV (tre 350, ×1.25, đợt 2 = 10 Chuột + 4 Thằn lằn, bản đồ bỏ 2 lối tắt) chuyển nguyên thành Màn 4 |

## Acceptance criteria v1.0

### V1-FIX — 4 lỗi tồn đọng + kiểm thiết bị thật (Must, không bao giờ cắt)
- [ ] **V1-FIX-01** [T1] Ban đêm mọi quái vẽ to hơn MVP 15% (bán kính trúng đạn giữ nguyên) và có viền sáng ≥ 2 px CSS màu ánh trăng `#A9C6E8` hoặc sáng hơn quanh sprite; Ban ngày không đổi. Draco + chủ nhân xác nhận phân biệt rõ 6 loại quái trên nền đất ở 1280×720 và trên điện thoại thật cầm ngang. *(Mở rộng ở V1-ENM-01..03 cho quái mới và bảng màu từng màn.)*
- [ ] **V1-FIX-02** [T1] Hướng dẫn Màn 1 ở 1280×720, 1024×768, 800×600, 844×390: hộp chữ không chồng lên máu đình, tre, đợt, nút đợt, tua nhanh, tạm dừng, Gõ mõ (kiểm bằng `getBoundingClientRect` hoặc ảnh chụp); vòng đánh dấu bao trọn phần tử mục tiêu, lệch ≤ 4 px mỗi cạnh; đổi cỡ cửa sổ giữa một bước → vòng và hộp chữ đặt lại đúng trong ≤ 0.5 s.
- [ ] **V1-FIX-03** [T1] Tên mục trên thanh xây dựng tối đa 2 dòng ở mọi khung rộng ≥ 800 px và 844×390; không chữ nào bị cắt mất nửa dòng; tên đầy đủ vẫn có trong tooltip.
- [ ] **V1-FIX-04** [T1] *(giảm 11/12)* Đang chọn mục xây (bằng chuột, phím 1–7 hoặc chạm) hoặc đang chọn vùng Gọi trâu: Esc chỉ huỷ chọn, Tạm dừng **không** mở; Esc lần nữa khi không chọn gì → mở Tạm dừng. Đang mở bảng thông tin công trình: Esc chỉ đóng bảng. ~~Có Vitest cho xử lý phím này.~~ [Dời v1.1] Draco kiểm tay đủ 4 ca (chọn mục xây, chọn vùng Gọi trâu, bảng thông tin, không chọn gì).
- [ ] **V1-FIX-05** [T1 dò, T3 chốt] Draco cùng chủ nhân chạy MP-01..09, GP-04..16, TB-04..09, TB-19, KN-01..03, UI-11..13 và chơi hết Màn 1 trên Safari macOS, iOS Safari (iOS 17+), Chrome Android 11+ máy thật; ghi kết quả theo thiết bị vào `qa-report.md`. Lỗi mới ghi `status.md` kèm mức P0–P3 (`engineering/testing.md` §8); P0/P1 tìm thấy ở T1 phải sửa xong trong T2.
- [ ] **V1-FIX-06** [T1] Nghe thật trên 3 thiết bị trên + 1 máy tính: mọi SFX và nhạc nền phát được; không rè/vỡ tiếng ở âm lượng tối đa; nhạc lặp không khựng; tắt tiếng → im ngay; không phát trước tương tác đầu tiên; ẩn tab/khoá màn hình rồi quay lại → có tiếng lại sau lần chạm/bấm kế tiếp. iPhone bật công tắc im lặng mà không có tiếng: chấp nhận **[KC]**.
- [ ] **V1-FIX-07** [T1, phần itch khi chủ nhân đã tạo trang] Lưu tiến trình chạy trên iOS Safari và trong khung nhúng itch.io (Chrome + Safari): thắng 1 màn, tải lại → sao còn. Trình duyệt chặn lưu → game vẫn chạy, không lỗi uncaught; ghi kết quả vào `status.md` để Kuroko quyết.

### V1-DIFF — Độ khó (Must; Ác mộng cắt được — C3)
- [ ] **V1-DIFF-01** [T1] Hệ số theo Bảng D nằm trong 1 file dữ liệu (vd `src/data/difficulty.ts`), áp lúc vào trận: máu quái = máu gốc × hệ số màn (như MVP: boss, Rắn con không nhân hệ số màn) × hệ số máu độ khó (áp **mọi** quái, gồm boss, Rắn con, Rắn độc, Lợn lòi); tốc quái × hệ số tốc; tre đầu = `floor(tre màn × hệ số tre / 5) × 5`. Máu đình 20, mốc sao, thưởng tre, thưởng đợt không đổi theo độ khó.
- [ ] **V1-DIFF-02** [T1] Màn Chọn màn có bộ chọn 3 nút "Dễ", "Thường", "Ác mộng", mỗi nút có mô tả 1 câu (Bảng D); nút đang chọn nổi rõ; thẻ màn hiện sao của độ khó đang chọn.
- [ ] **V1-DIFF-03** [T1] Lần đầu bấm "Chơi" khi chưa từng chọn độ khó → hộp chọn độ khó (mặc định tô "Thường") hiện trước khi vào trận; chọn xong được lưu; các lần sau "Chơi" dùng độ khó đã lưu, không hỏi lại.
- [ ] **V1-DIFF-04** [T1] HUD trong trận hiện độ khó hiện tại; không đổi được độ khó giữa trận; "Chơi lại" giữ độ khó.
- [ ] **V1-DIFF-05** [T1] Mở khoá màn tính chung: thắng màn N ở bất kỳ độ khó → mở màn N+1 cho mọi độ khó đang mở. Ác mộng khoá (mờ + "Thắng Màn 4 ở Thường để mở") tới khi thắng Màn 4 ở Thường (thắng Màn 4 ở Dễ không mở).
- [ ] **V1-DIFF-06** [T1] Sao lưu riêng theo màn × độ khó: thắng Màn 1 Dễ 3★ không đổi sao Màn 1 Thường.
- [ ] **V1-DIFF-07** [T1] Cắt C3 = đổi 1 cờ dữ liệu (vd `nightmareEnabled: false`): nút Ác mộng ẩn hẳn, save đã có sao Ác mộng vẫn đọc được, không sửa logic.
- [ ] **V1-DIFF-08** [T2 chạy 23/12, T3 chạy lại 29/12] Kết quả mô phỏng (V1-TEST-03) 4 màn × 3 độ khó nằm trong Bảng B. Lệch → DEV chỉnh số (ghi `status.md`) hoặc báo Kuroko để kích hoạt C3.

### V1-SAVE — Lưu v2 + migrate v1 → v2 (Must, không bao giờ cắt)
- [ ] **V1-SAVE-01** [T1; trường mới thêm ở T2] *(sửa 11/12)* Key `thu-thanh-lang-tre:save:v2`, tối thiểu gồm: `version: 2`, màn đã mở (1–4), sao [độ khó][màn] (0–3), độ khó đã chọn (hoặc chưa chọn), tắt tiếng, đã xem hướng dẫn, cờ đã xem từng đoạn truyện (tranh mở đầu, thoại trước Màn 1–4, kết vùng; tranh 3 nếu H15), cờ đã xem gợi ý Gọi trâu / boss, số lần bắt đầu mỗi màn × độ khó (cho tham số `attempt`). **Thêm:** cờ đã xem thẻ giới thiệu từng loại quái (V1-ENM-04, gồm Rắn độc và Lợn lòi), cài đặt "Giảm hiệu ứng" (bật / tắt / chưa đặt — V1-VIS-04), cờ đã gợi ý "thử Dễ" theo màn (nếu H16). Không làm khung migrate tổng quát (→ v1.1).
- [ ] **V1-SAVE-02** [T1] Chưa có v2 mà có v1 hợp lệ → chuyển: sao v1 `[a,b,c]` → sao Thường `[a,b,0,c]`, Dễ/Ác mộng = 0; màn mở v1 1→1, 2→2, 3→3, và nếu `c ≥ 1` → 4; giữ tắt tiếng và đã xem hướng dẫn; cờ truyện = chưa xem; độ khó = chưa chọn; Ác mộng khoá. Ghi v2 ngay; **không xoá** key v1.
- [ ] **V1-SAVE-03** [T1] *(sửa 11/12)* v2 hỏng (`abc`, JSON sai cấu trúc, màn mở ngoài 1–4, sao ngoài 0–3) → mặc định, không lỗi uncaught. Có v2 hợp lệ → bỏ qua v1. v1 hỏng và không có v2 → mặc định. **Thêm:** v2 hợp lệ nhưng **thiếu trường** (do bản trước tạo, vd bản chơi thử 24/12 hoặc bản preview T1) → trường thiếu nhận mặc định, mọi dữ liệu còn lại giữ nguyên; trường lạ không biết → bỏ qua, không lỗi.
- [ ] **V1-SAVE-04** [T1] *(sửa 11/12)* Vitest: chuyển v1 → v2 ≥ 4 ca (mới tinh; qua Màn 1; qua Màn 2; đã thắng Gò đình 2★), save hỏng, sao tốt nhất theo độ khó, mở Ác mộng, **save v2 thiếu trường mới**.

### V1-MAP — Vùng 1 đủ 4 màn (Must; C4)
- [ ] **V1-MAP-01** [T1] Game có 4 màn theo Bảng M: Gò đình (bản đồ, đợt, số liệu MVP sau chỉnh) thành Màn 4. Trong T1, Màn 3 tạm dùng bản sao Màn 2, tên có hậu tố "(tạm)", để lưu v2 và luồng 4 màn kiểm được ngay.
- [ ] **V1-MAP-02** [T2, chơi được trên preview trước 20/12] Màn 3 "Cánh đồng khô": lưới 20×12, 2 cửa rừng, 6 đợt, tre 300, hệ số máu ×1.2 (khởi điểm). Bản đồ khác 3 màn kia; đường ngắn nhất từ mỗi cửa tới đình ≥ 22 ô; có ≥ 2 đoạn Đường thẳng dài ≥ 5 ô; có ≥ 2 vị trí đặt 1 luỹ làm đường ngắn nhất của Chuột dài thêm ≥ 8 ô (ghi toạ độ + độ dài trước/sau trong `status.md`, dùng làm ca Vitest hồi quy).
- [ ] **V1-MAP-03** [T2] *(giảm 11/12)* Màn 3 có ô Cản mới "ruộng khô nứt nẻ" (ký hiệu riêng trong bản đồ, loại ô = Cản như Ruộng lúa). ~~vẽ khác Ruộng lúa MVP (màu đất khô, vết nứt), viền mực theo UI-02.~~ [Chuyển sang V1-SCN-05]
- [ ] **V1-MAP-04** [T2] *(sửa 11/12)* Đợt Màn 3, 4 đúng Bảng W. Cột **mặc định có Rắn độc**; cờ C1 bật → dùng cột C1. Cờ Lợn lòi (H8) bật → cộng thêm cột "+ Lợn lòi". Hai cờ độc lập, cả 4 tổ hợp chạy được.
- [ ] **V1-MAP-05** [T2] Trên link preview: chơi liền mạch Màn 1 → 4 ở cả 3 độ khó (debug được dùng để mở Ác mộng), thắng màn N mở N+1, "Màn tiếp" đúng thứ tự, không lỗi console.
- [ ] **V1-MAP-06** [T2] *(sửa 11/12)* Cân bằng lại Màn 3, 4 khi người chơi có Gọi trâu, có Rắn độc (mặc định) và Lợn lòi (nếu bật): chỉnh tre/hệ số máu/đợt nếu cần để V1-DIFF-08 đạt; ghi số mới trong `status.md`. Cắt C4 (23/12): Màn 3 dùng biến thể bản đồ Màn 2 (đổi cửa rừng, đổi đợt) nhưng **vẫn mang bộ cảnh Cánh đồng khô** (V1-SCN-05).

### V1-SKL — Kỹ năng Gọi trâu (Must; số liệu Bảng K)
- [ ] **V1-SKL-01** [T2, bắt đầu T1] Nút Gọi trâu trên HUD cạnh Gõ mõ (biểu tượng đầu trâu vẽ bằng code, phím tắt W), chỉ có ở màn được bật trong dữ liệu màn (Màn 3, 4); Màn 1–2 không có nút. Chỉ dùng trong Ban đêm; sẵn sàng khi đợt 1 bắt đầu.
- [ ] **V1-SKL-02** [T2] Bấm nút/W → chế độ chọn vùng: vòng bán kính 2.0 ô theo con trỏ; bấm/chạm 1 ô trong lưới → kích hoạt tại tâm ô đó. Esc, chuột phải hoặc bấm lại nút → huỷ, không tốn hồi chiêu. Cảm ứng: chạm nút rồi chạm ô; vòng hiện ở ô vừa chạm trước khi kích hoạt không bắt buộc.
- [ ] **V1-SKL-03** [T2] Kích hoạt: mọi quái mặt đất không phải boss có tâm trong vùng nhận 20 dame (trừ giáp như đòn thường), bị đẩy lùi tối đa 3 ô **ngược theo chính đoạn đường nó đã đi**, rồi choáng 1.0 s (đứng yên, không phá luỹ), sau đó tính lại đường từ vị trí mới.
- [ ] **V1-SKL-04** [T2] Đẩy lùi dừng sớm (không vượt qua) khi gặp ô luỹ còn máu, ô không phải Đường, ô cửa rừng, hoặc hết đoạn đã đi. Không quái nào kết thúc ở ô luỹ còn máu hay ô Cản (trừ Rắn độc, V1-SNK-03). Quái đang phá luỹ bị đẩy thì ngừng phá; luỹ giữ nguyên máu.
- [ ] **V1-SKL-05** [T2] Boss trong vùng: nhận dame, không bị đẩy/choáng, bị chậm 50% trong 3 s. Ma trơi không bị ảnh hưởng. Bẫy **không** kích hoạt khi quái bị đẩy lùi qua; kích hoạt bình thường khi quái đi tiến lại vào ô bẫy.
- [ ] **V1-SKL-06** [T2] Hồi chiêu 40 s tính từ lúc kích hoạt; nút có lớp quạt + số giây; bấm khi đang hồi không tác dụng; tạm dừng → dừng hồi chiêu/choáng/chậm; x2 → nhanh gấp đôi; "Chơi lại" → reset.
- [ ] **V1-SKL-07** [T2] *(sửa 11/12)* Hình + tiếng: đàn trâu (≥ 3 con vẽ bằng code, con đầu đàn là trâu Mộng có dấu nhận diện giống ở điểm nhấn Màn 3 — V1-SCN-05) chạy qua vùng trong ≤ 1 s, có bụi; quái bị đẩy trượt lùi thấy được (không dịch chuyển tức thời), có dấu choáng; mỗi quái bị húc có nháy trúng đòn (V1-VIS-01); SFX tù và/tiếng trâu tổng hợp Web Audio, tuân theo tắt tiếng; số hạt bụi theo Bảng E. Với 50 quái + 1 lần Gọi trâu vẫn đạt V1-REL-11.
- [ ] **V1-SKL-08** [T2] Lần đầu (theo save) đợt 1 Màn 3 bắt đầu: 1 câu thoại của nhân vật chăn trâu (lấy từ file truyện) + làm nổi nút Gọi trâu; tự tắt sau 6 s hoặc khi dùng kỹ năng; không tạm dừng game; không hiện lại.
- [ ] **V1-SKL-09** [T2] Vitest trên bản đồ mẫu: đẩy đúng số ô theo đường đã đi; dừng trước luỹ; không đẩy qua cửa rừng; boss chỉ chậm; Ma trơi không đổi; quái tính lại đường sau choáng; bẫy không kích hoạt khi bị đẩy.
- [ ] **V1-SKL-10** [T2] Toàn bộ số liệu Bảng K nằm trong file dữ liệu (cạnh `SKILL_MO` trong `src/data/config.ts` hoặc file riêng).

### V1-SNK — Quái Rắn độc (**Must** từ 11/12, nâng từ Should; cờ C1 chỉ là phương án khẩn cấp; số liệu Bảng R)
- [ ] **V1-SNK-01** [T2] *(sửa 11/12)* Rắn độc có chỉ số Bảng R; hình vẽ riêng đạt chuẩn nhận diện V1-ENM-01, 02, 05: phân biệt Rắn con bằng hình dáng (thân dài ≥ 1.5 lần Rắn con, đầu tam giác, khoang), không chỉ khác màu; biểu tượng có trên nút đợt (GP-07).
- [ ] **V1-SNK-02** [T2] Tìm đường: ô luỹ còn máu có chi phí 2 với Rắn độc; Rắn độc không bao giờ phá luỹ; trong ô luỹ tốc ×0.5; luỹ không mất máu. Kiểm trên Màn 1 với luỹ ở (9,8): Chuột đi vòng (34 ô), Rắn độc đi thẳng xuyên luỹ (26 ô).
- [ ] **V1-SNK-03** [T2] Rắn độc kích hoạt bẫy như quái đất; không phải quái nhỏ (hố chông gây 120 dame, không giết ngay); bị Gọi trâu đẩy lùi được cả qua/vào ô luỹ (vì nó đi được ô đó).
- [ ] **V1-SNK-04** [T2] *(sửa 11/12)* Lần đầu (theo save) Rắn độc xuất hiện: câu thoại "luồn qua khe tre" (từ file truyện) hiện **trong thẻ giới thiệu** V1-ENM-04 (một khung duy nhất, không hiện thêm khung thoại riêng), không tạm dừng.
- [ ] **V1-SNK-05** [T2] *(sửa 11/12)* Cắt C1 (quyết **23/12**, chỉ khi Rắn độc còn P0 hoặc lệch cân bằng không sửa kịp) = 1 cờ dữ liệu: đợt dùng cột C1, không còn Rắn độc, thẻ giới thiệu hay biểu tượng của nó; không sửa logic. Đã cắt → trả lại ở v1.0.x.
- [ ] **V1-SNK-06** [T2] Vitest: chi phí tìm đường của Rắn độc, luỹ không mất máu khi Rắn độc đi qua.

### V1-STORY — Cốt truyện rút gọn (Must; tranh có C2; H9 Should 5, H15 Could)
- [ ] **V1-STORY-01** [T2] Mọi tên riêng (làng, nhân vật người, con trâu, tên vùng kế tiếp) và toàn bộ thoại, lời đề tranh, chữ màn "Còn tiếp", link kênh, **chữ thẻ giới thiệu quái, "Lời làng", mẹo màn kết trận** nằm trong **1 file dữ liệu** (vd `src/data/story.ts`): bảng `id → tên hiển thị`; thoại tham chiếu nhân vật bằng `id` và chèn tên bằng mã giữ chỗ (vd `{moc}`, `{lang}`). Kiểm: đổi 1 tên trong bảng → đổi ở mọi chỗ hiển thị; tìm "Trúc Nguyệt", "Mộc", "Bé Sen", "Cụ Từ", "Mộng", "Bác Thạch", "Cô Điệp" trong `src/` ngoài file này → 0 kết quả.
- [ ] **V1-STORY-02** [T2] Lần đầu vào mỗi màn (trước Ban ngày): thoại 2–4 câu; mỗi câu có chân dung vẽ bằng code (khung tròn đỏ son), tên, chữ ≤ 2 dòng ở 844×390; sang câu bằng chạm/click/Space/Enter; nút "Bỏ qua" bỏ hết. Chơi lại màn đó không hiện lại. Đóng xong → thao tác trận dùng được ngay (không kẹt input).
- [ ] **V1-STORY-03** [T2] Lần đầu vào Màn 1: Tranh 1 (mở đầu) → thoại Màn 1 → hướng dẫn, đúng thứ tự.
- [ ] **V1-STORY-04** [T2, quyết C2 ngày 20/12] Tranh vẽ bằng Canvas/SVG trên nền giấy dó, khung viền mực, lời đề 2 câu lục bát dưới tranh; không dùng file ảnh; hiển thị đủ tranh + lời đề, không bị cắt ở 1280×720, 800×600, 844×390; chuyển bằng chạm/click/Space; có "Bỏ qua".
- [ ] **V1-STORY-05** [T2] Thắng Màn 4 lần đầu (bất kỳ độ khó): màn Thắng → "Tiếp" → thoại kết (nếu có) → Tranh 2 → màn "Còn tiếp: <tên vùng 2>" có lời kêu gọi theo dõi kênh + nút "Về menu". Link kênh lấy từ file truyện, mở tab mới; để trống → không hiện link.
- [ ] **V1-STORY-06** [T2] *(sửa 11/12)* Thoại trong trận (1 câu, tự tắt sau 3 s, không tạm dừng, không che HUD/nút) cho: boss xuất hiện lần đầu (Màn 4), **boss vào pha 2 lần đầu (nếu H7)**, V1-SKL-08. Lần đầu gặp Rắn độc / **Lợn lòi (nếu H8)**: câu thoại nằm trong thẻ giới thiệu (V1-ENM-04), không hiện khung riêng.
- [ ] **V1-STORY-07** [T2] *(giảm 11/12)* Tổng chữ trong file truyện (thoại + lời đề + màn "Còn tiếp" + thẻ giới thiệu quái + "Lời làng" + mẹo màn kết trận; không tính bảng tên riêng và nhãn nút) ≤ **600 từ** (trước 400). ~~có test/script đếm chạy trong `npm run check`~~ [Dời v1.1]. orion đếm tay khi giao bản thoại; draco đếm lại bằng một công cụ đếm từ bất kỳ và ghi số vào `qa-report.md`.
- [ ] **V1-STORY-08** [T2] Trước khi có bản duyệt, DEV dùng chữ nháp từ `business/story.md` §4a. Sau khi chủ nhân duyệt thoại (19–20/12) và chốt Q3, thay chữ/tên chỉ bằng sửa file truyện (không đổi file nào khác trong `src/`).
- [ ] **V1-STORY-09** [T2] *(sửa 11/12)* Cắt C2 = 1 cờ dữ liệu: thay tranh bằng màn chữ trên nền giấy + chân dung + lời đề lục bát; luồng V1-STORY-03/05 (và V1-STORY-12 nếu làm) giữ nguyên.
- [ ] **V1-STORY-10** [Should 5 · H9 · T2] Âm thanh nền theo màn, tổng hợp bằng Web Audio (không file âm thanh): Màn 1 dế + ếch, Màn 2 nước chảy + ếch, Màn 3 gió khô, Màn 4 trống/mõ xa + dế (ban đêm có dế ở mọi màn). Lặp không khựng; nhỏ hơn SFX trận (chủ nhân nghe xác nhận không lấn tiếng trận); tuân tắt tiếng; không phát trước tương tác đầu tiên; đạt các điều kiện V1-FIX-06 trên cùng thiết bị. Cờ `ambientAudio` tắt → im như MVP.
- [ ] **V1-STORY-11** [Should 5 · H9 · T2] "Lời làng": 8–12 câu ca dao/tục ngữ dân gian về tre, trâu, mùa màng (orion chọn, chủ nhân duyệt cùng thoại 19–20/12) trong file truyện; mỗi lần mở màn Thua và lớp Tạm dừng hiện 1 câu ngẫu nhiên, không trùng câu vừa hiện liền trước; ≤ 2 dòng ở 844×390; không che nút. Cờ `loiLang` tắt → không hiện.
- [ ] **V1-STORY-12** [Could · H15 · T2] Tranh 3 "<Bé Sen> và trâu <Mộng>" (tên từ bảng id → tên) hiện lần đầu vào Màn 3, trước thoại Màn 3; cùng quy cách V1-STORY-04 (lời đề lục bát 2 câu, tính vào 600 từ); cờ C2 cũng áp cho tranh này; cờ `painting3` tắt → luồng Màn 3 như không có tranh.

### V1-ANA — Analytics tối thiểu không cookie, đếm lỗi JS, `/privacy` (Must ↓; C5)
- [ ] **V1-ANA-01** [T2] *(sửa 11/12, gộp V1-ANA-09)* Analytics gói trong 1 mô-đun (vd `src/core/analytics.ts`), cấu hình bằng biến môi trường lúc build. Không cấu hình (mặc định, `npm run dev`, build local) → **0 request** ra ngoài (kiểm tab Network). Có cấu hình → request chỉ tới endpoint đã cấu hình (+ beacon Cloudflare Web Analytics nếu chủ nhân bật trên Pages). Không tải script bên thứ ba ngoài beacon Cloudflare. **Cắt C5 (23/12) = không cấu hình endpoint sự kiện**, chỉ còn Cloudflare Web Analytics; `/privacy` có đoạn tương ứng cho cả 2 trường hợp, chọn bằng cùng cấu hình.
- [ ] **V1-ANA-02** [T2] Không cookie, không dùng localStorage/sessionStorage cho analytics, không ID người chơi lâu dài, không fingerprint; 1 lượt tải trang = 1 phiên. Kiểm DevTools Application: không cookie, không khoá mới ngoài save game.
- [ ] **V1-ANA-03** [T2] *(giảm 11/12)* Gửi đúng sự kiện và tham số ở **Bảng A tối thiểu**, không gì khác; mọi sự kiện kèm `version` và `host` (`pages` / `itch` / `other` theo hostname). ~~`tutorial_step`, `story`, `level_quit`; tham số `shrine_hp`, `duration`, `mo_uses`, `trau_uses`, họ trình duyệt~~ [Dời v1.1].
- [ ] **V1-ANA-04** [T2] `window.onerror` + `unhandledrejection` → `js_error` với mã gộp (hash thông điệp + tên tệp:dòng đầu tiên; không URL đầy đủ, không query); cùng mã gửi 1 lần/phiên, tối đa 5 lỗi/phiên; lỗi đầu tiên trong phiên gửi thêm `session_error` (tỉ lệ phiên không lỗi = 1 − session_error/session_start). Lỗi trong chính mô-đun analytics không gây lỗi khác hay vòng lặp.
- [ ] **V1-ANA-05** [T2] *(giảm 11/12)* Gửi không chặn game: mất mạng/bị chặn quảng cáo → im lặng, không lỗi console. ~~`level_quit` khi đóng tab dùng `navigator.sendBeacon` hoặc `fetch(..., {keepalive: true})`.~~ [Dời v1.1]
- [ ] **V1-ANA-06** [T2] `?debug=1` → không gửi, in sự kiện ra console (để QA kiểm); `navigator.doNotTrack === '1'` → không gửi.
- [ ] **V1-ANA-07** [T2] Trang `/privacy` tĩnh trong cùng bản build (vd `privacy/index.html`), tiếng Việt + 1 đoạn tiếng Anh: thu gì (Bảng A tối thiểu, lỗi JS, thống kê trang), không thu gì (cookie, ID lâu dài, dữ liệu cá nhân), bên thứ ba (Cloudflare, dịch vụ đếm sự kiện đã chọn), tiến trình lưu trên máy người chơi + cách xoá (nút "Xoá tiến trình"), liên hệ. Email liên hệ do chủ nhân cung cấp; còn trống → chặn phát hành (cả bản chơi thử R10). Mở được từ màn Thông tin (V1-REL-07) trên Pages và trong itch (link tương đối, tab mới).
- [ ] **V1-ANA-08** [T3] *(giảm 11/12)* Trên link preview đã cấu hình: 1 lượt Màn 1 thắng + 1 lỗi thử (nút debug) → `session_start`, `level_start`, `level_end`, `js_error`, `session_error` có trên dashboard dịch vụ trong ≤ 30 phút với đúng tham số (chủ nhân mở dashboard cùng draco). ~~1 lượt thua, 1 lần thoát giữa trận~~ [Dời v1.1].
- [ ] ~~**V1-ANA-09** [T2] Cắt C5 (23/12) = tắt mô-đun sự kiện bằng cấu hình, chỉ giữ Cloudflare Web Analytics; `/privacy` có đoạn tương ứng cho cả 2 trường hợp, chọn bằng cùng cấu hình.~~ [Gộp vào V1-ANA-01 — 11/12]

### V1-TEST — Công cụ kiểm thử chống hồi quy (Must ↓)
- [ ] **V1-TEST-01** [T1] Vitest cài vào repo; `npm test` chạy được; có ca hồi quy tìm đường Màn 1 (26 → 34 ô với luỹ (9,8)) và chi phí ô luỹ (Chuột ≈ 49, Thằn lằn ≈ 11.5, Cọp ≈ 4.4, Boss ≈ 2.1).
- [ ] **V1-TEST-02** [T1] `npm run check` = typecheck + `npm test` + build + mô phỏng smoke (5 lượt/màn ở Thường); chạy không cần mạng; xanh là điều kiện trước khi DEV báo xong mỗi phần.
- [ ] **V1-TEST-03** [T1 khung, T2 đủ 4 màn + kỹ năng + quái mới] *(sửa 11/12)* `npm run sim -- --level <1-4|all> --difficulty <easy|normal|nightmare|all> --bot <naive|good> --runs 50` chạy headless trên Node, in bảng markdown: tỉ lệ thắng, phân bố sao, đợt thua phổ biến. Bot "Ngây thơ": tháp rẻ gần đường, nâng cấp khi dư, không luỹ/kỹ năng. Bot "Khá": luỹ kéo dài đường, tháp ở điểm hội tụ, dùng Gõ mõ + Gọi trâu khi đông quái. Mô phỏng theo cờ dữ liệu hiện hành: **có Rắn độc mặc định** (C1 tắt được), có Lợn lòi nếu cờ H8 bật, boss pha 2 nếu cờ H7 bật. Kết quả 23/12 và 29/12 dán vào `status.md`. MVP còn `Math.random` → dùng tỉ lệ trung bình, không đòi tất định (RNG có seed → v1.1).
- [ ] **V1-TEST-04** [T1, nút mới thêm ở T2] *(sửa 11/12)* `?debug=1` thêm: chọn độ khó + mở Ác mộng, hồi chiêu kỹ năng ngay, sinh 10 Rắn độc, đặt lại cờ đã xem truyện/gợi ý/thẻ quái, gây 1 lỗi JS thử, in sự kiện analytics ra console. **Thêm (T2):** vào cảnh màn bất kỳ không cần mở khoá; bật/tắt lớp động cảnh; ép thời tiết; thanh đặt mức ngày/đêm 0–1; sinh 5 Lợn lòi (nếu H8); ép boss vào pha 2 (nếu H7); lớp phủ **lưới loại ô** (tô màu Đất xây/Đường/Cản/Cửa/Đình lên trên mọi lớp); bộ đếm trên màn: FPS TB 3 s, số hạt trận, số vật động cảnh, số lần vẽ lại nền tĩnh; tắt "tự giảm khi FPS thấp" (để đo V1-REL-11); `&off=<cờ>,<cờ>` tắt tạm các cờ Bảng F.

### V1-SCN — Cảnh quan (mới 11/12; H1 Must, H5 Should 1, H6 Should 2, H12–H13 Could; Bảng S ở `releases/v1.0-dong-bang.md`)
- [ ] **V1-SCN-01** [Must · H1 · T1] Dữ liệu cảnh trong 1 file (vd `src/data/scenes.ts`): mỗi màn có bảng màu riêng (≥ 5 mã màu: nền ô Đất xây, nền ô Đường, nền ô Cản/cỏ, màu điểm nhấn, màu bóng/mực phụ) theo cột "Màu ban ngày" Bảng S, và danh sách vật trang trí (loại, ô, biến thể). Trang trí mới dùng ký hiệu bản đồ mới được, nhưng mọi ký hiệu mới đều là loại ô Cản. **Vitest:** loại ô của cả 240 ô ở Màn 1, 2, 4 giống hệt bản đồ tag `mvp-demo` (Gò đình sau chỉnh của DEV); ca hồi quy V1-TEST-01 vẫn xanh.
- [ ] **V1-SCN-02** [Must · H1 · T1 ≥ 3 loại cho Màn 1, T2 đủ] ≥ 6 loại trang trí **mới** vẽ bằng code (ngoài cây, bụi tre, nhà tranh, nước, ruộng lúa, cầu gỗ của MVP), mỗi loại một hàm vẽ riêng (vd `src/game/decor.ts`), có viền mực (UI-02) và bóng đổ như sprite MVP. `?debug=1&shot=decor` hiện bảng mẫu mọi loại trang trí trên nền giấy, cả bản ngày và đêm, để draco đếm.
- [ ] **V1-SCN-03** [Must · H1 · T1] Màn 1 "Bờ ruộng đầu làng": điểm nhấn **cổng làng mái ngói + bụi tre đầu làng**; trang trí có bù nhìn rơm, đống rơm, ruộng lúa xanh, đường đất; bảng màu xanh lúa non + vàng rơm. Có trên preview và ảnh V1-REL-09 Màn 1 trước 16/12 để chủ nhân duyệt hướng hình ảnh; góp ý của chủ nhân sửa xong trong T2 trước 20/12.
- [ ] **V1-SCN-04** [Must · H1 · T2] Màn 2 "Bến sông": điểm nhấn **bến đò có con đò + cây gạo hoa đỏ**; trang trí có bãi sậy, lưới phơi, chum nước (cầu gỗ, sông giữ từ MVP); bảng màu xanh nước + nâu phù sa.
- [ ] **V1-SCN-05** [Must · H1 · T2] Màn 3 "Cánh đồng khô": điểm nhấn **giếng làng cạn + trâu Mộng nằm dưới gốc cây khô** (trâu cùng hình con đầu đàn ở V1-SKL-07, có dấu nhận diện chung, vd khăn đỏ ở sừng); ô "ruộng khô nứt nẻ" (V1-MAP-03) vẽ khác hẳn Ruộng lúa MVP: nền đất khô, vết nứt nét mực, không có cây lúa xanh, viền mực UI-02; trang trí có gốc rạ, cây khô trụi lá, mương cạn; bảng màu vàng đất + nâu cháy. Áp cả khi cắt C4.
- [ ] **V1-SCN-06** [Must · H1 · T2] Màn 4 "Gò đình": điểm nhấn **đình làng mái cong vẽ lại (to và chi tiết hơn đình MVP: mái hai tầng, đầu đao cong, cột gỗ) + cây đa cổ thụ + ao đình**; trang trí có sân gạch, cột cờ hội, giếng đình, hàng rào tre; bảng màu đỏ son + nâu gỗ + xanh đa. Ô đình vẫn 2×2 (vị trí, vùng trúng như cũ). Không vẽ bàn thờ/tượng thờ; đình không bao giờ được vẽ đổ/cháy/vỡ (mất máu chỉ rung/chớp, `business/story.md` §8). Màn 1–3 giữ đình MVP **[GĐ]**.
- [ ] **V1-SCN-07** [Must · H1 · T1] Không che luật chơi: (a) vật trang trí có khối/chiều cao chỉ đặt trên ô Cản; phần vẽ tràn sang ô Đất xây hoặc Đường kề bên ≤ 16 px (ô = 64 px), tràn sang ô Cản khác hoặc ra ngoài lưới không giới hạn; (b) hoạ tiết phẳng (sỏi, vết bánh xe, cỏ, lá rụng, vết nứt) được vẽ trên ô Đất xây/Đường với độ phủ ≤ 35% và không đè lên viền mực của ô Đường; (c) cửa rừng và ô đình không bị trang trí che; (d) điểm nhấn không nằm dưới HUD ở 1280×720 và 844×390; (e) thứ tự vẽ từ dưới lên đúng: nền tĩnh → lớp động mặt đất (H5) → decal, bẫy, cửa rừng → công trình + quái đất + đình (xếp theo y) → Ma trơi → đạn + hạt trận → lớp động trên cao (H5/H6) → ánh sáng ngày/đêm, quầng đèn, đom đóm → lớp giao diện canvas (đường dự kiến, nhãn ±N, thanh máu, vùng đặt, vòng Gọi trâu, chữ nổi) → HUD HTML; (f) trang trí và lớp động không bắt chuột/chạm (bấm lên ô dưới con cò vẫn đặt được tháp). Kiểm: lớp phủ lưới loại ô (V1-TEST-04) trên ảnh chụp từng màn; draco chọn 10 ô Đất xây và 10 ô Đường ngẫu nhiên trên ảnh không có lớp phủ, 20/20 nhận đúng loại ô.
- [ ] **V1-SCN-08** [Must · H1 · T2; C10] Mỗi màn có ≥ 1 điểm nhấn chiếm ≥ 2 ô Cản, ≥ 8 vật trang trí mới (bộ đếm debug) thuộc ≥ 3 loại trong cột "Trang trí đặc trưng" Bảng S, tối đa 1 vật có khối mỗi ô. Nền tĩnh (địa hình + trang trí) vẽ 1 lần vào canvas phụ như `drawTerrain` MVP: bộ đếm "vẽ lại nền" chỉ tăng khi vào màn hoặc đổi cỡ cửa sổ. Khác biệt giữa màn: đặt 4 ảnh REL-09 (ban ngày, không HUD) theo thứ tự xáo trộn, chủ nhân nhận đúng tên màn 4/4. **Cắt C10 (20/12)** = cờ `sceneDetail: 'accent'`: mỗi màn chỉ còn điểm nhấn + bảng màu, bỏ trang trí phụ, không sửa logic.
- [ ] **V1-SCN-09** [Should 1 · H5 · T2] Cảnh sống động theo màn (Bảng S cột "Động"): Màn 1 cò trắng bay ngang (ban ngày), lúa gợn sóng; Màn 2 nước lăn tăn, đò dập dềnh, vịt bơi; Màn 3 bụi xoáy nhỏ, lá khô bay; Màn 4 cờ hội bay, lá đa rơi; chung: bóng mây trôi trên mặt đất, khói bếp từ nhà tranh. Trần **≤ 60** vật/hạt động cảnh quan cùng lúc **[GĐ]** (bộ đếm debug), mức "Giảm hiệu ứng" theo Bảng E. Mỗi vật động bay ngang qua đường có kích thước ≤ 0.4 ô; bóng mây/sương có độ mờ đục ≤ 0.3; tuân thứ tự lớp V1-SCN-07. Chạy theo thời gian thực (tua x2 không làm nhanh). Cờ `sceneAmbient` tắt → cảnh đứng yên như H1.
- [ ] **V1-SCN-10** [Should 2 · H6 · T2] Ngày/đêm có chiều sâu + thời tiết trang trí: chuyển Ngày → Đêm qua sắc hoàng hôn cam/tím trước khi sang xanh ánh trăng; ban đêm ≥ 10 đốm sao nhấp nháy chỉ trên ô Cản/nước hoặc viền ngoài lưới; mỗi ô nhà tranh và đình có quầng đèn dầu/đèn lồng ấm bán kính 0.8–1.2 ô; Bình minh có tiếng gà gáy tổng hợp Web Audio 1 lần (tuân tắt tiếng). Thời tiết 1 kiểu/màn theo Bảng S: Màn 1 trời quang + trăng rằm to + đom đóm trên ruộng; Màn 2 sương sông là là mặt nước; Màn 3 gió khô cuốn bụi; Màn 4 mây che trăng từng lúc (tối thêm ≤ 15% **[GĐ]**, mỗi lần ≤ 6 s) + đèn lồng hiên đình. **Không có mưa.** Không đổi chỉ số/luật: `src/game/` (phần logic) không đọc trạng thái thời tiết/cảnh; kết quả mô phỏng không phụ thuộc cờ này. Tương phản quái ban đêm (V1-ENM-03) vẫn đạt khi mây che và cạnh quầng đèn. Cờ `dayNightPlus`, `weather` tắt → ngày/đêm như MVP.
- [ ] **V1-SCN-11** [Could · H12 · T2] Dân làng trang trí: ban ngày ≥ 3 người đi lại/gánh lúa/trẻ thả diều chỉ trên ô Cản hoặc viền ngoài lưới (không đi trên ô Đường/Đất xây); ban đêm vào nhà, nhà sáng đèn. Tính vào trần vật động V1-SCN-09. Cờ `villagers`.
- [ ] **V1-SCN-12** [Could · H13 · T2] Viền bản đồ là luỹ tre bao làng vẽ ngoài lưới 20×12 (không phủ ô nào) + ấn đỏ tên màn ở 1 góc không trùng HUD và cửa rừng ở 1280×720 và 844×390. Cờ `mapBorder`.

### V1-VIS — Hình ảnh & hiệu ứng (mới 11/12; H2 Must, H10 Should 6, H14 Could; số liệu Bảng E)
- [ ] **V1-VIS-01** [Must · H2 · T2] Trúng đòn: quái trúng đòn nháy sáng **≤ 80 ms** (quay màn hình 60 fps: ≤ 5 khung), kèm tia nhỏ tại điểm trúng. Tháp bắn có lực: thân/cần giật lùi 2–4 px trong ≤ 120 ms mỗi phát; mũi tên có vệt dài ≥ 0.3 ô mờ dần; đá bay có bóng dưới đất. Không đổi tốc đánh, tầm, dame.
- [ ] **V1-VIS-02** [Must · H2 · T2] Quái bị hạ **tan thành khói mực** (quái đất) hoặc **đom đóm** (Ma trơi), **không để xác**, không màu máu: thân mờ hết ≤ 0.45 s (QB-09), hạt khói/đom đóm bay thêm ≤ 0.8 s, số hạt mỗi lần theo Bảng E; boss tan thành hơi nước lớn ≤ 1.5 s. Không decal xác trên đất. Hạt không bị nhắm bắn và không chặn đường.
- [ ] **V1-VIS-03** [Must · H2 · T2] Đình mất máu: khung trận (canvas) rung biên độ ≤ 4 px trong ≤ 150 ms + viền đỏ son `#B33A2B` quanh mép khung trận nháy ≤ 300 ms; nhiều lần trừ máu liên tiếp không cộng dồn quá 4 px; HUD HTML không rung.
- [ ] **V1-VIS-04** [Must · H2 · T2] Tuỳ chọn **"Giảm hiệu ứng"** trong lớp Tạm dừng (và ở Menu chính cạnh nút âm thanh), lưu trong save (V1-SAVE-01), áp ngay không cần tải lại. Bật → đúng cột "Giảm hiệu ứng" Bảng E. Lần đầu (chưa đặt) mặc định bật nếu trình duyệt báo `prefers-reduced-motion: reduce`, ngược lại tắt. "Xoá tiến trình" không đổi cài đặt này.
- [ ] **V1-VIS-05** [Must · H2 · T2] Tự giảm khi máy yếu: FPS TB 3 s < 40 **[GĐ]** trong trận → lớp động cảnh quan và hạt trận về mức "Giảm hiệu ứng" tới hết trận (không đổi cài đặt đã lưu; debug hiện trạng thái "đang tự giảm"); tắt được bằng debug để đo V1-REL-11.
- [ ] **V1-VIS-06** [Should 6 · H10 · T2] UI đồng bộ Đông Hồ: HUD, nút, thanh xây dựng, tooltip, hộp thoại/thoại, Tạm dừng, Thắng/Thua, Chọn màn, Thông tin dùng chung một bộ khung (nền vân giấy dó, viền mực ≥ 2 px, ấn đỏ ở tiêu đề). Ở 1280×720, 1024×768, 800×600, 844×390: không tràn/chồng chữ, nút chạm ≥ 40×40 px CSS (UI-11), chữ trên nền khung tương phản ≥ 4.5:1. Cờ `uiFrame` tắt → giao diện MVP.
- [ ] **V1-VIS-07** [Should 6 · H10 · T2] Menu chính là cảnh làng đêm trăng vẽ bằng code (luỹ tre, mái đình, trăng, đom đóm hoặc mây trôi chậm); nút menu giữ vị trí và chức năng như MVP; menu ≥ 55 FPS desktop; tới Menu chính vẫn ≤ 3 s (V1-REL-11); "Giảm hiệu ứng" → cảnh đứng yên. Cờ `menuScene` tắt → menu MVP.
- [ ] **V1-VIS-08** [Could · H14 · T2] Màn Chọn màn dạng tranh bản đồ vùng Đồng bằng: 4 điểm màn nối bằng đường, sao theo độ khó đang chọn, màn khoá hiện mờ; giữ đủ MP-03..06 và bộ chọn độ khó V1-DIFF-02; dùng được ở 4 cỡ màn hình trên. Cờ `mapSelectPainting` tắt → màn chọn màn dạng thẻ.

### V1-ENM — Quái (mới 11/12; H3 Must — áp cho cả Rắn độc nay là Must; H7 Should 3; H8 Lợn lòi Should 4)
- [ ] **V1-ENM-01** [Must · H3 · T2] Dáng riêng: 7 loại (Chuột, Ma trơi, Cọp, Thằn lằn, Rắn con, Rắn độc, boss) + Lợn lòi nếu có, khác nhau ở **hình dáng** chứ không chỉ màu. Kiểm: ảnh chụp ban ngày và ban đêm ở 844×390 có đủ các loại, **chuyển thang xám**; draco và chủ nhân, mỗi người gọi đúng tên 7/7 (8/8 nếu có Lợn lòi). Thanh máu vẫn chỉ hiện khi đã mất máu (QB-02).
- [ ] **V1-ENM-02** [Must · H3 · T2] Kiểu di chuyển riêng (chỉ ở phần vẽ): Chuột lon ton nhún nhanh (≥ 4 nhịp/s, đuôi vẫy); Ma trơi chập chờn lên xuống + mờ tỏ chu kỳ 1–2 s; Cọp bước dài, cứ 2–3 s chồm người "vồ" ≤ 0.3 s; Thằn lằn bò sát đất, thân lắc ngang; Rắn con và Rắn độc uốn sóng thân (Rắn độc chậm, sóng dài hơn); boss thân nhiều đốt theo vệt đường, có gợn nước; Lợn lòi xem V1-ENM-08. Độ lệch vẽ so với vị trí logic ≤ 0.15 ô; vị trí logic, tốc độ, vùng trúng đạn không đổi (mô phỏng 50 lượt Màn 1 Thường trước/sau khi thêm hoạt ảnh cho tỉ lệ thắng trong ±5 điểm % **[GĐ]**).
- [ ] **V1-ENM-03** [Must · H3 · T2] Tương phản ban đêm theo từng bảng màu màn: trên ảnh đêm 1280×720 của cả 4 màn (`?debug=1&shot=`), tỉ lệ tương phản (công thức WCAG) giữa viền sáng quái (V1-FIX-01) và nền ngay cạnh ≥ **3:1** cho mọi loại quái, đo bằng công cụ chọn màu trên ô Đường và ô Cản gần quái; gồm cả khi mây che trăng và khi đứng trong quầng đèn (nếu có H6).
- [ ] **V1-ENM-04** [Must · H3 · T2] Thẻ giới thiệu lần đầu (theo save) mỗi loại quái xuất hiện trên bản đồ (6 loại thường + Rắn độc + Lợn lòi nếu có; boss dùng giới thiệu riêng): biểu tượng quái + tên + 1 câu chuyện (≤ 20 từ, lore `business/story.md` §7; với Rắn độc/Lợn lòi là câu thoại lần đầu) + 1 mẹo đối phó (≤ 15 từ), chữ lấy từ file truyện. Nằm cạnh nút đợt, tự tắt sau 5 s hoặc khi chạm vào, không tạm dừng game, không chồng lên nút HUD/thanh xây dựng ở 1280×720 và 844×390 (`getBoundingClientRect`). Nhiều loại mới cùng lúc → hiện lần lượt. Đang hiện hướng dẫn Màn 1 → thẻ chờ tới khi hướng dẫn đóng. Không hiện lại sau khi đã xem; "Xoá tiến trình" hoặc nút debug đặt lại.
- [ ] **V1-ENM-05** [Must · H3 · T2] Rắn độc luồn qua luỹ thấy được: khi Rắn độc ở trong ô luỹ, thân rắn bị các thân tre phía trước che từng đoạn (vẽ xen giữa các thân tre, không vẽ đè lên toàn bộ bụi tre); thấy rõ rắn chậm lại (×0.5); luỹ không rung, không hiện thanh máu (không mất máu, V1-SNK-02).
- [ ] **V1-ENM-06** [Should 3 · H7 · T2] Boss Thuồng luồng con 2 pha: khi máu ≤ 50% máu tối đa (sau hệ số độ khó) → pha 2 đúng 1 lần: tốc ×1.3 **[GĐ]** (nhân với chậm của Gọi trâu/Gõ mõ nếu có), chu kỳ đẻ Rắn con 6 s → 3 s (mỗi lần vẫn 2 con), thân đổi màu khác rõ pha 1 + hơi nước bốc lên, thoại pha 2 lần đầu (V1-STORY-06). Gọi trâu vẫn chỉ làm chậm boss (V1-SKL-05). Vitest: chuyển pha đúng ngưỡng (49% có, 51% chưa), chỉ 1 lần; chu kỳ đẻ đổi đúng; Gọi trâu không đẩy/choáng boss pha 2. Cờ `bossPhase2` tắt → boss như MVP.
- [ ] **V1-ENM-07** [Should 3 · H7 · T2] Boss xuất hiện: màn giới thiệu ngắn kiểu ấn đỏ (con dấu vuông đỏ son, tên boss chữ sáng) ≤ 1.5 s, không tạm dừng logic, không che nút HUD sau khi tắt; thay cho thông báo tên boss MVP (QB-07); thanh máu lớn của boss giữ như MVP. Đi cùng cờ `bossPhase2`.
- [ ] **V1-ENM-08** [Should 4 · H8 · T2] Lợn lòi: chỉ số Bảng L trong file dữ liệu quái; hình vẽ riêng (thân thấp, nanh cong, bờm lưng), khác Cọp ở dáng; khi lao: thân nghiêng về trước, bụi sau chân, vệt tốc độ; khi khựng: hoạt ảnh loạng choạng; biểu tượng trên nút đợt (GP-07) và thẻ giới thiệu (V1-ENM-04).
- [ ] **V1-ENM-09** [Should 4 · H8 · T2] Luật Lợn lòi: "đoạn thẳng" = số ô liên tiếp đã đi cùng một hướng; đi trọn ≥ 3 ô thẳng → từ ô thứ 4 tốc ×1.8; đổi hướng → mất đà, khựng 0.3 s rồi đi tốc thường và đếm lại; bị Gọi trâu đẩy → mất đà (+ choáng như quái khác); chậm (Gõ mõ, Ác mộng…) nhân chung với hệ số lao. Phá luỹ 30/s; nếu đang lao mà chạm luỹ cần phá → luỹ −60 một lần rồi mất đà, phá tiếp 30/s. Không phải quái nhỏ (hố chông không giết ngay); không miễn Bỏng; tìm đường như quái đất khác với chi phí ô luỹ theo tốc phá 30/s (cú húc 60 không tính vào chi phí) **[GĐ]**.
- [ ] **V1-ENM-10** [Should 4 · H8 · T2] Cờ `boarEnabled` tắt → đợt dùng Bảng W không có cột "+ Lợn lòi", không còn biểu tượng/thẻ/chữ của Lợn lòi. Mô phỏng V1-TEST-03 chạy được cả khi bật và tắt. Vitest: tính đoạn thẳng trên đường mẫu; thời gian đi 6 ô thẳng = 3/0.9 + 3/(0.9 × 1.8) giây ±5%; mất đà + khựng 0.3 s khi rẽ; mất đà khi bị đẩy; luỹ −60 đúng 1 lần khi húc lúc đang lao.

### V1-GPL — Luật chơi: phản hồi uốn đường (mới 11/12; H4 Must, H11 Should 7, H16 Could)
- [ ] **V1-GPL-01** [Must · H4 · T2] Đang chọn Luỹ tre, rê chuột/chạm lên ô hợp lệ → ngoài đường hiện tại (GP-03), hiện **đường dự kiến nét đứt** và nhãn chênh lệch cạnh **mỗi cửa rừng**: "+N ô" / "−N ô" / "±0", với N = độ dài đường ngắn nhất của quái đất cơ bản (Chuột, cùng cách tính GP-03) sau khi đặt − trước khi đặt. Cập nhật khi đổi ô trong ≤ 100 ms (`?debug=1` in thời gian tính ra console). Ô sẽ chặn kín → bóng đỏ + thông báo như TB-19, **không** hiện số; ô không hợp lệ khác → không nhãn.
- [ ] **V1-GPL-02** [Must · H4 · T2] Đặt hoặc bán luỹ (cả Ban ngày và Ban đêm) → đường mới hiện kèm nhãn chênh lệch so với trước thao tác ở mỗi cửa rừng trong 1.5 s rồi mờ dần; thao tác mới trong lúc nhãn còn hiện → nhãn thay bằng kết quả thao tác mới. Luỹ bị quái phá đổ không hiện nhãn.
- [ ] **V1-GPL-03** [Must · H4 · T2] Cảm ứng: chạm 1 lần lên ô → xem trước (đường + nhãn); chạm lần 2 cùng ô → đặt; chạm ô khác → xem trước ô đó (giữ UI-11). Nhãn: "+N" màu xanh lá đậm, "−N" đỏ son, chữ ≥ 14 px CSS ở 844×390, có viền/quầng giúp đọc được cả ngày và đêm, không bị trang trí hay lớp động che (lớp giao diện canvas, V1-SCN-07).
- [ ] **V1-GPL-04** [Must · H4 · T2] Vitest cho hàm tính chênh lệch: Màn 1 đặt luỹ (9,8) → "+8" (26 → 34); bán luỹ đó → "−8"; ô làm chặn kín → không có số; Màn 2 (2 cửa) → mỗi cửa một giá trị riêng.
- [ ] **V1-GPL-05** [Should 7 · H11 · T2] Màn kết trận: Thắng → sao + lý do (vd "Máu đình còn 15/20 — cần ≥ 18 cho 3★"); Thắng và Thua đều có 2–3 số liệu: "Đường dài nhất đã bẻ: +N ô" (chênh lệch lớn nhất của đường ngắn nhất so với bản đồ không luỹ, ở bất kỳ cửa nào, trong cả trận), "Trâu húc: X quái" (chỉ Màn 3–4), "Quái đã hạ: Y". Thua → thêm 1 mẹo chọn theo loại quái đã trừ máu đình nhiều nhất (bảng mẹo theo loại trong file truyện). Cờ `resultStats` tắt → màn Thắng/Thua như MVP (UI-09).
- [ ] **V1-GPL-06** [Could · H16 · T2] Thua 2 lần liền cùng một màn ở Thường (đếm trong phiên, không lưu) → màn Thua hiện thêm 1 dòng gợi ý + nút "Chơi ở Dễ" (bấm → đổi độ khó đã chọn sang Dễ và chơi lại); không tự đổi; mỗi màn chỉ gợi ý 1 lần (cờ trong save). Cờ `easySuggest`.

### V1-REL — Phát hành & hạ tầng (Must ↓)
- [ ] **V1-REL-01** [T1] *(sửa 11/12)* DEV: cấu hình Pages (vd `wrangler.toml`) + `npm run deploy:preview` (build + `wrangler pages deploy dist --branch preview`) và `npm run deploy:prod`; tên project Pages lấy từ cấu hình/biến môi trường, không viết cứng tài khoản. **Chủ nhân:** tạo tài khoản Cloudflare, chạy `npx wrangler login` trên máy mình, chạy lệnh deploy (lần đầu tạo project). **Nếu R12 = Có:** chủ nhân nối repo GitHub trong dashboard Pages (build `npm run build`, output `dist`, biến môi trường build đặt trong dashboard); nhánh production của Pages **không phải `main`** (hoặc tắt deploy production tự động) để push lên `main` chỉ tạo preview, không bao giờ tự lên production **[KC: cách cấu hình cụ thể, DEV ghi trong `docs/RELEASE.md`]**.
- [ ] **V1-REL-02** [T1] *(sửa 11/12)* Có ≥ 1 link preview `*.pages.dev` trước 16/12, chạy đủ game (KT-02) gồm chọn độ khó; Kuroko ghi link vào `status.md`. R12 = Không: chủ nhân deploy từ máy mình. R12 = Có: preview tự sinh theo nhánh/commit; Kuroko ghi link preview cố định của nhánh `main`.
- [ ] **V1-REL-03** [T1] `public/_headers` cho Pages: `/assets/*` (tên có hash) cache dài hạn `immutable`; `index.html` và `/privacy/` `no-cache` — bản vá tới người chơi ngay sau deploy.
- [ ] **V1-REL-04** [T1] DEV: `npm run itch:push` (`butler push dist <user>/<game>:html5 --userversion <version>`, user/game từ biến môi trường; cùng `dist/` với Pages). Game chạy trong khung nhúng itch (kích thước DEV đề xuất trong `docs/RELEASE.md`, ≥ 960×540), nút toàn màn hình dùng được, điện thoại ngang chơi được. **Chủ nhân:** tạo tài khoản itch.io, tạo trang dự án (loại HTML, chế độ Draft/Restricted), cài butler + `butler login`, chạy push lần đầu, tick "played in the browser", đặt kích thước nhúng, bật "Mobile friendly" + "Fullscreen button", tắt/để 0 USD mục ủng hộ.
- [ ] **V1-REL-05** [T1] Gắn tên miền sau không sửa code: mọi đường dẫn trong game tương đối (`base './'`); URL tuyệt đối duy nhất (Open Graph, canonical) sinh lúc build từ biến `SITE_URL`; tìm `pages.dev` trong `src/` → 0 kết quả. Gắn domain = chủ nhân thêm Custom domain trong Pages + đổi `SITE_URL` + build/deploy lại.
- [ ] **V1-REL-06** [T1] *(giảm 11/12)* `docs/RELEASE.md` tiếng Việt, **checklist 1 trang** làm theo được không cần DEV, đánh dấu rõ bước **chủ nhân** làm: (a) deploy preview/prod (theo R12); (b) itch push; (c) đặt + push tag theo quy ước ở Ràng buộc chung; (d) quay lui: checkout tag trước → build → deploy Pages + push itch (hoặc dùng lịch sử deploy của Pages/itch **[KC]**); (e) lần đầu: tài khoản, `wrangler login`, `butler login`, `SITE_URL`, bật Web Analytics, mã site dịch vụ đếm sự kiện vào biến môi trường (mã site không phải mật khẩu; token/mật khẩu không bao giờ đưa cho agent). ~~Tài liệu vận hành đầy đủ (Restricted → Public, mật khẩu playtest, gắn domain chi tiết)~~ [Dời v1.1].
- [ ] **V1-REL-07** [T2] Màn "Thông tin" từ menu chính: phiên bản (từ `package.json`), credits (font Be Vietnam Pro, Playfair Display — SIL OFL 1.1; danh sách người playtest từ file dữ liệu), link Chính sách quyền riêng tư, liên hệ. Tệp giấy phép OFL có trong `dist/`.
- [ ] **V1-REL-08** [T2] *(sửa 11/12)* Nhãn ở menu bật/tắt bằng biến build (vd `VITE_RELEASE_LABEL=beta` → "Beta", `=playtest` → "Bản chơi thử", trống → không nhãn); bỏ nhãn ngày 7/1 chỉ bằng build lại. Phiên bản: `1.0.0-beta.N` trước 7/1, `1.0.0` ngày 7/1, vá `1.0.x`.
- [ ] **V1-REL-09** [T1 ảnh Màn 1 trước 16/12; T2 đủ; cảnh Ban ngày/Ban đêm có trước 18/12 cho video 1] *(sửa 11/12)* Xuất PNG từ renderer lặp lại được (script hoặc `?debug=1&shot=<cảnh>`): 1280×720 cho Ban ngày Màn 1 có luỹ + đường dự kiến, Ban đêm đông quái, boss, Gọi trâu đang chạy; **thêm: mỗi màn 1 ảnh Ban ngày không quái không HUD (4 ảnh, dùng cho chủ nhân duyệt — V1-SCN-03, 08) và 1 ảnh Ban đêm có đủ loại quái (dùng cho V1-ENM-01, 03)**; thumbnail 630×500 **[KC]**; sprite từng tháp/quái nền trong suốt. Dùng cho itch và phòng Content (không ảnh Figma).
- [ ] **V1-REL-10** [T3] Trang Pages có thẻ Open Graph (title, description, `og:image` tuyệt đối từ `SITE_URL`, 1200×630), favicon xuất từ renderer, `robots.txt`; kiểm bằng xem nguồn HTML + chủ nhân dán link vào Messenger/Zalo thấy ảnh xem trước.
- [ ] **V1-REL-11** [T2 đo sớm 20/12, T3 chốt] *(sửa 11/12)* Hiệu năng (`engineering/testing.md` §6 trừ Vô tận) **khi bật đủ cảnh quan + hiệu ứng** (mọi cờ H1, H2, H5, H6, H12 đang có trong bản build bật; "tự giảm khi FPS thấp" tắt bằng debug): FPS TB trong 30 s ≥ **55** trên desktop P0 ở cả 4 màn, ≥ **45** trên Chrome Android tầm thấp (3–4 GB RAM) ở 2 màn có bộ đếm vật động cao nhất, với 50 quái + 15 tháp + 1 lần Gọi trâu. Đo lại khi bật "Giảm hiệu ứng": FPS không thấp hơn lần đo đủ hiệu ứng. Tới Menu chính ≤ 3 s với "Fast 4G" giả lập từ link preview; `dist/` ≤ 3 MB. Kết quả 20/12 ghi `status.md` (lệch → báo Kuroko xét C9/C10 hoặc giảm trần Bảng E), kết quả T3 ghi `qa-report.md`.
- [ ] **V1-REL-12** [T3] Draco hồi quy toàn bộ AC MVP (đã điều chỉnh theo bảng trên) + toàn bộ AC v1.0 trên Chrome desktop, và ma trận P0 `engineering/testing.md` §5 (trừ iframe cổng); kết quả vào `qa-report.md`.
- [ ] **V1-REL-13** [T3, 30/12] *(sửa 11/12)* RC: `npm run check` xanh; 0 P0/P1 mở; tiêu chí `engineering/testing.md` §0 có kết quả trong `qa-report.md` (trừ phần playtest/chủ nhân); bản RC đã ở preview và itch (Restricted); commit RC có tag `web-v1.0.0-rc.N` đã push. **Chủ nhân:** chơi RC, xem 4 ảnh cảnh (V1-REL-09), đồng ý hoặc trả lỗi.
- [ ] **V1-REL-14** [T4] *(sửa 11/12)* 2/1: **chủ nhân** chạy `deploy:prod` (lần production đầu tiên, hoặc lần thứ hai nếu đã có bản chơi thử R10) + chuyển trang itch sang Public; tag `web-v1.0.0` đặt trên đúng commit đã deploy; draco kiểm nhanh 5 bước trên link công khai trong 1 giờ. 7/1: build không nhãn Beta, **chủ nhân** deploy + push itch; vá sau đó dùng tag `web-v1.0.x`.
- [ ] **V1-REL-15** [Tuỳ chọn · R10 · T3 (24/12)] *(mới 11/12; chỉ làm khi R10 = Có tại mốc 20/12)* Bản chơi thử Giáng sinh: biến build (vd `VITE_PLAYTEST_LOCK=3,4`) khoá Màn 3–4 với chữ "Mở ngày 2/1/2027" (không chơi được kể cả khi save đã mở; debug vẫn mở được), nhãn "Bản chơi thử" (V1-REL-08); trước khi deploy đạt đủ 5 điều kiện `releases/v1.0-dong-bang.md` §5.1 (gồm V1-FIX, V1-DIFF, V1-SAVE xong; Màn 1–2 có H1 + H2; V1-REL-01..05, Thông tin, `/privacy` có email, analytics tối thiểu chạy; 0 P0). Tag `web-v1.0.0-beta.1`; **chủ nhân** deploy production `*.pages.dev` ngày 23 hoặc 24/12; itch vẫn Restricted. Save tạo bởi bản này mở được ở v1.0 và giữ sao/màn đã mở (V1-SAVE-03). Bỏ biến build → Màn 3–4 chơi bình thường.

## Bảng số liệu khởi điểm (chỉnh khi cân bằng / "chỉnh hình", ghi thay đổi vào `status.md`)

**Bảng M — Màn chơi v1.0** (tre là mức Thường)
| Màn | Tên | Cửa | Đợt | Tre đầu | Hệ số máu | Kỹ năng | Ghi chú |
|---|---|---|---|---|---|---|---|
| 1 | Bờ ruộng đầu làng | 1 | 5 | 200 | ×1.0 | Gõ mõ | như MVP; cảnh V1-SCN-03 |
| 2 | Bến sông | 2 | 7 | 250 | ×1.2 | Gõ mõ | như MVP; cảnh V1-SCN-04 |
| 3 | Cánh đồng khô (mới) | 2 | 6 | 300 | ×1.2 | Gõ mõ, Gọi trâu | V1-MAP-02; cảnh V1-SCN-05 |
| 4 | Gò đình | 2 | 8 | 350 | ×1.25 (chỉnh theo V1-MAP-06) | Gõ mõ, Gọi trâu | bản đồ + đợt Màn 3 MVP; boss đợt 8; cảnh V1-SCN-06 |

**Bảng W — Đợt Màn 3, 4** (khoảng xuất như MVP; Rắn độc 1.0 s; Lợn lòi 1.2 s **[GĐ]**; 2 cửa chia luân phiên)
| Đợt | Màn 3 — mặc định (có Rắn độc) | Màn 3 — C1 | Màn 4 — mặc định (có Rắn độc) | Màn 4 — C1 | + Lợn lòi (H8, cộng thêm khi bật) **[GĐ]** |
|---|---|---|---|---|---|
| 1 | 14 Chuột | 14 Chuột | 15 Chuột | 15 Chuột | — |
| 2 | 10 Chuột + 4 Thằn lằn | như trái | 10 Chuột + 4 Thằn lằn | như trái | — |
| 3 | 8 Ma trơi + 4 Cọp | như trái | 12 Ma trơi + 4 Cọp | như trái | — |
| 4 | 15 Chuột + 6 Rắn độc | 15 Chuột + 4 Thằn lằn | 25 Chuột + 4 Thằn lằn | như trái | Màn 4: +3 |
| 5 | 10 Ma trơi + 5 Thằn lằn + 4 Cọp | như trái | 10 Ma trơi + 6 Cọp + 4 Rắn độc | 10 Ma trơi + 6 Cọp | Màn 3: +3 |
| 6 | 20 Chuột + 6 Rắn độc + 5 Cọp | 25 Chuột + 3 Thằn lằn + 5 Cọp | 15 Chuột + 8 Thằn lằn + 6 Cọp | như trái | Màn 4: +4 |
| 7 | — | — | 30 Chuột + 12 Ma trơi + 6 Rắn độc | 30 Chuột + 12 Ma trơi | — |
| 8 | — | — | Boss + 10 Chuột + 4 Cọp | như trái | — |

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
| Lợn lòi | bị đẩy thì mất đà (V1-ENM-09) |
| Hồi chiêu | 40 s; sẵn sàng khi đợt 1 bắt đầu |

**Bảng R — Rắn độc**
| Máu | Giáp | Tốc | Thưởng tre | Trừ máu đình | Phá luỹ | Chi phí ô luỹ | Nhân hệ số máu màn | Quái nhỏ | Miễn Bỏng |
|---|---|---|---|---|---|---|---|---|---|
| 70 | 0 | 1.0 (×0.5 trong ô luỹ) | 6 | 2 | không | 2 | có | không | không |

**Bảng L — Lợn lòi** (Should H8; số khởi điểm **[GĐ]**)
| Máu | Giáp | Tốc thường | Lao | Khúc cua | Phá luỹ | Gọi trâu | Thưởng tre | Trừ máu đình | Nhân hệ số máu màn | Quái nhỏ | Xuất hiện |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 140 | 2 | 0.9 ô/s | sau ≥ 3 ô thẳng liên tiếp: ×1.8 | mất đà, khựng 0.3 s | 30/s; đang lao húc vào luỹ thì −60 một lần | bị đẩy thì mất đà | 10 | 2 | có | không | Màn 3 đợt 5; Màn 4 đợt 4, 6 (Bảng W) |

**Bảng E — Hiệu ứng: bình thường / "Giảm hiệu ứng"** (trần **[GĐ]**, được hạ nếu V1-REL-11 không đạt)
| Thông số | Bình thường | Giảm hiệu ứng (V1-VIS-04) và tự giảm (V1-VIS-05) |
|---|---|---|
| Hạt trận tối đa cùng lúc (`MAX_PARTICLES`) | 450 (như MVP) | 200 |
| Hạt khi hạ 1 quái thường | ≤ 12 | ≤ 5 |
| Vật/hạt động cảnh quan (H5 + thời tiết H6 + dân làng H12) | ≤ 60 | ≤ 15, không hạt thời tiết |
| Rung khung khi đình mất máu | ≤ 4 px, ≤ 150 ms | tắt |
| Rung đình (UI-06) | như MVP | tắt (chỉ chớp đỏ) |
| Viền đỏ son khi đình mất máu | nháy ≤ 300 ms | hiện tĩnh 300 ms, không nháy |
| Tháp giật khi bắn | 2–4 px | tắt |
| Nháy trúng đòn | ≤ 80 ms | **giữ** (thông tin trận) |
| Đàn trâu Gọi trâu | ≥ 3 con + bụi | ≥ 3 con, bụi ≤ 4 hạt |
| Menu chính động (H10) | có | đứng yên |
| Đường dự kiến, nhãn ±N, thanh máu, chữ nổi | giữ | **giữ** |

**Bảng F — Cờ dữ liệu** (1 file, vd `src/data/features.ts`; mặc định = bật nếu hạng mục đã làm xong)
| Cờ | Hạng mục / điểm cắt | Tắt thì |
|---|---|---|
| `nightmareEnabled` | C3 | ẩn Ác mộng (V1-DIFF-07) |
| `venomSnakeEnabled` | C1 | đợt dùng cột C1 (V1-SNK-05) |
| `storyPaintings` | C2 | tranh → màn chữ (V1-STORY-09) |
| `sceneDetail` = `'full'` / `'accent'` | C10 | chỉ điểm nhấn + bảng màu (V1-SCN-08) |
| `sceneAmbient` | H5 | cảnh đứng yên (V1-SCN-09) |
| `dayNightPlus`, `weather` | H6 | ngày/đêm như MVP (V1-SCN-10) |
| `bossPhase2` | H7 | boss như MVP (V1-ENM-06, 07) |
| `boarEnabled` | H8 | không Lợn lòi (V1-ENM-10) |
| `ambientAudio`, `loiLang` | H9 | không âm nền / không Lời làng (V1-STORY-10, 11) |
| `uiFrame`, `menuScene` | H10 | UI/menu MVP (V1-VIS-06, 07) |
| `resultStats` | H11 | màn kết như MVP (V1-GPL-05) |
| `villagers`, `mapBorder` | H12, H13 | không dân làng / không viền (V1-SCN-11, 12) |
| `mapSelectPainting` | H14 | chọn màn dạng thẻ (V1-VIS-08) |
| `painting3` | H15 | không tranh 3 (V1-STORY-12) |
| `easySuggest` | H16 | không gợi ý Dễ (V1-GPL-06) |
| biến build `VITE_PLAYTEST_LOCK` | R10 | không khoá màn (V1-REL-15) |
Cắt analytics C5 dùng cấu hình build (V1-ANA-01), không phải cờ trong file này.

**Bảng B — Khung cân bằng mô phỏng** (50 lượt/màn/độ khó; `engineering/testing.md` §0, §3; Rắn độc bật, Lợn lòi/boss pha 2 theo cờ hiện hành)
| Độ khó | Bot Ngây thơ | Bot Khá |
|---|---|---|
| Dễ | ≥ 85% | ≥ 98% |
| Thường | 15–50% (Màn 1 được phép cao hơn — màn dạy chơi) | 60–90% |
| Ác mộng | ≤ 5% | 10–40% (lệch lúc 23/12 → C3) |

**Bảng A tối thiểu — Sự kiện analytics** (mọi sự kiện kèm `version`, `host`)
| Sự kiện | Khi | Tham số |
|---|---|---|
| `session_start` | tới Menu chính lần đầu trong lượt tải | `ref` (`tiktok`/`fb`/`yt`/`other`/trống, từ `?ref=`), `device` (`touch`/`desktop`) |
| `level_start` | vào Ban ngày | `level` (1–4), `difficulty` |
| `level_end` | Thắng hoặc Thua | `level`, `difficulty`, `result`, `stars`, `wave` (khi thua), `attempt` (1, 2, 3, 4+) |
| `js_error` / `session_error` | V1-ANA-04 | `code` (mã gộp) |
~~`tutorial_step`, `story`, `level_quit`; tham số `attempt` ở `level_start`, `shrine_hp`, `duration`, `mo_uses`, `trau_uses`, họ trình duyệt~~ [Dời v1.1].

## Giả định v1.0
**Mới / đổi ngày 11/12**
- Cảnh quan chỉ trang trí, đặt lên ô Cản sẵn có hoặc vẽ chồng mép ô theo V1-SCN-07; không đổi loại ô nên cân bằng và ca hồi quy
  tìm đường giữ nguyên. "Đẹp" được quy về: bảng màu từng màn trong dữ liệu, điểm nhấn + mật độ tối thiểu, không che luật chơi,
  chủ nhân nhận ra màn qua ảnh (4/4), tương phản quái đêm ≥ 3:1, FPS. Cảm nhận thẩm mỹ cuối cùng do chủ nhân duyệt (16/12 hướng
  Màn 1, trước RC xem 4 ảnh); sau 23/12 chỉ "chỉnh hình".
- Đình vẽ lại chỉ dùng ở Màn 4 (để thành điểm nhấn riêng); Màn 1–3 giữ đình MVP.
- Các ngưỡng đo (trần hạt 60/450, Giảm hiệu ứng 15/200, nháy 80 ms, rung 4 px, tự giảm khi FPS < 40, tương phản 3:1, mây che
  tối thêm 15%, boss pha 2 ×1.3, số Lợn lòi mỗi đợt) là **[GĐ]**; hành vi đúng mô tả AC là tiêu chí pass.
- "Giảm hiệu ứng" mặc định theo `prefers-reduced-motion` của hệ điều hành; giữ lại mọi thông tin cần để chơi (nháy trúng,
  đường dự kiến, thanh máu, đàn trâu).
- Lớp động cảnh quan chạy theo thời gian thực (như trăng/đèn MVP), không theo tua x2; hạt trận vẫn theo thời gian mô phỏng.
- Thẻ giới thiệu quái thay cho câu thoại lần đầu riêng của Rắn độc/Lợn lòi (một khung duy nhất) để không chồng 2 khung chữ.
  Người chơi từ MVP vẫn thấy thẻ của quái đã gặp (save v1 không có cờ này).
- "Lời làng" hiện ở màn Thua và lớp Tạm dừng (hiểu "màn chờ" = Tạm dừng). Ngân sách 600 từ tính mọi chữ trong file truyện trừ
  bảng tên riêng và nhãn nút.
- H16 đếm số lần thua liên tiếp trong phiên (không lưu); chỉ cờ "đã gợi ý" nằm trong save.
- Lợn lòi tìm đường với chi phí ô luỹ theo tốc phá 30/s; cú húc 60 không tính vào chi phí (đơn giản, chấp nhận Lợn lòi đôi khi
  chọn húc luỹ thay vì đi vòng).
- Git: hercules commit + push thẳng lên `main` bằng thông tin xác thực git đã có sẵn trên máy chủ nhân (agent không xem/nhập
  token); xem Câu hỏi mở 1. Không có CI ở v1.0, `npm run check` chạy local.
- Save do bản chơi thử 24/12 tạo ra là save v2 có thể thiếu trường; V1-SAVE-03 điền mặc định (không cần migrate).

**Giữ từ bản 77 AC**
- **Gọi trâu chọn vùng** (2 thao tác, như đặt công trình) thay vì tác dụng toàn bản đồ: hợp trụ cột "uốn đường"
  (chọn đúng khúc đường vòng), giữ sức mạnh vừa phải. Đẩy lùi theo đoạn đường quái đã đi (MVP đã lưu `trail`) nên
  không bao giờ xuyên luỹ/ô Cản.
- Gọi trâu chỉ có ở Màn 3–4 (theo tiến độ học `business/prd.md`), kể cả khi chơi lại Màn 1–2; đổi được bằng dữ liệu màn.
- Độ khó không đổi máu đình, mốc sao, thưởng; mở khoá màn tính chung; Ác mộng mở sau Màn 4 Thường (theo `business/prd.md`
  4.2). Không đổi độ khó giữa trận.
- Dịch vụ đếm sự kiện cụ thể (vd GoatCounter) và cách mã hoá tham số do DEV chọn trong khuôn `engineering/tech.md`; điều khoản
  miễn phí, hạn mức là **[KC]**.
- Cloudflare Web Analytics chỉ chắc chạy trên bản Pages (bật trong dashboard); trên itch chỉ có sự kiện game +
  thống kê của itch **[KC]**.
- Save v1 giữ nguyên (không xoá) để quay lui được; chuyển một chiều v1 → v2. Bản itch và bản `pages.dev` khác
  origin nên tiến trình lưu riêng — chấp nhận ở v1.0.
- ~~Vì chưa được commit: không CI GitHub, không preview tự động theo nhánh; preview = `wrangler pages deploy --branch
  preview` từ máy chủ nhân.~~ [Thay 11/12: xem Ràng buộc chung — Git, Deploy và R12]. Production lần đầu là ngày 2/1 (hoặc
  24/12 nếu R10 = Có).
- Thoại/tranh/thẻ chỉ tự hiện lần đầu; xem lại bằng "Xoá tiến trình" (hoặc nút debug), không làm nút "Xem lại truyện".
- Rắn độc không là quái nhỏ (để khác Rắn con); không có hiệu ứng "độc" vì v1.0 chưa có dân quân.
- Trong T1, Màn 3 là bản tạm (sao chép Màn 2) để làm save v2 và luồng 4 màn trước; bản đồ thật làm ở T2.
- Tiếng Anh chỉ có ở 1 đoạn trên `/privacy` và mô tả itch (aquila); trong game chỉ tiếng Việt.
- Số liệu ở các bảng trên là khởi điểm; hành vi đúng mô tả AC là tiêu chí pass, giá trị được chỉnh khi cân bằng.

## Câu hỏi mở (không chặn T1)
1. **Quyền git của agent:** đề xuất mặc định hercules được commit + push lên `main` (theo quy ước ở Ràng buộc chung, dùng
   thông tin xác thực git sẵn có trên máy, agent không xem token); tag phát hành chỉ đặt khi Kuroko ghi chủ nhân đồng ý. Chủ
   nhân không muốn agent push → hercules chỉ commit, chủ nhân tự `git push` và `git push --tags`. Cần Kuroko xác nhận trước lần
   push đầu (12/12).
2. **R12 (hạn 14/12):** nếu nối Pages với GitHub, chủ nhân đồng ý đặt nhánh production của Pages khác `main` (vd `production`)
   hoặc tắt deploy production tự động không? Nếu để mặc định (`main` = production) thì mỗi lần hercules push sẽ lên production —
   trái với quy tắc "production do chủ nhân bấm".
3. Email liên hệ ghi trên `/privacy` và màn Thông tin (nên là hộp thư riêng cho game) — cần trước **20/12** (cũng là điều kiện R10).
4. (Chỉ khi R12 = Không) Chủ nhân có cho phép hercules tự chạy `npm run deploy:preview` trên phiên wrangler chủ nhân đã đăng nhập
   (agent không thấy/nhập token) không? Mặc định: **không**, chủ nhân tự chạy. Production và itch Public luôn do chủ nhân bấm.

## Việc chủ nhân phải tự làm (agent không làm thay)
| Hạn | Việc | Liên quan |
|---|---|---|
| 12/12 | Tạo tài khoản Cloudflare và itch.io; trả lời Câu hỏi mở 1 (quyền push của agent) | V1-REL-01, 04 |
| **13/12** | **Duyệt R9**: trọng tâm mới + requirement này (Rắn độc Must; H1–H4 Must; H5–H11 Should; H12–H16 Could; cắt hệ thống) | toàn bộ V1-SCN/VIS/ENM/GPL |
| **14/12** | **Quyết R12**; nếu Có: nối repo GitHub với Pages trong dashboard, đặt nhánh production ≠ `main` (Câu hỏi mở 2) | V1-REL-01, 02 |
| 14/12 (nếu R12 = Không, sau khi DEV báo sẵn sàng) | Theo `docs/RELEASE.md`: `npx wrangler login`, chạy `npm run deploy:preview` lần đầu, gửi link cho Kuroko | V1-REL-02 |
| 14–16/12 | Kiểm máy thật cùng draco: iPhone Safari, Android, Safari Mac; nghe âm thanh; xác nhận quái đêm dễ nhìn | V1-FIX-01, 05, 06 |
| **16/12** | **Duyệt hướng hình ảnh Màn 1** (ảnh V1-REL-09 Màn 1 + chơi preview): đồng ý hoặc góp ý cụ thể (màu, điểm nhấn, mật độ) | V1-SCN-03 |
| 16/12 | itch.io: tạo trang Draft/Restricted, cài + `butler login`, chạy `npm run itch:push` lần đầu, cấu hình nhúng | V1-REL-04, V1-FIX-07 |
| 16/12 | Chốt Q3 (tên làng/nhân vật/giọng kể) | V1-STORY-01, 08 |
| 19–20/12 | Duyệt thoại vùng 1 + thẻ quái + "Lời làng" của orion (≤ 600 từ) | V1-STORY-07, 08, 11, V1-ENM-04 |
| **20/12** | Tạo tài khoản dịch vụ đếm sự kiện, đưa **mã site** (không phải mật khẩu) cho DEV; bật Cloudflare Web Analytics; cung cấp email liên hệ. **Quyết R10** (bản chơi thử 24/12) theo 5 điều kiện; cùng Kuroko quyết C2, C9, C10 | V1-ANA-01, 07, V1-REL-15 |
| 17–23/12 (mỗi lần DEV báo, chỉ khi R12 = Không) | Chạy `deploy:preview` (trừ khi đã cho phép ở Câu hỏi mở 4) | V1-MAP-05 |
| 23/12 | Cùng Kuroko quyết C1, C3, C4, C5 (nếu cần) | V1-SNK-05, V1-DIFF-07 |
| 23 hoặc 24/12 (chỉ khi R10 = Có) | Deploy production bản chơi thử (`web-v1.0.0-beta.1`) | V1-REL-15 |
| 24/12 | Đặt mật khẩu/link riêng trang itch cho playtest 26–28/12 | `business/roadmap.md` T3 |
| 28/12 | Dán link Pages vào Messenger/Zalo kiểm ảnh xem trước; mở dashboard analytics cùng draco | V1-REL-10, V1-ANA-08 |
| 30/12 | Chơi RC, xem 4 ảnh cảnh, đồng ý hoặc trả lỗi | V1-REL-13, V1-SCN-08 |
| 2/1/2027 | `npm run deploy:prod` + chuyển itch sang Public (soft launch Beta) | V1-REL-14 |
| 7/1/2027 | Deploy bản không nhãn Beta (Pages + itch) | V1-REL-08, 14 |
| Khi mua tên miền | Thêm Custom domain trong Pages, đổi `SITE_URL`, báo DEV build lại | V1-REL-05 |
| ~~Khi muốn~~ | ~~Đồng ý commit → mở repo GitHub + CI (tuỳ chọn)~~ | Đã xong 11/12 (KT-C1 = Có); CI → v1.1 |

## Tổng hợp AC v1.0 (sửa 11/12)
Đếm AC còn hiệu lực (không tính V1-ANA-09 đã gộp). Tuần = tuần phải xong.

| Nhóm | Mức | Số AC | T1 | T2 | T3 | T4 | So với bản 77 AC |
|---|---|---|---|---|---|---|---|
| V1-FIX | Must | 7 | 7 (FIX-05 chốt lại ở T3) | | | | giữ 6, giảm 1 (FIX-04) |
| V1-DIFF | Must | 8 | 7 | 1 (chạy lại T3) | | | giữ 8 |
| V1-SAVE | Must | 4 | 4 | | | | giữ 1, sửa 3 |
| V1-MAP | Must | 6 | 1 | 5 | | | giữ 3, sửa 2, giảm 1 (MAP-03) |
| V1-SKL | Must | 10 | | 10 | | | giữ 9, sửa 1 |
| V1-SNK | **Must ↑** | 6 | | 6 | | | giữ 3, sửa 3 |
| V1-STORY | Must 9 · Should 2 · Could 1 | 12 | | 12 | | | giữ 6, sửa 2, giảm 1 (STORY-07); **mới 3** |
| V1-ANA | Must ↓ | 8 | | 7 | 1 | | giữ 4, sửa 1, giảm 3, **gộp 1** (ANA-09) |
| V1-TEST | Must ↓ | 4 | 4 | | | | giữ 2, sửa 2 |
| V1-REL | Must 14 · Tuỳ chọn 1 | 15 | 6 | 3 | 5 | 1 | giữ 6, sửa 7, giảm 1 (REL-06); **mới 1** (REL-15) |
| **V1-SCN** (mới) | Must 8 · Should 2 · Could 2 | 12 | 3 | 9 | | | mới 12 |
| **V1-VIS** (mới) | Must 5 · Should 2 · Could 1 | 8 | | 8 | | | mới 8 |
| **V1-ENM** (mới) | Must 5 · Should 5 | 10 | | 10 | | | mới 10 |
| **V1-GPL** (mới) | Must 4 · Should 1 · Could 1 | 6 | | 6 | | | mới 6 |
| **Tổng** | | **116** | **32** | **77** | **6** | **1** | 77 cũ: giữ 48 · sửa 21 · giảm 7 · gộp 1 · dời trọn 0; mới 40 |

| Mức | Số AC | Ghi chú |
|---|---|---|
| Must | 98 | 76 AC cũ còn hiệu lực + 22 mới (SCN 8, VIS 5, ENM 5, GPL 4) |
| Should | 12 | SCN 2 (H5, H6), VIS 2 (H10), ENM 5 (H7 ×2, H8 ×3), GPL 1 (H11), STORY 2 (H9) |
| Could | 5 | SCN 2 (H12, H13), VIS 1 (H14), GPL 1 (H16), STORY 1 (H15) |
| Tuỳ chọn (R10) | 1 | V1-REL-15 |

Cách tính Must: 76 AC cũ còn hiệu lực đều là Must (gồm V1-SNK nay nâng) + V1-SCN 8 + V1-VIS 5 + V1-ENM 5 + V1-GPL 4 = **98**.
Tổng 116 cao hơn ước lượng ~95 của orion vì Should/Could được tách thành AC riêng (mỗi AC tắt được bằng cờ, cắt theo thứ tự
H11 → H10 → H9 → H8 → H7 → H6 → H5, C9) và cảnh quan viết theo từng màn để duyệt/kiểm từng tuần. Phần dời sang v1.1 nằm **bên
trong** các AC giảm (gạch ngang), không có AC nào dời trọn.

## Nhật ký thay đổi
- 2026-12-11 — pegasus — Tạo bản 77 AC.
- 2026-12-11 — pegasus — Sửa theo trọng tâm mới của chủ nhân (`releases/v1.0-dong-bang.md` mục "Thay đổi cho requirement"):
  bỏ ràng buộc "không commit", thay bằng quy ước commit/tag; Rắn độc lên Must; thêm nhóm V1-SCN, V1-VIS, V1-ENM, V1-GPL,
  V1-STORY-10..12, V1-REL-15; giảm V1-ANA (Bảng A tối thiểu), FIX-04, MAP-03, STORY-07 (600 từ, bỏ script), REL-06; thêm
  Bảng L, E, F; mục "Hercules làm được ngay từ 12/12". Trạng thái: chờ R9 (13/12).
