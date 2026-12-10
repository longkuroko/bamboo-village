# Roadmap: Thủ Thành Làng Tre v1.0 "Bản Đồng bằng" (4 tuần)

Ngày: 2026-12-10 (sửa 2026-12-11) · Lập bởi: orion · Trạng thái: **đã duyệt 10/12/2026**; trọng tâm đổi theo chỉ đạo
chủ nhân 11/12/2026, chi tiết hạng mục mới **chờ duyệt (R9, hạn 13/12)**
Thay thế lộ trình 9 mốc M0–M8 (launch 21/6/2027) theo yêu cầu chủ nhân ngày 10/12/2026: ra mắt công khai
trong ≤ 4 tuần. Các hạng mục không kịp **không bị xoá** mà chuyển xuống mục "Sau ra mắt (v1.1+)" ở cuối.

> **11/12/2026:** kế hoạch các version sau v1.0 (v1.1 → v2.0 mobile) nay nằm ở `releases/README.md`; mục
> "Sau ra mắt (v1.1+)" bên dưới chỉ còn là danh sách gốc để tham chiếu.
>
> **11/12/2026: đổi trọng tâm v1.0 theo chỉ đạo chủ nhân.** Nguyên văn: *"trong v1.0 mình sẽ tập trung vào luật chơi, bối cảnh
> chơi, hình ảnh, quái, sáng tạo cảnh quan để có thể đưa lên production sớm nhất, sau đó mình sẽ tập trung nâng cấp hệ thống"*.
> Ngày 2/1 và 7/1 **giữ nguyên** (hạn chót). Phạm vi bên dưới đã sửa: Rắn độc lên Must; thêm hạng mục H1–H16 cho 5 mảng; phần hệ
> thống cắt tối thiểu và chuyển sang **v1.1 "Bản Rường cột"** (bản nâng cấp hệ thống ngay sau v1.0). Chi tiết, ước lượng công,
> bảng giữ/giảm/dời và thay đổi requirement: `releases/v1.0-dong-bang.md`. Chi tiết hạng mục mới chờ chủ nhân duyệt (**R9**,
> hạn CN 13/12). **KT-C1 = Có (11/12):** code đã có git (`github.com/longkuroko/bamboo-village`, tag `mvp-demo`).

## Tầm nhìn v1.0
Một bản **gọn, trọn vẹn trong phạm vi nhỏ, đẹp và có hồn**: vùng 1 Đồng bằng gồm 4 màn (màn 4 có boss), **mỗi màn một cảnh
làng riêng**, quái dễ nhận ra (thêm Rắn độc), mở đầu và kết vùng có cốt truyện, 3 mức độ khó, thêm kỹ năng **Gọi trâu**.
Phát hành miễn phí, chỉ tiếng Việt, trên itch.io + domain riêng. Kết vùng để ngỏ "còn tiếp: Núi rừng" làm móc cho bản sau.
Phần nâng cấp hệ thống để sang v1.1 "Bản Rường cột".

- **Soft launch (Beta): thứ Bảy 2/1/2027** · **Launch v1.0: thứ Năm 7/1/2027** (tròn 4 tuần từ 10/12/2026).
- Không kiếm tiền, không backend, không đăng nhập.

## Giả định lập lịch [GĐ]
- Xây tiếp trên code MVP (`~/Projects/thu-thanh-lang-tre`): không tái cấu trúc lớn, không monorepo. Code đã có git
  (KT-C1 = Có, 11/12/2026). Mọi hình vẽ bằng Canvas 2D như MVP, không file ảnh.
- Năng lực DEV tới đóng tính năng ≈ 16 ngày công **[GĐ]** (kế hoạch 77 AC cũ ≈ 15,5 công). Phạm vi mới: Must ≈ 15,5,
  Should ≈ 4,75, Could ≈ 2,5 (`releases/v1.0-dong-bang.md` §2).
- Chủ nhân rảnh khoảng 6–10 giờ/tuần, trong đó **bắt buộc**: duyệt quyết định (11–12/12), kiểm máy thật
  (iPhone/Safari, Android) trong tuần 1, duyệt thoại 19–20/12, mời người playtest, bấm phát hành ngày 2/1 và 7/1.
