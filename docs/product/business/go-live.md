# Kế hoạch phát hành: Thủ Thành Làng Tre v1.0

Ngày: 2026-12-10 · Lập bởi: orion · Trạng thái: **bản nháp, chờ chủ nhân duyệt**
**[KC]** = thông tin về nền tảng/pháp lý theo hiểu biết hiện có, **phải kiểm chứng lại** trên trang chính
thức trước khi làm. **[GĐ]** = giả định.

> **Cập nhật 10/12/2026: kế hoạch rút gọn 4 tuần, xem `business/roadmap.md`.** Mục 0 **ghi đè** cho v1.0 gọn; phần
> đánh dấu **[Dời v1.1+]** dùng lại khi lên cổng/kiếm tiền.


> **11/12/2026:** sau v1.0 là v1.1 "Rường cột" (nâng cấp hệ thống); Vô tận chuyển sang v1.2 nên chiến dịch Tết gắn
> với Vô tận **không còn kịp Tết 2027** (quyết định R11 chờ chủ nhân). "v1.1+" trong file này = "sau v1.0"; số version
> chính thức xem `releases/README.md`.
## 0. Phát hành v1.0 gọn
| Việc | v1.0 gọn |
|---|---|
| Kênh | **itch.io** (trang HTML5, "mobile friendly", nút toàn màn hình; đẩy bằng `butler`) + **domain riêng trên Cloudflare Pages** (gói miễn phí; dự phòng địa chỉ `*.pages.dev`). Cùng một bản build |
| Không làm | CrazyGames, Poki, GameDistribution… (cần tiếng Anh + SDK, có quy trình duyệt **[KC: thời gian duyệt]**) → v1.1+ |
| Lịch | Playtest riêng tư (itch restricted) 26–28/12 → **soft launch Beta thứ Bảy 2/1/2027** → go/no-go 6/1 → **launch thứ Năm 7/1/2027** |
| itch.io | Dự án của tài khoản mới có thể chưa hiện trong trang duyệt/tìm kiếm của itch cho tới khi được xét **[KC]** → không trông vào lưu lượng tự nhiên từ itch; link trực tiếp vẫn chơi được. Tạo trang sớm (tuần 1) ở chế độ riêng tư |
| Kiếm tiền | **Không** (không quảng cáo, không bán, tắt mục "ủng hộ" trên itch hoặc để 0 USD **[GĐ]**) → không cần tham vấn pháp lý kiếm tiền ở bản này |
| Pháp lý tối thiểu | Trang `/privacy` (tiếng Việt, kèm 1 đoạn tiếng Anh): thu gì (sự kiện chơi ẩn danh, lỗi JS, thống kê trang; không cookie, không ID lâu dài, không dữ liệu cá nhân), dịch vụ bên thứ ba (Cloudflare, dịch vụ đếm sự kiện), liên hệ. Không cần banner đồng ý nếu đúng là không cookie/không ID **[KC — đối chiếu Luật BVDLCN 2025/NĐ 13/2023]**. Giấy phép font OFL kèm build; credits; tra nhãn hiệu tên game trước khi chạy video 7/1. Quy định game tại VN (NĐ 147/2024): game miễn phí, không máy chủ, phát hành cá nhân — vẫn **[KC]**, ghi nhận hỏi trước khi kiếm tiền |
| Văn hoá | 1 người am hiểu đọc thoại vùng 1 (≤ 400 từ) trong 20–23/12 |
| Checklist sản phẩm | Màn "Thông tin" (phiên bản, credits, link chính sách); thumbnail itch (630×500 **[KC]**) + 3–5 ảnh chụp xuất từ renderer; mô tả ngắn; Open Graph + favicon cho domain; analytics bật trên production |
| Marketing | 3 video TikTok/Facebook theo quy trình đã duyệt: (1) teaser "Luỹ tre bẻ đường quái" ~20/12, (2) "Gọi trâu" ~27/12, (3) "Ra mắt Bản Đồng bằng" 7/1. Link trong bio dẫn về domain có `?ref=tiktok\|fb`; vela đo từ 7/1. Mời playtest qua video 1 |
| Vận hành 2 tuần đầu | Xem lỗi/analytics hằng ngày 2–13/1; hotfix P0 ≤ 48 h (chủ nhân bấm phát hành); báo cáo tuần `metrics.md` do orion lập |

