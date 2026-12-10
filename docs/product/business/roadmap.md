# Roadmap: Thủ Thành Làng Tre v1.0 "Bản Đồng bằng" (4 tuần)

Ngày: 2026-12-10 · Lập bởi: orion · Trạng thái: **đã duyệt 10/12/2026**
Thay thế lộ trình 9 mốc M0–M8 (launch 21/6/2027) theo yêu cầu chủ nhân ngày 10/12/2026: ra mắt công khai
trong ≤ 4 tuần. Các hạng mục không kịp **không bị xoá** mà chuyển xuống mục "Sau ra mắt (v1.1+)" ở cuối.

> **11/12/2026:** kế hoạch các version sau v1.0 (v1.1 → v2.0 mobile) nay nằm ở `releases/README.md`; mục
> "Sau ra mắt (v1.1+)" bên dưới chỉ còn là danh sách gốc để tham chiếu.

## Tầm nhìn v1.0
Một bản **gọn, trọn vẹn trong phạm vi nhỏ**: vùng 1 Đồng bằng gồm 4 màn (màn 4 có boss), mở đầu và kết vùng
có cốt truyện, 3 mức độ khó, thêm kỹ năng **Gọi trâu**, phát hành miễn phí, chỉ tiếng Việt, trên itch.io + domain
riêng. Kết vùng để ngỏ "còn tiếp: Núi rừng" làm móc cho v1.1.

- **Soft launch (Beta): thứ Bảy 2/1/2027** · **Launch v1.0: thứ Năm 7/1/2027** (tròn 4 tuần từ 10/12/2026).
- Không kiếm tiền, không backend, không đăng nhập.

## Giả định lập lịch [GĐ]
- Xây tiếp trên code MVP (`~/Projects/thu-thanh-lang-tre`): không tái cấu trúc lớn, không monorepo.
- Chủ nhân rảnh khoảng 6–10 giờ/tuần, trong đó **bắt buộc**: duyệt quyết định (11–12/12), kiểm máy thật
  (iPhone/Safari, Android) trong tuần 1, duyệt thoại 19–20/12, mời người playtest, bấm phát hành ngày 2/1 và 7/1.
- Lễ: Giáng sinh 24–25/12 (vẫn làm việc nhưng chủ nhân ít rảnh); **31/12–1/1 nghỉ hẳn**, không triển khai bản mới.
- Quy trình mỗi tuần theo skill `it-workflow`: pegasus viết requirement → hercules làm → draco QA →
  Kuroko (PM) tổng hợp. Dữ liệu: `data/it/thu-thanh-lang-tre/`.
- Video theo quy trình đã duyệt: kịch bản → nhạc/SFX tổng hợp → hình xuất từ renderer game (không dùng ảnh Figma)
  → Remotion MP4, không giọng TTS; meme 6–8 sticker, ≥ 2 s/nhịp.

## Phạm vi v1.0 (chi tiết RICE ở `business/prd.md` §5.0)
| Hạng mục | Quyết định |
|---|---|
| Sửa 4 lỗi giao diện tồn đọng + kiểm Safari/thiết bị thật/âm thanh | **Must** |
| Vùng 1 Đồng bằng 4 màn: thêm màn 3 mới "Cánh đồng khô", màn Gò đình của MVP thành màn 4 (boss Thuồng luồng con) | **Must** |
| Kỹ năng **Gọi trâu** (RICE cao nhất trong nhóm tính năng mới, dùng lại khung kỹ năng Gõ mõ) | **Must** |
| Độ khó Dễ / Thường / Ác mộng (hệ số toàn cục, không làm màn riêng) | **Must** (Ác mộng cắt được) |
| Cốt truyện rút gọn: 2 tranh tĩnh vẽ bằng code (mở đầu, kết vùng) + thoại 2–4 câu trước mỗi màn | **Must** |
| Analytics nhẹ không cookie + đếm lỗi JS + trang chính sách quyền riêng tư | **Must** |
| Quái mới **Rắn độc** (luồn qua luỹ, buộc người chơi đổi cách dùng luỹ) | **Should** — cắt đầu tiên nếu trễ |
| Lúa/Ruộng, dân quân, Đá, Vô tận, vùng 2–4, tiếng Anh, backend, BXH, cổng game, hoạ sĩ/nhạc sĩ, kiếm tiền | **Dời v1.1+** |