- Lễ: Giáng sinh 24–25/12 (vẫn làm việc nhưng chủ nhân ít rảnh); **31/12–1/1 nghỉ hẳn**, không triển khai bản mới.
- Quy trình mỗi tuần theo skill `it-workflow`: pegasus viết requirement → hercules làm → draco QA →
  Kuroko (PM) tổng hợp. Dữ liệu: `data/it/thu-thanh-lang-tre/`.
- Video theo quy trình đã duyệt: kịch bản → nhạc/SFX tổng hợp → hình xuất từ renderer game (không dùng ảnh Figma)
  → Remotion MP4, không giọng TTS; meme 6–8 sticker, ≥ 2 s/nhịp.

## Phạm vi v1.0 (RICE gốc ở `business/prd.md` §5.0; bảng đầy đủ + ước lượng công ở `releases/v1.0-dong-bang.md` §2)
Cập nhật 11/12/2026 theo trọng tâm mới. Hạng mục đánh dấu *(mới)* / *(đổi)* chờ duyệt R9.
| Hạng mục | Mảng | Quyết định |
|---|---|---|
| Sửa 4 lỗi giao diện tồn đọng + kiểm Safari/thiết bị thật/âm thanh | nền | **Must** |
| Vùng 1 Đồng bằng 4 màn: thêm màn 3 mới "Cánh đồng khô", màn Gò đình của MVP thành màn 4 (boss Thuồng luồng con) | luật chơi | **Must** |
| Kỹ năng **Gọi trâu** (RICE cao nhất trong nhóm tính năng mới, dùng lại khung kỹ năng Gõ mõ) | luật chơi | **Must** |
| Độ khó Dễ / Thường / Ác mộng (hệ số toàn cục, không làm màn riêng) | luật chơi | **Must** (Ác mộng cắt được) |
| Lưu v2 + migrate save MVP v1 → v2 (người chơi MVP không mất tiến trình) | nền | **Must**, không bao giờ cắt |
| Quái mới **Rắn độc** (luồn qua luỹ, buộc người chơi đổi cách dùng luỹ) *(đổi)* | quái | **Must** (trước đây Should) |
| Cốt truyện rút gọn: 2 tranh tĩnh vẽ bằng code (mở đầu, kết vùng) + thoại trước mỗi màn; ngân sách chữ ≤ 600 từ *(đổi, trước 400)* | bối cảnh | **Must** |
| H1. Cảnh quan riêng 4 màn: trang trí mới vẽ bằng code + điểm nhấn + bảng màu từng màn, không đổi lưới *(mới)* | cảnh quan | **Must** |
| H2. Hiệu ứng trận (trúng đòn, quái tan thành khói/đom đóm, tháp bắn có lực, đình rung) + "Giảm hiệu ứng" *(mới)* | hình ảnh | **Must** |
| H3. Nhận diện quái: dáng + kiểu di chuyển riêng; thẻ giới thiệu lần đầu gặp *(mới)* | quái | **Must** |
| H4. Phản hồi uốn đường: xem trước đường + nhãn "+N ô" khi đặt luỹ *(mới)* | luật chơi | **Must** |
| Analytics **tối thiểu** không cookie + đếm lỗi JS + trang chính sách quyền riêng tư *(đổi: giảm)* | hệ thống | **Must** |
| Test chống hồi quy cân bằng (Vitest tìm đường/save/kỹ năng + mô phỏng bot) *(đổi: giảm)* | hệ thống | **Must** |
| H5 cảnh sống động · H6 ngày/đêm + thời tiết nhẹ (không mưa) · H7 boss 2 pha · H8 quái **Lợn lòi** · H9 âm thanh nền + "Lời làng" · H10 UI đồng bộ + menu sống động · H11 màn kết trận *(mới)* | 5 mảng | **Should**, cắt từ H11 ngược lên; phần bị cắt → v1.2 |
| H12 dân làng trang trí · H13 viền bản đồ luỹ tre · H14 màn chọn màn dạng tranh bản đồ vùng · H15 tranh 3 Sen & trâu Mộng · H16 gợi ý hạ độ khó *(mới)* | 5 mảng | **Could** |
| Việc hệ thống: RNG có seed, khung `schemaVersion`/migrate tổng quát, `platform` trong analytics, sự kiện analytics phụ, CI, monorepo, lõi tất định, pool, lưới không gian, sinh đợt theo ngân sách *(đổi)* | hệ thống | **Dời v1.1 "Bản Rường cột"** |
| Lúa/Ruộng, dân quân, Đá, Vô tận, vùng 2–4, tiếng Anh, backend, BXH, cổng game, hoạ sĩ/nhạc sĩ, kiếm tiền | | **Dời v1.2+** (xem `releases/README.md`) |

