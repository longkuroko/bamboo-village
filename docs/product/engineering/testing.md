# Chiến lược kiểm thử: Thủ Thành Làng Tre v1.0

Ngày: 2026-12-10 · Lập bởi: orion · Trạng thái: **bản nháp, chờ chủ nhân duyệt**
Phụ trách chính: draco (QA) viết/chạy test; hercules (DEV) viết unit test cùng code; pegasus đưa tiêu
chí vào requirement từng mốc. **[GĐ]** = giả định.

> **Cập nhật 10/12/2026: kế hoạch rút gọn 4 tuần, xem `business/roadmap.md`.** Mục 0 dưới đây **ghi đè** cho v1.0 gọn;
> các phần đánh dấu **[Dời v1.1+]** là chiến lược đầy đủ cho các bản sau.


> **11/12/2026:** "v1.1+" trong file này = "sau v1.0". Từ v1.1 "Rường cột" (nâng cấp hệ thống) mới có CI, lõi tất định và
> bot mô phỏng lặp lại được — xem `releases/v1.1-ruong-cot.md`, `architecture/algorithms.md`.
## 0. Kiểm thử v1.0 gọn (10/12/2026 – 7/1/2027)
| Tầng | v1.0 gọn | Khi |
|---|---|---|
| Unit (Vitest) | Chỉ logic mới/đổi: Gọi trâu (đẩy lùi đúng hướng, không qua luỹ, boss chỉ chậm), Rắn độc luồn luỹ, hệ số độ khó, chuyển save v1 → v2, Esc huỷ chọn xây; giữ ca tìm đường Màn 1 (26 → 34 ô) làm hồi quy | mỗi PR |
| Mô phỏng headless | Script Node chạy bot "Ngây thơ" + "Khá" (§3) trên 4 màn × 3 độ khó × 50 lần chơi (MVP còn `Math.random` → lấy tỉ lệ trung bình, không đòi tất định) | khi đổi số liệu; bắt buộc 23/12 và 29/12 |
| Kiểm tay theo test case | draco: luồng chính menu → màn 1–4 → kết vùng; thoại/tranh bỏ qua được; độ khó; lưu/tải; 4 lỗi tồn đọng; ảnh chụp 1280×720, 800×600, 844×390 so bằng mắt (thay Playwright) | tuần 1–3 |
| Thiết bị thật | Ma trận §5 trừ dòng "iframe cổng"; P0 = Chrome Windows, Chrome + Safari macOS, iOS Safari, Chrome Android tầm thấp | tuần 1 (dò) + tuần 3 (chốt) |
| Hiệu năng | §6 trừ dòng Vô tận: ≥ 55 FPS desktop, ≥ 45 Android tầm thấp với 50 quái; tải menu ≤ 3 s | tuần 3 |
| Analytics | Sự kiện tới đúng dịch vụ, không gửi dữ liệu cá nhân, lỗi JS được đếm | tuần 3 |
| Playtest | 1 vòng, 5–8 người, 26–28/12, tự chơi qua link itch.io riêng tư + bảng hỏi ≤ 8 câu → `playtest-1.md` | tuần 3 |
Khung cân bằng v1.0: dùng bảng §3 cho Dễ và Thường; **Ác mộng không có cây Phúc Làng** → mục tiêu bot "Khá" 10–40%
**[GĐ]**. Nếu lệch khung lúc 23/12 → điểm cắt C3 (bỏ Ác mộng).

**Tiêu chí phát hành v1.0 gọn (thay §9 cho bản này):**
- [ ] 0 lỗi P0/P1 mở; 4 lỗi tồn đọng MVP đã đóng; Safari/iOS/Android thật đã kiểm.
- [ ] Vitest xanh; build không lỗi; bot "Khá" ở Thường thắng 60–90% mỗi màn; mỗi màn có ≥ 1 người thật thắng.
- [ ] Hiệu năng đạt trên thiết bị P0.
- [ ] Playtest: điểm vui TB ≥ 3,5/5 **[GĐ]**; ≥ 4/5 người (hoặc ≥ 80%) hiểu luỹ tre không cần giải thích; ≥ 60% qua màn 4 ở Thường.
- [ ] Chủ nhân đã duyệt thoại; trang `/privacy` đã đăng; analytics hoạt động.
- [ ] **Launch 7/1:** soft launch 2–6/1 có phiên không lỗi ≥ 99% và không có P0 mới (nếu bỏ soft launch theo C7: chỉ cần mục trên).