## 1. Kênh phát hành **[Dời v1.1+]** (trừ itch.io + domain, đã dùng ở v1.0 gọn)
| Kênh | Vai trò | Yêu cầu / quy trình (theo hiểu biết) | Ưu / nhược |
|---|---|---|---|
| **Domain riêng** (vd `thuthanhlangtre.com`, tên chốt sau) trên Cloudflare Pages | Nhà chính: người Việt từ mạng xã hội, BXH, PWA | Tự host; cần chính sách quyền riêng tư; tên miền `.vn` phải đăng ký bằng giấy tờ tuỳ thân **[KC]** | Toàn quyền, không chia doanh thu; phải tự kéo người chơi |
| **itch.io** | Playtest kín (trang "restricted"/mật khẩu), soft launch, devlog, cộng đồng indie | Tải zip HTML5 có `index.html`, chọn kích thước nhúng + nút toàn màn hình + "mobile friendly"; giới hạn ~500 MB/1.000 tệp sau giải nén **[KC]**; tự đặt % chia cho itch (mặc định 10%) **[KC]**; đẩy bản bằng CLI `butler` | Dễ, nhanh, không độc quyền; lượng người chơi casual thấp |
| **CrazyGames** | **Kênh launch chính (khuyến nghị)** | Đăng ký Developer Portal → nộp bản → QA của CrazyGames → **Basic Launch** (lượng truy cập giới hạn, đo chỉ số) → **Full Launch** nếu chỉ số tốt **[KC]**. Cần tích hợp SDK (sự kiện tải/chơi, quảng cáo giữa giờ + thưởng, có thể dùng dữ liệu người dùng/save) để có doanh thu **[KC]**. Thường yêu cầu: chạy tốt trong iframe, có tiếng Anh, không link/quảng cáo ngoài, dung lượng tải đầu nhỏ (mobile càng nhỏ càng tốt) **[KC]**. Có ưu đãi chia doanh thu cao hơn nếu độc quyền **[KC]** | Quy trình tự phục vụ rõ ràng, lượng người chơi lớn, có dashboard retention; doanh thu quảng cáo chia sẻ |
| **Poki** | Tuỳ chọn, nộp song song khi đủ chất lượng | Nộp qua Poki for Developers; được chọn lọc kỹ, có thể cho chạy playtest với người chơi thật và gửi video ghi lại **[KC]**; nếu được nhận thường yêu cầu **độc quyền trên web** **[KC]**; bắt buộc Poki SDK, rất khắt khe về thời gian tải | Lượng người chơi rất lớn (nhiều người chơi nhỏ tuổi, mobile); độc quyền có thể xung đột CrazyGames/domain |
| GameDistribution, Newgrounds, Y8 | Phân phối thêm sau launch | Tự nộp, SDK riêng **[KC]** | Tăng phủ sóng, doanh thu nhỏ; làm sau v1.0 |
| Zalo Mini App / Facebook | Không làm ở v1.0 | Zalo cần pháp nhân + vướng quy định game trong nước **[KC]** | Hợp người Việt nhưng chi phí pháp lý cao |

**Khuyến nghị:** itch.io (playtest + soft launch) → **CrazyGames** (launch chính, không độc quyền) +
domain riêng (người Việt, BXH). Chỉ nộp Poki nếu chủ nhân chấp nhận khả năng phải độc quyền web;
khi đó quyết định trước khi nộp CrazyGames.

Tác động kỹ thuật: build theo nền tảng (`engineering/tech.md` §8) — bản cổng không có link ngoài, không service
worker, quảng cáo/save qua SDK; bản domain có PWA, banner đồng ý analytics.

## 2. Giai đoạn phát hành **[Dời v1.1+]** (lịch v1.0 gọn ở §0)
| Giai đoạn | Thời gian dự kiến | Nội dung | Điều kiện qua giai đoạn |
|---|---|---|---|
| Playtest kín | M2 (2/2027), M5 (5/2027) | itch.io restricted, mời qua link | `engineering/testing.md` §7 |
| **Soft launch** (beta công khai) | **24/5/2027** | itch.io công khai + domain riêng; nhãn "Beta"; chưa quảng cáo | `engineering/testing.md` §9 mục soft launch |
| Đo & chỉnh | 24/5 – 13/6 | Theo dõi D1/D7, màn bỏ ngang, lỗi; 1–2 bản vá cân bằng | Chỉ số sàn đạt |
| Nộp CrazyGames | ~7/6/2027 | Bản có SDK, thumbnail, mô tả en | Qua QA cổng **[KC: thời gian duyệt]** |
| **Launch v1.0** | **~21/6/2027** | Basic Launch trên CrazyGames + bỏ nhãn Beta trên domain + chiến dịch mạng xã hội | `engineering/testing.md` §9 mục launch |
| Full Launch cổng | theo đánh giá của CrazyGames | | Chỉ số do cổng quyết định **[KC]** |