Vì sao chọn Gọi trâu thay vì Lúa + dân quân: Gọi trâu tương tác thẳng với luỹ (đẩy quái lùi trên đường vòng dài),
công sức nhỏ (khung kỹ năng đã có), không thêm tài nguyên mới. Lúa + dân quân cần tài nguyên thứ hai, HUD mới, đơn
vị cận chiến chặn đường (đụng tới tìm đường) — rủi ro cao trong 2 tuần làm nội dung, và hợp với vùng 2 hơn.

## Lịch 4 tuần
| Tuần | Ngày | Trọng tâm | Agent | Hoàn thành khi |
|---|---|---|---|---|
| **1 — Chốt & nền** | Thứ Năm 10/12 – thứ Tư 16/12 | Quyết định, requirement, sửa lỗi, độ khó, hạ tầng phát hành | pegasus, hercules, draco, cassiopeia, phoenix | xem dưới |
| **2 — Nội dung** | 17/12 – 23/12 | Màn 3 mới, Gọi trâu, Rắn độc, thoại + tranh, **cảnh quan 4 màn, hiệu ứng, nhận diện quái, phản hồi uốn đường**, analytics tối thiểu | hercules, draco, orion, cassiopeia, aquila, corvus | **Đóng tính năng 23/12** (tuỳ chọn bản chơi thử 24/12) |
| **3 — Hoàn thiện, QA, playtest** | 24/12 – 30/12 | QA toàn bộ, playtest 5–8 người, cân bằng, "chỉnh hình", trang itch/domain | draco, hercules, orion, aquila, corvus | **Bản ứng viên (RC) 30/12** |
| **4 — Ra mắt** | 31/12 – thứ Năm 7/1/2027 | Nghỉ lễ, soft launch 2/1, vá, launch 7/1 | Kuroko, hercules, draco, phòng Content | Công khai trên itch.io + domain |

### Tuần 1 — Chốt & nền (10/12 – 16/12)
- **10–12/12:** chủ nhân trả lời Q1–Q5 (mục Quyết định bên dưới); tạo tài khoản Cloudflare, itch.io; mua tên miền
  (nếu Q2 = mua). *Đã xong 11/12:* repo GitHub `bamboo-village`, commit + tag `mvp-demo` (KT-C1 = Có).
- **pegasus** (sửa xong 12/12): cập nhật `data/it/thu-thanh-lang-tre/v1.0/requirements.md` theo mục "Thay đổi cho
  requirement" của `releases/v1.0-dong-bang.md` (nhóm mới V1-VIS/SCN/ENM/GPL, giảm V1-ANA/TEST, Rắn độc lên Must,
  bỏ ràng buộc cấm commit). Chủ nhân duyệt lại **CN 13/12** (R9).
- **hercules** (từ 12/12, làm trước các nhóm AC không đổi): sửa 4 lỗi (PRD 1.1–1.4); độ khó 3 mức + màn chọn độ khó;
  chuyển save v1 → v2 (sao màn 3 cũ chuyển sang màn 4); deploy Cloudflare Pages (preview: tự động qua GitHub nếu R12 = Có)
  + trang itch.io ở chế độ riêng tư (đẩy bằng `butler`); thêm Vitest + script mô phỏng headless đơn giản; bắt đầu Gọi trâu;
  **H1 cho màn 1** (điểm nhấn + bảng màu) để chủ nhân duyệt hướng hình ảnh ngày 16/12.
- **draco:** kiểm Safari macOS/iOS, Android thật, nghe âm thanh (PRD 1.5) cùng chủ nhân; viết bộ test case v1.0.
- **cassiopeia:** mockup chọn độ khó, nút Gọi trâu trên HUD, khung thoại + khung tranh tĩnh; chỉnh thanh xây dựng/
  hướng dẫn ở khung hẹp (lỗi 2, 3); bảng màu + phác bố cục điểm nhấn 4 màn (chỉ để tham khảo, không xuất ảnh cho game/video).