Vì sao chọn Gọi trâu thay vì Lúa + dân quân: Gọi trâu tương tác thẳng với luỹ (đẩy quái lùi trên đường vòng dài),
công sức nhỏ (khung kỹ năng đã có), không thêm tài nguyên mới. Lúa + dân quân cần tài nguyên thứ hai, HUD mới, đơn
vị cận chiến chặn đường (đụng tới tìm đường) — rủi ro cao trong 2 tuần làm nội dung, và hợp với vùng 2 hơn.

## Lịch 4 tuần
| Tuần | Ngày | Trọng tâm | Agent | Hoàn thành khi |
|---|---|---|---|---|
| **1 — Chốt & nền** | Thứ Năm 10/12 – thứ Tư 16/12 | Quyết định, requirement, sửa lỗi, độ khó, hạ tầng phát hành | pegasus, hercules, draco, cassiopeia, phoenix | xem dưới |
| **2 — Nội dung** | 17/12 – 23/12 | Màn 3 mới, Gọi trâu, Rắn độc, thoại + tranh, analytics | hercules, draco, orion, cassiopeia, aquila, corvus | **Đóng tính năng 23/12** |
| **3 — Hoàn thiện, QA, playtest** | 24/12 – 30/12 | QA toàn bộ, playtest 5–8 người, cân bằng, trang itch/domain | draco, hercules, orion, aquila, corvus | **Bản ứng viên (RC) 30/12** |
| **4 — Ra mắt** | 31/12 – thứ Năm 7/1/2027 | Nghỉ lễ, soft launch 2/1, vá, launch 7/1 | Kuroko, hercules, draco, phòng Content | Công khai trên itch.io + domain |

### Tuần 1 — Chốt & nền (10/12 – 16/12)
- **10–12/12:** chủ nhân trả lời Q1–Q5 (mục Quyết định bên dưới); tạo tài khoản GitHub (repo private), Cloudflare,
  itch.io; mua tên miền (nếu Q2 = mua).
- **pegasus** (xong 12/12): requirement v1.0 gọn + AC ngắn, tái dùng các AC MVP còn đúng; ghi vào
  `data/it/thu-thanh-lang-tre/v1.0/requirements.md` (phần v1.0).
- **hercules:** commit MVP làm baseline (tag `mvp-demo`); sửa 4 lỗi (PRD 1.1–1.4); độ khó 3 mức + màn chọn độ khó;
  chuyển save v1 → v2 (sao màn 3 cũ chuyển sang màn 4); deploy Cloudflare Pages (preview mỗi nhánh) + trang itch.io
  ở chế độ riêng tư (đẩy bằng `butler`); thêm Vitest + script mô phỏng headless đơn giản; bắt đầu Gọi trâu.
- **draco:** kiểm Safari macOS/iOS, Android thật, nghe âm thanh (PRD 1.5) cùng chủ nhân; viết bộ test case v1.0.
- **cassiopeia:** mockup chọn độ khó, nút Gọi trâu trên HUD, khung thoại + khung tranh tĩnh; chỉnh thanh xây dựng/
  hướng dẫn ở khung hẹp (lỗi 2, 3).
- **phoenix:** lịch 3 video (teaser 20/12, Gọi trâu 27/12, ra mắt 7/1).
- **Hoàn thành khi:** 4 lỗi tồn đọng được draco đóng; độ khó chơi được trên link preview; có kết luận Safari/thiết
  bị thật (lỗi mới → backlog tuần 2); requirement đã duyệt.