## 3. Checklist trước phát hành
v1.0 gọn chỉ cần các mục ở §0; các mục về BXH, D1, SDK/quảng cáo cổng, tranh/nhạc thuê, tham vấn kiếm tiền,
bản tiếng Anh dưới đây **[Dời v1.1+]**.
**Sản phẩm**
- [ ] Đạt tiêu chí chất lượng `engineering/testing.md` §9.
- [ ] Màn hình "Thông tin": phiên bản, credits (hoạ sĩ, nhạc, font, người playtest), liên hệ, link chính sách (chỉ bản domain/itch).
- [ ] Thumbnail/ảnh bìa đúng các cỡ cổng yêu cầu **[KC]**; 3–5 ảnh chụp; video gameplay 15–30 s; mô tả ngắn + dài (vi/en).
- [ ] Trang domain: thẻ Open Graph (ảnh xem trước khi chia sẻ Facebook/Zalo), favicon, `robots.txt`, sitemap.
- [ ] Theo dõi lỗi + analytics bật trên production; đã thử báo động.
- [ ] Sao lưu D1 tự động (Time Travel/export hằng ngày) **[KC]**; có lệnh khôi phục.

**Pháp lý cơ bản** (không phải tư vấn pháp lý; nên hỏi luật sư trước khi bật kiếm tiền tại VN)
- [ ] **Chính sách quyền riêng tư** (vi/en) tại `/privacy`: thu gì (ID ẩn danh, sự kiện chơi, lỗi, tên hiển thị BXH,
      IP chỉ dùng chống spam, không lưu lâu), để làm gì, lưu bao lâu (sự kiện thô 90 ngày **[GĐ]**), bên thứ ba
      (Cloudflare, SDK + đối tác quảng cáo của cổng), cách yêu cầu xoá (theo ID), liên hệ. Đối chiếu Luật Bảo vệ
      dữ liệu cá nhân 2025 + Nghị định 13/2023/NĐ-CP **[KC: hiệu lực, nghĩa vụ cụ thể]** và GDPR (người chơi EU).
- [ ] **Đồng ý analytics** trên domain (banner, mặc định không lưu ID lâu dài). Trên cổng, đồng ý quảng cáo do SDK cổng xử lý **[KC]**.
- [ ] **Trẻ em:** cổng web có nhiều người chơi nhỏ tuổi → không thu dữ liệu cá nhân; tên BXH **ghép từ danh sách có sẵn**
      (vd "Trưởng làng Tre Xanh 27") thay vì gõ tự do — tránh lộ thông tin và từ tục.
- [ ] **Điều khoản sử dụng** ngắn (BXH có quyền xoá điểm gian lận, game cung cấp "nguyên trạng").
- [ ] **Font:** Be Vietnam Pro, Playfair Display — SIL OFL 1.1, cho phép nhúng; kèm tệp giấy phép trong build, ghi credits.
- [ ] **Âm thanh:** SFX/nhạc tự tổng hợp = của chủ nhân. Mẫu âm thanh bên ngoài (nếu có) chỉ CC0, lưu nguồn tại `ASSETS.md`.
- [ ] **Tranh/nhạc thuê:** hợp đồng bằng văn bản, chuyển nhượng quyền tài sản (dùng trong game, marketing, bản cập nhật),
      người sáng tác được ghi tên.
- [ ] **Tên game/logo:** tra cứu nhãn hiệu trên cơ sở dữ liệu Cục Sở hữu trí tuệ trước khi đẩy marketing;
      đăng ký nhãn hiệu là tuỳ chọn sau launch.
- [ ] **Quy định trò chơi điện tử tại VN:** Nghị định 147/2024/NĐ-CP phân loại game G1–G4 và có thủ tục với
      game phát hành cho người dùng VN (thường gắn với doanh nghiệp) **[KC]**. Game có BXH online có thể bị coi là
      tương tác với máy chủ. Cần tham vấn trước khi: bật quảng cáo/bán hàng trên domain hướng tới người Việt.
      Phát hành qua cổng nước ngoài là trường hợp khác, cũng cần hỏi.
- [ ] **Thuế:** thu nhập từ cổng/quảng cáo là thu nhập cá nhân phải kê khai **[KC]**.
- [ ] **Văn hoá – tín ngưỡng:** 1–2 người am hiểu văn hoá làng/tín ngưỡng đình đọc kịch bản `business/story.md` và xem tranh trước khi phát hành.

## 4. Marketing — phối hợp phòng ban Content
v1.0 gọn: 3 video ở §0. Bảng giai đoạn dưới đây (Tết 2027, lore, soft launch 24/5, launch 21/6) **[Dời v1.1+]** — sẽ
lập lại theo lịch v1.1+.
Kuroko (Content Manager) điều phối theo skill `content-workflow`: phoenix (kế hoạch, lịch), aquila (kịch bản,
caption), corvus (storyboard, review bản dựng), vela (số liệu). Video theo quy trình đã duyệt: kịch bản →
nhạc/SFX tổng hợp → hình (xuất từ renderer game, **không dùng ảnh Figma**) → Remotion MP4, không giọng TTS;
nhịp meme theo lưu ý đã có (6–8 sticker, ≥ 2 s/nhịp).