- **phoenix:** lịch 3 video (teaser 20/12, Gọi trâu 27/12, ra mắt 7/1), ưu tiên khoe cảnh riêng từng màn.
- **Kiểm thứ Tư 16/12:** Must tuần 1 đúng hạn? Nếu chưa → C9 (chưa mở Should nào).
- **Hoàn thành khi:** 4 lỗi tồn đọng được draco đóng; độ khó chơi được trên link preview; có kết luận Safari/thiết
  bị thật (lỗi mới → backlog tuần 2); requirement đã duyệt lại; chủ nhân đã duyệt hướng hình ảnh màn 1.

### Tuần 2 — Nội dung (17/12 – 23/12)
- **orion** (xong 18/12): thoại vùng 1 (≤ 600 từ, gồm thẻ giới thiệu quái + "Lời làng" nếu làm H9) + lời đề 2 tranh;
  chủ nhân duyệt **19–20/12**.
- **hercules:** màn 3 "Cánh đồng khô" (bản đồ + 5–6 đợt, giới thiệu Gọi trâu qua Bé Sen); cân bằng lại màn 4 Gò đình
  có Gọi trâu; **Rắn độc (Must)**; hệ thống thoại (bỏ qua được) + 2 tranh tĩnh vẽ bằng Canvas/SVG + màn "Còn tiếp";
  **H1 đủ 4 màn, H2 hiệu ứng trận, H3 nhận diện quái, H4 phản hồi uốn đường**; analytics tối thiểu + đếm lỗi; trang
  `/privacy`. Nếu đúng tiến độ: Should theo thứ tự H5 → H11.
- **draco:** kiểm từng phần ngay khi xong; chạy mô phỏng cân bằng 4 màn × 3 độ khó; đo FPS khi bật đủ cảnh + hiệu ứng
  từ 20/12.
- **Phòng Content:** aquila viết kịch bản 3 video, corvus storyboard; **video 1 "Luỹ tre bẻ đường quái" đăng ~20/12**.
- **Mốc kiểm giữa tuần, Chủ nhật 20/12:** Gọi trâu, màn 3, Rắn độc chơi được trên preview? H1 đủ 4 màn? Nếu chưa → áp
  điểm cắt C2, C9, C10. Quyết **R10** (bản chơi thử 24/12).
- **Hoàn thành khi (đóng tính năng, thứ Tư 23/12):** chơi liền mạch màn 1–4 ở cả 3 độ khó trên preview; thoại + tranh
  hiện đúng; mỗi màn có cảnh riêng; không còn P0 đã biết. Sau mốc này chỉ sửa lỗi, chỉnh số và "chỉnh hình" (màu, vị trí,
  mật độ trang trí, tốc hiệu ứng). Không thêm loại trang trí/hiệu ứng mới.
- *(Tuỳ chọn, R10)* **Thứ Năm 24/12:** bản chơi thử màn 1–2 trên production `*.pages.dev` (`web-v1.0.0-beta.1`), chỉ khi
  20/12 đạt đủ 5 điều kiện ở `releases/v1.0-dong-bang.md` §5.1. Không đổi ngày 2/1 và 7/1.