### Tuần 2 — Nội dung (17/12 – 23/12)
- **orion** (xong 18/12): thoại vùng 1 (≤ 400 từ) + lời đề 2 tranh; chủ nhân duyệt **19–20/12**.
- **hercules:** màn 3 "Cánh đồng khô" (bản đồ + 5–6 đợt, giới thiệu Gọi trâu qua Bé Sen); cân bằng lại màn 4 Gò đình
  có Gọi trâu; Rắn độc (Should); hệ thống thoại (bỏ qua được) + 2 tranh tĩnh vẽ bằng Canvas/SVG + màn "Còn tiếp";
  analytics nhẹ + đếm lỗi; trang `/privacy`.
- **draco:** kiểm từng phần ngay khi xong; chạy mô phỏng cân bằng 4 màn × 3 độ khó.
- **Phòng Content:** aquila viết kịch bản 3 video, corvus storyboard; **video 1 "Luỹ tre bẻ đường quái" đăng ~20/12**.
- **Mốc kiểm giữa tuần — Chủ nhật 20/12:** Gọi trâu và màn 3 chơi được trên preview? Nếu chưa → áp dụng điểm cắt C1–C2.
- **Hoàn thành khi (đóng tính năng, thứ Tư 23/12):** chơi liền mạch màn 1–4 ở cả 3 độ khó trên preview; thoại + tranh
  hiện đúng; không còn P0 đã biết. Sau mốc này chỉ sửa lỗi và chỉnh số.

### Tuần 3 — Hoàn thiện, QA, playtest (24/12 – 30/12)
- **draco:** hồi quy toàn bộ + ma trận thiết bị P0 (`engineering/testing.md` §5) + kiểm analytics gửi đúng sự kiện.
- **Playtest 5–8 người, 26–28/12** (cuối tuần sau Giáng sinh): link itch.io riêng tư + bảng hỏi ≤ 8 câu, tự chơi không
  cần điều phối. **orion** tổng hợp `playtest-1.md` ngày 29/12.
- **hercules:** sửa P0/P1 (P2 nếu kịp), cân bằng lần cuối 29/12; thumbnail + ảnh chụp xuất từ renderer; trang domain
  (thẻ Open Graph, favicon).
- **aquila:** mô tả trang itch.io (tiếng Việt + 1 đoạn tiếng Anh ngắn ghi rõ game chỉ có tiếng Việt); **video 2 "Gọi trâu" đăng ~27/12**.
- **Hoàn thành khi (RC, thứ Tư 30/12):** đạt tiêu chí phát hành v1.0 gọn ở `engineering/testing.md` §0; chủ nhân chơi RC và đồng ý.

### Tuần 4 — Ra mắt (31/12 – 7/1/2027)
- **31/12–1/1:** nghỉ lễ. Không triển khai; chỉ trực lỗi P0 nếu bản preview có vấn đề.
- **Thứ Bảy 2/1 — Soft launch:** itch.io công khai + domain, nhãn "Beta"; chỉ chia sẻ cho người playtest, bạn bè, 1–2
  nhóm Facebook game Việt.
- **3–6/1:** theo dõi lỗi + analytics hằng ngày; v1.0.1 vá (nếu cần) trước **thứ Tư 6/1 — họp go/no-go**.
- **Thứ Năm 7/1 — Launch v1.0:** bỏ nhãn Beta; **video 3 "Ra mắt"** trên TikTok/Facebook; devlog itch.io; vela bắt đầu đo.
- **Hoàn thành khi:** game công khai trên itch.io + domain; 0 lỗi P0 mở; phiên không lỗi ≥ 99% trong 2–6/1.