## 1. Tháp kiểm thử **[Dời v1.1+]**
| Tầng | Công cụ | Chạy khi | Chiếm tỉ lệ |
|---|---|---|---|
| Unit + property test (`sim`, `content`) | Vitest + fast-check | mỗi PR | nhiều nhất |
| Mô phỏng headless/bot cân bằng | `packages/tools` trên Node | PR (smoke) + hàng đêm (đầy đủ) | — |
| Tất định chéo engine | Playwright chạy `sim` trong Chromium/Firefox/WebKit + Node, so `stateHash` | hàng đêm | ít |
| E2E trình duyệt + ảnh chụp so sánh | Playwright | hàng đêm + trước phát hành | ít |
| Thiết bị thật + hiệu năng | tay, theo ma trận §5 | cuối mỗi mốc | — |
| Playtest người thật | xem §7 | M2, M5, soft launch | — |

## 2. Unit test (`packages/sim`)
| Mảng | Ca kiểm chính |
|---|---|
| Tìm đường | Bản đồ mẫu cố định → độ dài đường đúng (vd Màn 1: 26 ô; đặt luỹ (9,8) → 34 ô); chi phí ô luỹ theo công thức (Chuột ≈ 49, Thằn lằn ≈ 11,5, Cọp ≈ 4,4, Boss ≈ 2,1); hoà chi phí ưu tiên đường không phá luỹ; Ma trơi/Ong bay thẳng; Rắn độc luồn luỹ; quái lội chỉ đi ô nước + đường |
| Không chặn kín (property) | Đặt ngẫu nhiên 1–40 luỹ hợp lệ trên mọi bản đồ → luôn còn lối từ mọi cửa; không quái nào đứng/đi vào ô luỹ còn máu hay ô Cản |
| Tính lại đường | Đặt/bán/đổ luỹ → quái tính lại trong cùng tick, không nhảy cóc |
| Chiến đấu | Giáp phẳng (tối thiểu 1), Bỏng không cộng dồn/miễn Bỏng, buff trống lấy mức cao nhất, Gõ mõ cộng đúng công thức, Mưa rào dập Bỏng, Lưới trói (boss 1/2 thời gian), Gọi trâu đẩy lùi không đẩy qua luỹ |
| Dân quân | Chặn tối đa N quái, hồi sinh sau X giây, trúng độc Rắn độc, bị Gấu ngựa đánh văng |
| Kinh tế | Hoàn 60% (100% trước đợt 1), thưởng đợt, gọi sớm (+giây còn lại), Ruộng sinh Lúa mỗi đợt, sửa đình 1 lần/đợt, Đá rơi đúng bảng, không âm tài nguyên |
| Khai thác lỗ hổng | Bán–mua lại liên tục không sinh lời; xây/bán luỹ để "kẹt" quái tại chỗ (quái phải luôn tiến); gọi sớm liên tục không phá cân bằng |
| Tiến trình | Sao tốt nhất, mở khoá vùng/độ khó, Hương khói nhận/tiêu/đổi điểm, chuyển save v1 → v2, save hỏng → mặc định |
| Vô tận / Lệnh làng | Ngân sách đợt tăng đơn điệu, cùng seed → cùng đợt; cấu hình ngày giống nhau giữa client và server |
| Tất định & replay | Cùng seed + lệnh → cùng `stateHash` sau 10.000 tick; ghi rồi phát lại replay ra cùng điểm |
| Dữ liệu (`content:check`) | Schema hợp lệ, mọi cửa có lối, khoá i18n đủ vi/en, mã quái/tháp tồn tại |
Mục tiêu độ phủ dòng `packages/sim` ≥ 80%; không đặt mục tiêu độ phủ cho `client`.

## 3. Mô phỏng headless & bot cân bằng
Ba mức bot, chạy trên `sim` ở tốc độ tối đa (không vẽ):
| Bot | Chiến lược | Vai trò |
|---|---|---|
| Ngây thơ | Đặt tháp rẻ nhất gần đường, nâng cấp khi dư, không luỹ/kỹ năng | Đại diện người mới |
| Khá | Heuristic: luỹ kéo dài đường, tháp ở điểm hội tụ, kỹ năng khi đông quái, Ruộng sớm | Đại diện người chơi trung bình |
| Giỏi | Tìm kiếm (leo đồi/tiến hoá) trên thứ tự xây, 200+ lần thử mỗi màn | Trần kỹ năng; phát hiện chiến thuật phá game |