### Tuần 3 — Hoàn thiện, QA, playtest (24/12 – 30/12)
- **draco:** hồi quy toàn bộ + ma trận thiết bị P0 (`engineering/testing.md` §5) + kiểm analytics gửi đúng sự kiện.
- **Playtest 5–8 người, 26–28/12** (cuối tuần sau Giáng sinh): link itch.io riêng tư + bảng hỏi ≤ 10 câu (thêm 3 câu
  về cảnh/không khí làng, gọi tên quái, cảnh nhớ nhất), tự chơi không cần điều phối. **orion** tổng hợp `playtest-1.md`
  ngày 29/12.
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
| C1 | **23/12** (đổi 11/12, trước là 20/12): Rắn độc (nay Must) còn P0 hoặc lệch cân bằng không sửa kịp | Tắt Rắn độc bằng cờ; **trả lại ở v1.0.x** (thuộc Must đã duyệt) | Màn 3–4 dùng quái MVP, đổi đội hình đợt |
| C2 | 20/12: tranh tĩnh vẽ bằng code chưa đạt | Thay bằng màn chữ trên nền giấy + chân dung nhân vật + lời đề lục bát | Ít "điện ảnh" hơn, cốt truyện vẫn đủ |
| C3 | 23/12: Ác mộng lệch khung cân bằng | Chỉ phát hành Dễ + Thường; Ác mộng → v1.0.x | Ít thử thách cho người chơi giỏi |
| C4 | 23/12: màn 3 mới chưa ổn | Màn 3 dùng bản đồ biến thể của màn 2 (đổi cửa rừng, đổi đợt), vẫn mang bộ cảnh "Cánh đồng khô" | Đủ 4 màn nhưng màn 3 ít mới lạ về đường đi |
| C5 | 23/12: analytics tối thiểu chưa xong | Chỉ dùng thống kê trang (Cloudflare Web Analytics) + thống kê itch.io | Không đo được tỉ lệ qua màn ở v1.0 |
| C6 | 28/12: tên miền/DNS trục trặc | Dùng địa chỉ miễn phí `*.pages.dev`, gắn domain sau | Link kém đẹp |
| C7 | 30/12: RC chưa đạt | Bỏ soft launch 2/1; gộp thẳng vào launch 7/1 với nhãn "Beta" | Mất 5 ngày đo trước ra mắt |
| C8 | Thiếu thời gian phòng Content | 3 video → 1 video ra mắt | Ít tiếng vang |
| **C9** (mới) | 16/12 hoặc 20/12: Must chậm tiến độ | Không mở Should mới; Should đang làm dừng theo thứ tự H11 → H10 → H9 → H8 → H7 → H6 → H5; phần cắt → v1.2 | Bản bớt "sống động", luật chơi lõi không đổi |
| **C10** (mới) | 20/12: H1 cảnh quan chưa đạt đủ 4 màn | Mỗi màn chỉ giữ điểm nhấn + bảng màu, bỏ trang trí phụ | Cảnh vẫn khác nhau nhưng thưa hơn |
Không bao giờ cắt: 4 lỗi tồn đọng, 4 màn chơi được, migrate save v1 → v2, mỗi màn có ít nhất 1 điểm nhấn cảnh quan riêng,
chính sách quyền riêng tư (nếu có analytics), 0 lỗi P0, FPS đạt mức yêu cầu khi bật đủ cảnh + hiệu ứng.
Rủi ro lịch chính: Must khít (≈ 15,5/16 công **[GĐ]**); Should là vùng đệm. Duyệt lại requirement trễ 1 ngày (13/12) được
bù bằng việc làm trước các nhóm AC không đổi.
Nếu 6/1 còn P0 không sửa kịp → dời launch tối đa tới thứ Hai 11/1 và báo chủ nhân (vượt mốc 4 tuần).

## Quyết định chủ nhân cần đưa ra

**Đã chốt (10/12/2026):**
- Q1 — **Duyệt** phạm vi v1.0 gọn.
- Q2 — Tên miền **mua sau**; trước mắt dùng địa chỉ miễn phí `*.pages.dev`, gắn domain khi có (không chặn lịch).
- ~~Chủ nhân giữ quyết định không commit code MVP~~ → **11/12/2026: KT-C1 = Có.** Code MVP đã commit + push lên
  `github.com/longkuroko/bamboo-village` (`main`, commit `88ec15c`), tag `mvp-demo`. v1.0 phát hành và rollback theo tag
  `web-v1.0.x`.
- **11/12/2026:** chủ nhân đổi trọng tâm v1.0 sang luật chơi, bối cảnh, hình ảnh, quái, cảnh quan; nâng cấp hệ thống để
  sau v1.0 (→ v1.1 "Bản Rường cột").