## Điểm cắt dự phòng (cắt theo thứ tự để giữ ngày 7/1)
| # | Khi nào kích hoạt | Cắt gì | Hệ quả |
|---|---|---|---|
| C1 | 20/12: Rắn độc chưa chơi được | Bỏ Rắn độc → v1.1 | Màn 3–4 dùng quái MVP, đổi đội hình đợt |
| C2 | 20/12: tranh tĩnh vẽ bằng code chưa đạt | Thay bằng màn chữ trên nền giấy + chân dung nhân vật + lời đề lục bát | Ít "điện ảnh" hơn, cốt truyện vẫn đủ |
| C3 | 23/12: Ác mộng lệch khung cân bằng | Chỉ phát hành Dễ + Thường; Ác mộng → v1.0.x | Ít thử thách cho người chơi giỏi |
| C4 | 23/12: màn 3 mới chưa ổn | Màn 3 dùng bản đồ biến thể của màn 2 (đổi cửa rừng, đổi đợt) | Đủ 4 màn nhưng màn 3 ít mới lạ |
| C5 | 23/12: analytics sự kiện chưa xong | Chỉ dùng thống kê trang (Cloudflare Web Analytics) + thống kê itch.io | Không đo được tỉ lệ qua màn ở v1.0 |
| C6 | 28/12: tên miền/DNS trục trặc | Dùng địa chỉ miễn phí `*.pages.dev`, gắn domain sau | Link kém đẹp |
| C7 | 30/12: RC chưa đạt | Bỏ soft launch 2/1; gộp thẳng vào launch 7/1 với nhãn "Beta" | Mất 5 ngày đo trước ra mắt |
| C8 | Thiếu thời gian phòng Content | 3 video → 1 video ra mắt | Ít tiếng vang |
Không bao giờ cắt: 4 lỗi tồn đọng, 4 màn chơi được, chính sách quyền riêng tư (nếu có analytics), 0 lỗi P0.
Nếu 6/1 còn P0 không sửa kịp → dời launch tối đa tới thứ Hai 11/1 và báo chủ nhân (vượt mốc 4 tuần).

## Quyết định chủ nhân cần đưa ra

**Đã chốt (10/12/2026):**
- Q1 — **Duyệt** phạm vi v1.0 gọn.
- Q2 — Tên miền **mua sau**; trước mắt dùng địa chỉ miễn phí `*.pages.dev`, gắn domain khi có (không chặn lịch).
- Chủ nhân giữ quyết định không commit code MVP; hercules làm việc trên cây thư mục hiện tại, chưa tạo commit/tag cho tới khi chủ nhân đồng ý.

| # | Câu hỏi | Khuyến nghị của orion | Hạn |
|---|---|---|---|
| Q1 | Duyệt phạm vi v1.0 gọn: Gọi trâu (Must) + Rắn độc (Should); Lúa/dân quân, Vô tận, tiếng Anh dời v1.1 | Duyệt. Tiếng Anh dời vì chữ đang viết cứng trong code UI, tách ra tốn ~2–3 ngày | 11/12 |
| Q2 | Tên miền: mua (vd `.com`, ~0,3 triệu VND/năm **[KC]**) hay dùng địa chỉ miễn phí `*.pages.dev`? Nếu mua, chốt tên | Mua `.com` (tên `.vn` cần giấy tờ tuỳ thân và lâu hơn **[KC]**) | 12/12 |
| Q3 | Duyệt tên làng/nhân vật và giọng kể hài nhẹ (`business/story.md`) | Duyệt như đề xuất | 16/12 |
| Q4 | Lịch rảnh của chủ nhân: kiểm máy thật (tuần 1), duyệt thoại 19–20/12, chơi RC 30/12, bấm phát hành 2/1 và 7/1; mời 5–8 người playtest 26–28/12 | Xác nhận, hoặc báo ngày bận để dời mốc trong tuần | 12/12 |
| Q5 | Có soft launch 2/1 không, hay ra thẳng 7/1? | Có soft launch: 5 ngày số liệu thật để vá trước khi quảng bá | 23/12 |
Các câu Q1–Q8, D1–D2 của bản cũ: Q2 (cổng), Q3 (tiếng Anh), Q4 (hoạ sĩ/nhạc sĩ), Q6 (tham vấn luật kiếm tiền),
Q8 (Phúc Làng trong BXH), D1, D2 chuyển sang lúc lập kế hoạch v1.1+; Q7 (đăng MVP dịp Tết) không còn cần.