| Giai đoạn | Thời gian | Nội dung chính | Kênh | Mục tiêu đo |
|---|---|---|---|---|
| Xây kênh | 12/2026 – 1/2027 | Devlog 2 video/tuần: "Luỹ tre bẻ cong đường quái", "Một người + đội AI làm game làng quê Việt", trước/sau đồ hoạ | TikTok, YouTube Shorts, Facebook | 1.000 người theo dõi **[GĐ]** |
| Tết 2027 | 25/1 – 14/2 | Video "Giữ đình đêm giao thừa"; mời đăng ký playtest (form) | như trên + nhóm Facebook game indie | 100 người đăng ký playtest |
| Lore & hé lộ | 3 – 5/2027 | Chuỗi "Quái làng" (mỗi quái/boss 1 video, tranh Đông Hồ), hé lộ vùng mới | + itch.io devlog, Reddit (r/IndieDev, r/towerdefense) bằng tiếng Anh | tỉ lệ xem hết ≥ 40% |
| Soft launch | 24/5 | "Bản Beta đã chơi được" + thử thách "qua được màn Cọp Ba Móng không?" | + link trong bio có `?ref=` | lượt chơi từ mạng xã hội, feedback |
| Launch | ~21/6 | Trailer 30–45 s (vi/en), bài đăng nhóm game, gửi trang tin game Việt **[KC: danh sách]**, r/WebGames | tất cả | lượt chơi tuần đầu |
| Sau launch | hằng tuần | Clip Lệnh làng của tuần, vinh danh top BXH, hé lộ sự kiện | tất cả | D7 của người đến từ mạng xã hội |
Link mạng xã hội dẫn về **domain riêng** (gắn `?ref=tiktok|fb|yt`); cổng thì để cổng tự kéo người chơi.

## 5. Vận hành sau phát hành
| Việc | Tần suất | Ai |
|---|---|---|
| Xem lỗi mới, cảnh báo | hằng ngày tuần đầu, sau đó 2 lần/tuần | Kuroko → hercules sửa, draco kiểm |
| Hotfix P0 | ≤ 48 h | hercules, draco; chủ nhân bấm phát hành |
| Báo cáo chỉ số (`business/prd.md` §6) | hằng tuần → `data/products/thu-thanh-lang-tre/metrics.md` | orion + script `tools/report` |
| Kiểm duyệt BXH (gian lận, tên) **[Dời v1.1+]** | hằng tuần; BXH tuần reset 00:00 thứ Hai (UTC+7) | Kuroko |
| Cân bằng theo dữ liệu (màn thắng lần đầu < 40% / > 90%) | 2 tuần/lần | orion đề xuất → phòng IT |
| Trả lời bình luận cổng/itch/mạng xã hội | 2–3 lần/tuần | chủ nhân (có thể nhờ aquila soạn trước) |
Quy tắc cập nhật: không đổi luật làm hỏng save; đổi `sim_version` → BXH tuần mới; ghi changelog (vi/en).

### Lịch cập nhật & sự kiện
| Bản | Thời gian dự kiến | Nội dung |
|---|---|---|
| v1.0.x | 2 tuần sau launch | vá lỗi, cân bằng |
| v1.1+ | từ ~cuối 1/2027 | **Thay bằng backlog "Sau ra mắt (v1.1+)" trong `business/roadmap.md`** (tiếng Anh, Vô tận offline, CrazyGames, vùng 2…) |
| **Sự kiện Trung thu** | phát hành ~1/9/2027 (Rằm tháng Tám 2027 ≈ 15/9 **[KC lịch âm]**) | màn sự kiện "Đêm hội trăng rằm", Lệnh làng chủ đề đèn ông sao, skin đèn lồng cho tháp (miễn phí khi chơi sự kiện + gói skin trả phí nếu đã có kênh bán) |
| **Gói Tết 2028** | phát hành ~5/1/2028 (Tết Mậu Thân ≈ 26/1/2028 **[KC]**) | vùng "Chợ Tết" (4 màn), skin hoa đào/câu đối, sự kiện mừng xuân |
Bán skin/gói vùng: chọn kênh bán trước 7/2027 (mua trong game qua cổng nếu cổng hỗ trợ **[KC]**, hoặc gói
ủng hộ trên itch.io). Không bán sức mạnh; vùng trả phí chỉ là nội dung thêm, không cần để phá đảo.