**Câu hỏi mới (11/12/2026, chi tiết ở `releases/README.md` §6):**
| # | Câu hỏi | Khuyến nghị của orion | Hạn |
|---|---|---|---|
| R9 | Duyệt chi tiết trọng tâm mới: Rắn độc lên Must; H1–H4 Must; H5–H11 Should; H12–H16 Could; cắt hệ thống theo `releases/v1.0-dong-bang.md` §2.2 | Duyệt | CN 13/12 |
| R12 | Nối Cloudflare Pages với GitHub để có preview tự động theo nhánh (chủ nhân tự nối) | Có | 14/12 |
| R10 | Mở bản chơi thử màn 1–2 trên production 24/12 | Có nếu 20/12 đạt đủ 5 điều kiện | 20/12 |
| R11 | Chấp nhận Vô tận không kịp Tết (→ ~8/4/2027) vì bản hệ thống đi trước | Chấp nhận | 6/1/2027 |

| # | Câu hỏi | Khuyến nghị của orion | Hạn |
|---|---|---|---|
| Q1 | Duyệt phạm vi v1.0 gọn: Gọi trâu (Must) + Rắn độc (Should); Lúa/dân quân, Vô tận, tiếng Anh dời v1.1 | Duyệt. Tiếng Anh dời vì chữ đang viết cứng trong code UI, tách ra tốn ~2–3 ngày | 11/12 |
| Q2 | Tên miền: mua (vd `.com`, ~0,3 triệu VND/năm **[KC]**) hay dùng địa chỉ miễn phí `*.pages.dev`? Nếu mua, chốt tên | Mua `.com` (tên `.vn` cần giấy tờ tuỳ thân và lâu hơn **[KC]**) | 12/12 |
| Q3 | Duyệt tên làng/nhân vật và giọng kể hài nhẹ (`business/story.md`) | Duyệt như đề xuất | 16/12 |
| Q4 | Lịch rảnh của chủ nhân: duyệt lại requirement 13/12, kiểm máy thật + duyệt hướng hình ảnh màn 1 (tuần 1, 16/12), duyệt thoại 19–20/12, (tuỳ chọn) deploy bản chơi thử 23–24/12, chơi RC 30/12, bấm phát hành 2/1 và 7/1; mời 5–8 người playtest 26–28/12 | Xác nhận, hoặc báo ngày bận để dời mốc trong tuần | 12/12 |
| Q5 | Có soft launch 2/1 không, hay ra thẳng 7/1? | Có soft launch: 5 ngày số liệu thật để vá trước khi quảng bá | 23/12 |
Các câu Q1–Q8, D1–D2 của bản cũ: Q2 (cổng), Q3 (tiếng Anh), Q4 (hoạ sĩ/nhạc sĩ), Q6 (tham vấn luật kiếm tiền),
Q8 (Phúc Làng trong BXH), D1, D2 chuyển sang lúc lập kế hoạch v1.1+; Q7 (đăng MVP dịp Tết) không còn cần.

## Sau ra mắt (v1.1+) — backlog theo thứ tự ưu tiên
> **11/12/2026:** cột "Bản dự kiến" dưới đây là bản gốc 10/12, **không còn đúng số**. Thứ tự version hiện hành
> (`releases/README.md` §2): v1.1 Rường cột (nâng cấp hệ thống, gồm cả mục 8 phần "tái cấu trúc `sim` tất định") → v1.2
> Giếng làng (Vô tận) → v1.3 Cây đa (tiếng Anh + CrazyGames) → v1.4 Núi rừng → v1.5 Sông nước → v1.6 Đình làng → v1.7 Hội
> làng (backend, BXH) → v2.0 Gánh hàng rong (mobile).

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
- 2026-12-10: Q1, Q2 chốt (xem trên). (chờ) Q3–Q5.
- 2026-12-11: KT-C1 = Có. Code MVP đã commit + push lên `bamboo-village`, tag `mvp-demo`.
- 2026-12-11: Chủ nhân đổi trọng tâm v1.0 (luật chơi, bối cảnh, hình ảnh, quái, cảnh quan; production sớm nhất; nâng cấp hệ
  thống để sau). orion sửa phạm vi (Rắn độc lên Must, H1–H16, cắt hệ thống), điểm cắt (C1 đổi, thêm C9–C10), lịch tuần;
  ngày 2/1 và 7/1 giữ nguyên. Thêm v1.1 "Bản Rường cột" và đánh số lại v1.2–v1.7 (`releases/README.md`). Chờ R9.