## Sau ra mắt (v1.1+) — backlog theo thứ tự ưu tiên
Thứ tự đề xuất, sẽ chấm lại RICE sau 2 tuần số liệu thật (`metrics.md`). Mốc thời gian là ước lượng thô **[GĐ]**.
| Ưu tiên | Hạng mục | Lý do thứ tự | Bản dự kiến |
|---|---|---|---|
| 1 | v1.0.x: vá lỗi, cân bằng theo analytics, chỉnh từ phản hồi | Giữ người chơi đầu tiên | 1–2 tuần sau 7/1 |
| 2 | Tách chuỗi (i18n) + **tiếng Anh** | Điều kiện để lên cổng quốc tế | v1.1 (~cuối 1/2027) |
| 3 | Chế độ **Vô tận offline** (kỷ lục cục bộ) | Lý do chơi lại rẻ nhất, không cần backend | v1.1 |
| 4 | Nộp **CrazyGames** (SDK, chưa bật quảng cáo); Poki xét sau | Kênh người chơi lớn; thời gian duyệt **[KC]** | v1.1–v1.2 (~2/2027, tránh Tết Nguyên đán 6/2/2027 **[KC]**) |
| 5 | Vùng 2 Núi rừng + **Lúa/Ruộng + Điếm canh/dân quân** + Gấu ngựa, Ong, boss Cọp Ba Móng | Nội dung mới lớn đầu tiên, tiếp mạch "còn tiếp" | v1.2 (~3/2027) |
| 6 | Cây Phúc Làng (vĩnh viễn) | Giữ chân dài hạn, cần đủ màn để có ý nghĩa | v1.2–v1.3 |
| 7 | Vùng 3–4, Mưa rào, Lưới, Ruộng ngập, boss Cá Trê Tinh + Thuồng luồng, kết truyện trọn vẹn | Hoàn tất cốt truyện | v1.3–v2.0 (~5–6/2027) |
| 8 | Tái cấu trúc `sim` tất định + backend Cloudflare, BXH, chống gian lận, Lệnh làng | Chỉ làm khi có lượng người chơi đáng kể | v2.0 |
| 9 | Tranh thuê hoạ sĩ, nhạc thuê (nếu có ngân sách) | Nâng chất lượng trước khi đẩy cổng lớn | song song 5–7 |
| 10 | Đá + tháp cấp 3; Sổ tay làng, thành tựu, tuỳ chọn hỗ trợ, PWA, đồng bộ đám mây | Giá trị phụ | rải rác |
| 11 | Kiếm tiền (quảng cáo thưởng qua cổng, skin/gói vùng) + tham vấn pháp lý | Sau khi có người chơi và tiếng Anh | ≥ v2.0 |
| 12 | Sự kiện Trung thu 2027, gói Tết 2028 | Theo `business/go-live.md` §5 | 9/2027, 1/2028 |
Kế hoạch chi tiết cũ (M1–M8) vẫn dùng được làm tham chiếu khi lập v1.1+: xem lịch sử ở `business/prd.md`, `engineering/tech.md`,
`engineering/testing.md`, `business/go-live.md` (các phần đã đánh dấu **[Dời v1.1+]**).

## Nhật ký quyết định
- 2026-12-10: Chủ nhân duyệt MVP, chọn phạm vi v1.0 gồm 4 nhóm (sửa lỗi, nội dung, kỹ năng & tài nguyên, chơi
  lâu dài); hướng kiếm tiền: quảng cáo thưởng trên cổng + gói vùng/skin theo dịp, không bán sức mạnh.
- 2026-12-10: Chủ nhân yêu cầu rút kế hoạch xuống ≤ 4 tuần → v1.0 "Bản Đồng bằng", launch 7/1/2027, không kiếm
  tiền; kế hoạch 4 vùng chuyển thành lộ trình v1.1+.
- (chờ) Q1–Q5.