Khung tỉ lệ thắng mục tiêu **[GĐ]** (200 seed/màn/độ khó, chạy hàng đêm):
| Độ khó | Ngây thơ | Khá | Giỏi | Thời lượng màn (x1) |
|---|---|---|---|---|
| Dễ | ≥ 85% | ≥ 98% | 100% | 4–7 phút |
| Thường | 15–50% | 60–90% | ≥ 98% (3★ ≥ 70%) | 5–8 phút |
| Ác mộng (cây Phúc Làng đầy) | ≤ 5% | 10–40% | 50–90% | 6–10 phút |
- Vô tận: bot giỏi sống trung vị 25–40 đợt; không có chiến thuật nào sống mãi (dừng mô phỏng ở đợt 200).
- Báo cáo hàng đêm `tools/report-balance` → bảng markdown (thắng %, sao, đợt thua phổ biến, tháp được
  dùng nhiều nhất); **cảnh báo** khi một màn lệch khỏi khung hoặc đổi > 10 điểm % so với hôm trước.
- Bot không thay thế người chơi: số liệu bot chỉ để thu hẹp vùng cân bằng; chốt bằng playtest (§7).

## 4. E2E trình duyệt (Playwright: Chromium, Firefox, WebKit) **[Dời v1.1+]** (v1.0 gọn kiểm tay, xem §0)
Bản build test có `window.__TTLT_TEST__` (chỉ khi `?debug=1` + build test) để nạp tài nguyên, nhảy đợt,
đọc trạng thái.
- Luồng chính: menu → màn 1 → hướng dẫn đủ bước → xây/nâng/bán → thắng → mở màn 2.
- Hướng dẫn bỏ qua, chạy lại; Esc huỷ chọn xây (lỗi tồn đọng #4) không mở Tạm dừng.
- Lưu/tải lại, save hỏng, chuyển save v1 → v2; tự tạm dừng khi ẩn tab.
- Thoại/tranh tĩnh: hiện, bỏ qua, không chặn input sau khi đóng; đổi ngôn ngữ vi ↔ en.
- Vô tận + Lệnh làng: nộp run lên Worker staging, thấy trên BXH; mất mạng → xếp hàng gửi lại.
- **Ảnh chụp so sánh** menu, HUD, thanh xây dựng, hướng dẫn ở 1280×720, 1024×768, 800×600, 844×390
  (cảm ứng) — bắt lỗi chồng lấn như lỗi tồn đọng #2, #3. Ngưỡng lệch 0,5% điểm ảnh.

## 5. Ma trận trình duyệt / thiết bị
| Ưu tiên | Nền tảng | Thiết bị tham chiếu **[GĐ]** |
|---|---|---|
| P0 | Chrome mới nhất — Windows 10/11 | laptop Core i5 đời 8+, iGPU |
| P0 | Chrome + Safari mới nhất — macOS | MacBook Air M1 |
| P0 | iOS Safari (iOS 17+) | iPhone 12 hoặc tương đương |
| P0 | Chrome Android (Android 11+) | máy tầm thấp 3–4 GB RAM (vd Galaxy A-series) |
| P0 | Trong iframe cổng (công cụ kiểm tra của CrazyGames/Poki) | Chrome desktop + 1 điện thoại |
| P1 | Edge, Firefox — Windows | — |
| P1 | iPad Safari, máy tính bảng Android | — |
| P2 | Samsung Internet, trình duyệt trong app (TikTok/Facebook/Zalo) | khi mở link từ mạng xã hội |
Không có thiết bị → dùng điện thoại/máy của chủ nhân và người playtest; cân nhắc dịch vụ thuê thiết bị
từ xa cho 1–2 tuần trước phát hành nếu thiếu máy Android tầm thấp.

## 6. Hiệu năng
| Ngân sách | Mục tiêu |
|---|---|
| FPS chiến dịch (50 quái + 15 tháp) | ≥ 55 TB trên P0 desktop; ≥ 45 trên Android tầm thấp |
| FPS Vô tận (200 quái + hiệu ứng) | ≥ 45 desktop; ≥ 30 Android tầm thấp (nếu không đạt → PixiJS, xem `engineering/tech.md` §1) |
| 1 tick `sim` với 200 quái | ≤ 2 ms trên Node (máy CI) |
| Bộ nhớ | heap ≤ 150 MB; chơi Vô tận 60 phút heap không tăng dần (kiểm rò rỉ) |
| Tải | menu ≤ 3 s p75 ở "Fast 4G"; tải ban đầu ≤ 3 MB |
| Pin/nhiệt (mobile) | 20 phút chơi không bị trình duyệt hạ khung hình rõ rệt |
Công cụ: `?bench=endless200` (cảnh benchmark cố định 60 s, in FPS TB/p5), Chrome DevTools Performance,
Lighthouse (điểm Performance ≥ 80 cho bản domain).

## 7. Playtest với người thật
v1.0 gọn: chỉ 1 vòng rút gọn (§0). Bảng 3 vòng dưới đây **[Dời v1.1+]** (áp dụng khi làm vùng 2 trở đi).
| Vòng | Khi | Số người | Hình thức | Mục tiêu |
|---|---|---|---|---|
| 1 | cuối M2 (vertical slice vùng 1–2) | 5 | có điều phối: chia sẻ màn hình qua gọi video, "nghĩ to" khi chơi, 45 phút/người | Hiểu luỹ tre, Lúa/dân quân/Đá có rối không |
| 2 | M5 (bản đủ nội dung) | 12–15 (≥ 5 người không chơi game thường xuyên, ≥ 3 người nước ngoài cho bản en) | tự chơi qua link itch.io riêng tư + bảng hỏi + telemetry | Độ khó, nhịp truyện, lỗi thiết bị |
| 3 | soft launch | người chơi thật | telemetry + bình luận | Xác nhận chỉ số `business/prd.md` §6 |
Nguồn người chơi **[GĐ]**: bạn bè/đồng nghiệp của chủ nhân, nhóm Facebook game indie Việt, người theo
dõi kênh TikTok devlog. Có thể tặng tên trong phần "Cảm ơn" của game.

Thu feedback:
- Bảng hỏi ngắn (Google Forms, ≤ 10 câu): vui 1–5; hiểu luỹ tre đổi đường không cần ai giải thích (có/không);
  lúc nào thấy khó/chán nhất; tài nguyên nào khó hiểu; có muốn chơi tiếp (có/không, vì sao); thiết bị.
- Telemetry cùng phiên: màn bỏ ngang, số lần chơi lại mỗi màn, thời gian đọc thoại/bỏ qua thoại.
- Tổng hợp trong `data/products/thu-thanh-lang-tre/playtest-<vòng>.md`: 5 vấn đề lớn nhất, việc cần làm, trạng thái.

## 8. Phân loại lỗi
| Mức | Định nghĩa | Xử lý |
|---|---|---|
| P0 | Không vào được game, mất save, crash, kẹt tiến trình, gian lận BXH dễ dàng | chặn phát hành; hotfix ≤ 48 h sau phát hành |
| P1 | Sai luật chơi, màn không thắng được, UI che nút chính trên thiết bị P0 | chặn phát hành |
| P2 | Lỗi hiển thị nhỏ, cân bằng lệch nhẹ, chữ tràn | sửa trước launch nếu kịp |
| P3 | Góp ý thẩm mỹ | backlog |

## 9. Tiêu chí chất lượng để được phát hành **[Dời v1.1+]** (v1.0 gọn dùng tiêu chí ở §0)
**Soft launch (beta công khai):**
- [ ] 0 lỗi P0/P1 mở; 4 lỗi tồn đọng MVP đã đóng.
- [ ] Toàn bộ unit/E2E xanh trên CI; tất định chéo engine khớp hash.
- [ ] 16 màn Thường: bot "Khá" thắng trong khung §3; mỗi màn có ≥ 1 người thật thắng.
- [ ] Hiệu năng §6 đạt trên mọi thiết bị P0.
- [ ] Playtest vòng 2: điểm vui TB ≥ 3,8/5; ≥ 80% hiểu luỹ tre không cần giải thích; ≥ 70% qua vùng 1.
- [ ] Văn bản vi/en đã duyệt; tranh/nhạc có giấy tờ quyền; chính sách quyền riêng tư đã đăng (`business/go-live.md`).

**Launch chính thức (lên cổng):**
- [ ] Soft launch ≥ 2 tuần: phiên không lỗi ≥ 99,5%; D1 ≥ 15% (mức sàn, mục tiêu 20%).
- [ ] Không có màn nào thắng lần đầu < 40% hoặc > 90% ở Thường.
- [ ] Đã qua bộ kiểm tra/QA của cổng (SDK, quảng cáo, tải trong iframe) **[cần kiểm chứng yêu cầu cổng]**.
- [ ] BXH: đã thử gửi replay gian lận (sửa lệnh, sửa điểm, replay cũ) → bị từ chối.
