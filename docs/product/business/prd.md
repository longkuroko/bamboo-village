# PRD: Thủ Thành Làng Tre v1.0 (bản chính thức)

Ngày: 2026-12-10 · Lập bởi: orion · Trạng thái: **bản nháp, chờ chủ nhân duyệt**
Liên quan: `engineering/tech.md`, `engineering/testing.md`, `business/go-live.md`, `business/story.md`, `business/roadmap.md` (đường dẫn tính từ gốc thư mục sản phẩm).
Bản MVP: `data/it/thu-thanh-lang-tre/` (requirements.md, status.md); code `~/Projects/thu-thanh-lang-tre`.

> **Cập nhật 10/12/2026: kế hoạch rút gọn 4 tuần, xem `business/roadmap.md`.** v1.0 = "Bản Đồng bằng" (4 màn, Gọi trâu,
> 3 độ khó, chỉ tiếng Việt, không kiếm tiền), launch **7/1/2027**. Phạm vi mới ở §5.0; các bảng §5 còn lại là kế
> hoạch đầy đủ, phần không nằm trong §5.0 coi là **[Dời v1.1+]**.

> Ký hiệu **[GĐ]** = giả định do orion đặt ra vì thiếu thông tin, cần chủ nhân xác nhận hoặc sửa.

## 1. Tầm nhìn
Tower defense trên trình duyệt **mang hồn làng quê Việt**: mở link là chơi, 5–8 phút một màn, mỗi
đêm trăng là một câu đố "uốn đường quái bằng luỹ tre". Mục tiêu v1.0: một game **hoàn chỉnh, có
cốt truyện trọn vẹn, đủ sâu để chơi lại** (Vô tận, Thử thách mỗi ngày), đủ chất lượng để lên cổng
web game quốc tế và giới thiệu với người chơi Việt.
**v1.0 gọn (10/12/2026):** mục tiêu thu hẹp thành một bản vùng 1 trọn vẹn cho người chơi Việt, phát hành miễn phí
trên itch.io + domain riêng; mục tiêu "hoàn chỉnh, lên cổng quốc tế" chuyển thành đích của v1.1–v2.0.

## 2. Vấn đề / cơ hội
- Tower defense trên web rất nhiều nhưng hầu hết là fantasy phương Tây hoặc quân sự; gần như không
  có game nào lấy làng quê Việt + tranh Đông Hồ làm bản sắc.
- MVP chứng minh được cơ chế lõi (luỹ tre đổi đường, 60 FPS, ~300 KB) và chủ nhân đã duyệt. Thiếu:
  nội dung (3 màn ≈ 20 phút chơi), lý do quay lại, kênh phát hành, kiếm tiền.

## 3. Người chơi mục tiêu
| Nhóm | Mô tả | Ý nghĩa cho thiết kế |
|---|---|---|
| Chính: người chơi casual trên cổng web game (13–35 tuổi, toàn cầu) **[GĐ]** | Chơi giờ nghỉ, desktop > mobile ngang, không muốn cài | Vào chơi < 10 giây, hướng dẫn trong trận, có tiếng Anh |
| Chính: người Việt 18–40 thích game Việt/văn hoá dân gian | Đến từ TikTok/Facebook, mobile nhiều | Cốt truyện, tranh Đông Hồ, chất hài dân gian; chơi tốt trên điện thoại |
| Phụ: fan tower defense "cứng" | Thích tối ưu, xếp hạng | Ác mộng, Vô tận, bảng xếp hạng, Thử thách mỗi ngày |

v1.0 gọn chỉ nhắm **nhóm người Việt** (chỉ tiếng Việt, kênh itch.io + domain, kéo người từ TikTok/Facebook).
Nhóm casual quốc tế dời tới khi có tiếng Anh + cổng (v1.1+); nhóm "cứng" chỉ có Ác mộng ở v1.0.

## 4. Trụ cột thiết kế (dùng để gạt bỏ tính năng)
1. **Luỹ tre là trung tâm** — mọi nội dung mới phải tương tác với việc uốn đường (quái né/phá/luồn
   luỹ, kỹ năng đẩy quái, bẫy đặt trên đường vòng). Tính năng không chạm tới trụ này → hạ ưu tiên.
2. **Làng quê Việt nguyên bản, tôn trọng** — hình ảnh Đông Hồ, đồ vật/nghề làng; không sao chép game
   nào; không biến thần thánh/tín ngưỡng thành phản diện.
3. **Mở là chơi, nhẹ** — tải ≤ 3 s, gói ≤ 8 MB, chạy mượt máy yếu, không bắt đăng nhập.
4. **Công bằng** — tiền chỉ mua vẻ ngoài/nội dung, **không bán sức mạnh**; quảng cáo chỉ là lựa chọn.

## 5. Phạm vi v1.0 & ưu tiên
Thang RICE 1–10 (Reach, Impact, Confidence, Effort), điểm = R×I×C/E. RICE để so sánh tương đối;
MoSCoW là quyết định cuối (có tính tới phụ thuộc và cam kết với chủ nhân).

### 5.0 Phạm vi v1.0 gọn "Bản Đồng bằng" (cập nhật 10/12/2026 — thay MoSCoW ở các bảng dưới)
RICE chấm lại theo bối cảnh 4 tuần trên code MVP: Effort tính theo ngày công thật với code hiện có (vd độ khó chỉ
là hệ số toàn cục vì `levels.ts` đã có `hpMul`/`startBamboo`; tiếng Anh đắt vì chữ đang viết cứng trong UI).
| # | Hạng mục | R | I | C | E | RICE | MoSCoW v1.0 |
|---|---|---|---|---|---|---|---|
| 1.1–1.4 | 4 lỗi giao diện tồn đọng | 10 | 5 | 9 | 1 | 450 | Must |
| 4.2 | Độ khó Dễ/Thường/Ác mộng (hệ số máu + tre đầu toàn cục) | 9 | 6 | 8 | 1 | 432 | Must (Ác mộng cắt được) |
| 1.5 | Kiểm Safari, thiết bị cảm ứng thật, âm thanh thật | 10 | 7 | 8 | 2 | 280 | Must |
| 3.1 | Kỹ năng **Gọi trâu** (dùng lại khung kỹ năng Gõ mõ) | 9 | 6 | 8 | 2 | 216 | **Must** — tính năng mới chính |
| 5.4 | Analytics nhẹ không cookie + đếm lỗi JS (không backend riêng) | 10 | 5 | 8 | 2 | 200 | Must |
| 2.1a | Vùng 1 đủ 4 màn: màn 3 mới "Cánh đồng khô" + màn Gò đình MVP thành màn 4 boss | 10 | 7 | 7 | 3 | 163 | Must |
| 5.1a | Cốt truyện rút gọn: thoại trước mỗi màn + 2 tranh tĩnh vẽ bằng code (mở đầu, kết vùng "còn tiếp") | 9 | 6 | 7 | 3 | 126 | Must |
| 2.4 | Quái **Rắn độc** (luồn qua luỹ) | 8 | 5 | 7 | 2 | 140 | Should — cắt đầu tiên |
| 4.3 | Vô tận offline | 6 | 7 | 6 | 4 | 63 | Won't (v1.1, ưu tiên 3) |
| 5.3 | Tiếng Anh (phải tách chuỗi trước) | 5 | 6 | 7 | 4 | 53 | Won't (v1.1, ưu tiên 2) |
| 3.3 + 2.6 | Lúa/Ruộng + Điếm canh/dân quân | 9 | 7 | 5 | 6 | 53 | Won't (v1.2 cùng vùng 2) |
| Còn lại | Vùng 2–4, boss 2.2–2.3, quái 2.5, bẫy 2.7–2.8, Mưa rào, Đá, Phúc Làng, BXH, Lệnh làng, SDK cổng, tranh thuê, 5.6–5.9, 4.6 | | | | | | Won't — xem `business/roadmap.md` "Sau ra mắt" |
Vì sao Gọi trâu thắng Lúa + dân quân: RICE gấp ~4 lần, chạm thẳng trụ cột "luỹ tre là trung tâm" (đẩy lùi trên
đường vòng do luỹ tạo ra), không thêm tài nguyên mới cho người chơi mới. Trong `business/story.md` Bé Sen và trâu Mộng
được đưa lên vùng 1 (màn 3).

**[Dời v1.1+]** Các bảng 5 nhóm dưới đây giữ nguyên làm kế hoạch đầy đủ cho v1.1–v2.0.

### Nhóm 1 — Sửa lỗi tồn đọng MVP
| # | Tính năng | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|
| 1.1 | Quái ban đêm dễ nhìn (viền sáng/rim light, to hơn ~15%) | 10 | 6 | 9 | 1 | 540 | Must |
| 1.2 | Khung hướng dẫn ở khung hẹp (~800 px) không che HUD, vòng đánh dấu đúng vị trí | 10 | 5 | 9 | 1 | 450 | Must |
| 1.3 | Tên tháp trên thanh xây dựng tối đa 2 dòng (rút gọn tên/giảm cỡ chữ) | 10 | 3 | 9 | 1 | 270 | Must |
| 1.4 | Esc khi đang chọn xây chỉ huỷ chọn, không mở Tạm dừng | 10 | 4 | 10 | 1 | 400 | Must |
| 1.5 | Kiểm thử Safari, thiết bị cảm ứng thật, nghe âm thanh thực tế | 10 | 7 | 8 | 2 | 280 | Must |

### Nhóm 2 — Nội dung chiến dịch
| # | Tính năng | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|
| 2.1 | 4 vùng × 4 màn = **16 màn** (Đồng bằng giữ 3 màn MVP + 1 màn mới; Núi rừng, Sông nước, Đình làng cổ mới); màn 4 mỗi vùng là màn boss **[GĐ]**; cốt truyện từng màn ở `business/story.md` §4 | 8 | 9 | 7 | 8 | 63 | Must |
| 2.2 | Boss cuối **Thuồng luồng** (nhiều pha) | 6 | 8 | 7 | 4 | 84 | Must |
| 2.3 | Boss vùng Núi rừng (Cọp Ba Móng — vồ qua luỹ đơn + gầm choáng dân quân) và Sông nước (Cá Trê Tinh — da trơn + quẫy bùn tạm tắt tháp) | 6 | 6 | 7 | 4 | 63 | Should |
| 2.3b | **Hệ thống phân bổ Boss đều & không lặp (`BossScheduler`)**: mọi màn và mọi chế độ đều có 2–3 mốc Boss phân bổ đều qua các vòng (**Yếu → Vừa → Mạnh**, vòng cuối luôn là Trùm cuối của màn), rút không hoàn lại theo vùng (không lặp boss đã xuất hiện) từ bể 13 Boss 3 bậc (`Chuột Chúa`, `Rắn Nước`, `Thằn Lằn Già`, `Ong Thợ Chúa`, `Heo Rừng Nanh Bạc`, `Lửa Ma Trơi Lớn`, `Chúa Ong Vò Vẽ`, `Gấu Chúa Đá Tảng`, `Thuồng luồng con`, `Cọp Ba Móng`, `Cọp Rừng Chúa`, `Mãng Xà Rừng Sâu`, `Sơn Lâm Hắc Hùng`) | 9 | 8 | 8 | 4 | 144 | Must (từ Vùng 1–2 mở rộng) |
| 2.4 | Quái **Rắn độc** (luồn qua luỹ, độc dân quân) | 8 | 6 | 7 | 2 | 168 | Must |
| 2.5 | Quái mới khác: Gấu ngựa, Ong vò vẽ, Tôm binh, Cua tướng (xem `business/story.md`) — tối thiểu 1 quái mới/vùng | 8 | 6 | 7 | 4 | 84 | Should |
| 2.6 | **Dân quân cận chiến** (Điếm canh trên Đất xây, 3 dân quân chặn quái tại điểm tập kết trên Đường, thuê bằng Lúa) | 9 | 7 | 6 | 5 | 76 | Must |
| 2.7 | Bẫy **Lưới đánh cá** (trói quái đất/lội nước 2 s, 3 lần dùng) | 8 | 5 | 7 | 2 | 140 | Must |
| 2.8 | Bẫy **Ruộng ngập nước** (làm chậm 40% trên 1 ô, dập Bỏng) | 8 | 4 | 6 | 2 | 96 | Must |
| 2.9 | Cơ chế địa hình theo vùng (dốc núi làm chậm, luồng nước cho quái lội, lũ dâng đổi đường ở vùng 4) | 7 | 6 | 5 | 5 | 42 | Could |

### Nhóm 3 — Kỹ năng & tài nguyên
| # | Tính năng | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|
| 3.1 | Kỹ năng **Gọi trâu** (đàn trâu húc ngược đường, đẩy lùi quái đất) | 9 | 6 | 8 | 3 | 144 | Must |
| 3.2 | Kỹ năng **Mưa rào** (chậm quái đất, gây dame Ma trơi/Ong, dập Bỏng) | 9 | 5 | 8 | 2 | 180 | Must |
| 3.3 | Tài nguyên **Lúa**: công trình Ruộng (đặt trên Đất xây, sinh Lúa mỗi đợt) → thuê dân quân, sửa đình (+3 máu, 1 lần/đợt) | 9 | 7 | 6 | 4 | 95 | Must |
| 3.4 | Tài nguyên **Đá** + tháp **cấp 3** (Đá rơi từ quái lớn/boss, Lán khai đá ở Núi rừng) | 7 | 6 | 5 | 4 | 53 | Should |

Ghi chú: Tre + Lúa + Đá + Hương khói là 4 loại "tiền" — rủi ro rối với người chơi casual. Nếu
playtest vòng 1 cho thấy rối, **gộp Đá vào Tre** (cấp 3 trả bằng Tre) — vì vậy Đá chỉ là Should.

### Nhóm 4 — Chơi lâu dài
| # | Tính năng | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|
| 4.1 | **Cây Phúc Làng** (cây kỹ năng vĩnh viễn, tiêu Hương khói; 3 nhánh × 5 nút, đổi điểm miễn phí) | 8 | 8 | 7 | 4 | 112 | Must |
| 4.2 | Độ khó **Dễ / Thường / Ác mộng** (Ác mộng mở sau khi qua vùng ở Thường) | 9 | 6 | 8 | 2 | 216 | Must |
| 4.3 | Chế độ **Vô tận** (đợt sinh theo ngân sách tăng dần, boss mỗi 10 đợt, kỷ lục cục bộ) | 6 | 8 | 8 | 3 | 128 | Must |
| 4.4 | **Bảng xếp hạng online** cho Vô tận (tuần + mọi thời đại) + chống gian lận cơ bản | 5 | 6 | 6 | 6 | 30 | Should |
| 4.5 | **Thử thách mỗi ngày "Lệnh làng"** (bản đồ + 2 luật biến thể theo ngày, BXH ngày) | 4 | 7 | 6 | 4 | 42 | Should |
| 4.6 | Đồng bộ tiến trình đám mây (mã chuyển máy 8 ký tự; trên cổng dùng save của cổng) | 3 | 4 | 6 | 3 | 24 | Could |

Nhận định: 4.4 và 4.5 có RICE thấp nhất trong các mục chủ nhân đã chọn (phụ thuộc backend, ít người
dùng tới). Giữ trong v1.0 nhưng **không chặn go live**: nếu trễ, phát hành v1.0 với Vô tận/Lệnh làng
chạy offline (kỷ lục cục bộ) và bật BXH ở v1.1 qua backend, không cần đổi client nhiều.

### Hạng mục nền (không thuộc 4 nhóm nhưng cần cho go live)
| # | Hạng mục | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|
| 5.1 | Cốt truyện: thoại ngắn trước/sau màn, thoại boss, bỏ qua được | 9 | 6 | 7 | 3 | 126 | Must |
| 5.2 | 8–10 **tranh tĩnh Đông Hồ** (mở đầu, mỗi vùng, kết) | 9 | 5 | 6 | 4 | 68 | Should |
| 5.3 | Đa ngôn ngữ (khung i18n + **tiếng Anh**) | 7 | 7 | 7 | 3 | 114 | Must nếu lên cổng quốc tế **[GĐ]** |
| 5.4 | Analytics sự kiện + báo lỗi | 10 | 5 | 9 | 2 | 225 | Must |
| 5.5 | Tích hợp SDK cổng (CrazyGames/Poki) + quảng cáo thưởng | 6 | 5 | 7 | 2 | 105 | Should |
| 5.6 | Sổ tay làng (lore tháp/quái, mở dần) | 5 | 3 | 8 | 2 | 60 | Could |
| 5.7 | Thành tựu | 6 | 3 | 7 | 2 | 63 | Could |
| 5.8 | Tuỳ chọn hỗ trợ: tốc x3, chữ to, bảng màu cho người mù màu | 4 | 4 | 7 | 2 | 56 | Could |
| 5.9 | PWA cài đặt/offline (chỉ bản domain riêng) | 3 | 3 | 7 | 1 | 63 | Could |

### Tiến độ học (giới thiệu cơ chế theo vùng) [GĐ]
v1.0 gọn: màn 1–2 như MVP (Tre, 4 tháp, cọc nhọn, hố chông, luỹ, Gõ mõ); **màn 3 "Cánh đồng khô" mở Gọi trâu**
(+ Rắn độc nếu kịp); màn 4 Gò đình boss Thuồng luồng con. Ruộng/Lúa/sửa đình dời sang vùng 2 (v1.2). Bảng dưới là
kế hoạch đầy đủ **[Dời v1.1+]**.
| Vùng | Giới thiệu | Kỹ năng mở |
|---|---|---|
| 1 Đồng bằng (màn 1–4) | Tre, 4 tháp, cọc nhọn, hố chông, luỹ; màn 3 (mới): Ruộng + Lúa + sửa đình; màn 4 = "Gò đình" của MVP (boss Thuồng luồng con) | Gõ mõ |
| 2 Núi rừng (5–8) | Điếm canh/dân quân, Đá + cấp 3, Gấu ngựa, Ong vò vẽ | Gọi trâu |
| 3 Sông nước (9–12) | Lưới đánh cá, Rắn độc, Tôm binh (lội nước) | Mưa rào |
| 4 Đình làng cổ (13–16) | Ruộng ngập nước, Cua tướng, boss cuối Thuồng luồng | — |

## 6. Chỉ số thành công (đo từ soft launch; mục tiêu là **[GĐ]**, chỉnh sau 2 tuần số liệu đầu)
| Chỉ số | Mục tiêu | Nguồn đo |
|---|---|---|
| Retention D1 / D7 / D30 | ≥ 20% / ≥ 7% / ≥ 2% | Dashboard cổng + analytics riêng (domain) |
| Thời gian chơi TB/người chơi/ngày | ≥ 15 phút | như trên |
| Hoàn thành hướng dẫn | ≥ 85% người bắt đầu màn 1 | sự kiện `tutorial_step` |
| Qua màn 1 / qua vùng 1 / phá đảo | ≥ 85% / ≥ 40% / ≥ 8% người chơi mới | `level_end` |
| Tỉ lệ thắng lần đầu mỗi màn (Thường) | 50–80% (ngoài khoảng → cân bằng lại) | `level_end` |
| Bỏ ngang giữa trận | ≤ 25% số trận | `level_quit` |
| Phiên không lỗi (crash-free) | ≥ 99,5% | báo lỗi |
| Tải tới menu, p75 | ≤ 3 s (4G) | Web Vitals |
| Tỉ lệ xem quảng cáo thưởng (nếu có) | ≥ 15% phiên | SDK cổng |
| Đánh giá trên cổng | ≥ 4,0/5 hoặc ≥ 80% thích | trang game trên cổng |

**v1.0 gọn đo được gì:** không có ID người chơi lâu dài và không có cổng → **D1/D7/D30, quảng cáo, đánh giá cổng
chưa đo** (dời v1.1+). Đo: lượt mở game, hoàn thành hướng dẫn, qua màn 1 / qua vùng 1 (= phá đảo v1.0, mục tiêu
≥ 30% **[GĐ]**), thắng lần đầu mỗi màn, bỏ ngang, lỗi JS/phiên; cộng thống kê itch.io (lượt xem/chơi) và lượt
xem video TikTok.

## 7. Ngoài phạm vi v1.0
- Bán sức mạnh dưới mọi hình thức (vĩnh viễn — không chỉ v1.0).
- Mua trong game (skin/gói vùng): **sau v1.0**, ra cùng sự kiện Trung thu 2027 / Tết 2028.
- Nhiều người chơi, co-op, PvP; trình chỉnh sửa bản đồ; tài khoản/đăng nhập mạng xã hội.
- App native (App Store/Google Play), Zalo Mini App (cân nhắc sau, vướng pháp lý — xem `business/go-live.md`).
- Lồng tiếng (voice acting); hoạt hình cắt cảnh động.
- Quảng cáo trên bản domain riêng (v1.0 chỉ có quảng cáo qua SDK cổng).
- **Cập nhật 10/12/2026:** v1.0 gọn **không có bất kỳ hình thức kiếm tiền nào** (kể cả quảng cáo cổng), không có
  tiếng Anh, không lên cổng game. Danh sách dời đầy đủ: `business/roadmap.md` "Sau ra mắt (v1.1+)".

## 8. Rủi ro / câu hỏi mở
| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| **(v1.0 gọn)** Tuần QA/playtest trùng Giáng sinh, tuần ra mắt trùng Tết Dương lịch; duyệt/kiểm máy thật/playtest phụ thuộc người | Cao | Đóng tính năng 23/12, playtest tự chơi qua link, danh sách điểm cắt C1–C8 trong `business/roadmap.md` |
| **(v1.0 gọn)** Ít nội dung (4 màn ≈ 30–40 phút) → người chơi thấy "chưa xong" | TB | Ghi rõ "Bản Đồng bằng", kết vùng "còn tiếp", hứa v1.1 có lịch |
| Phạm vi lớn (16 màn, 8 quái mới, 3 hệ thống) với 1 người duyệt | Cao | Mốc vertical slice (vùng 2) trước khi làm hàng loạt; phương án cắt gọn trong `business/roadmap.md` |
| Cân bằng 16 màn × 3 độ khó tốn thời gian | Cao | Bot mô phỏng headless chạy hàng đêm (`engineering/testing.md`) |
| Kinh tế 4 loại tài nguyên gây rối | TB | Đá là Should, có phương án gộp |
| Art tranh tĩnh/thumbnail cổng không đạt nếu chỉ vẽ bằng code | TB | Đề xuất thuê hoạ sĩ (`engineering/tech.md` §5) |
| Pháp lý phát hành game tại VN khi có BXH/quảng cáo | TB | Tham vấn trước khi bật kiếm tiền (`business/go-live.md` §4) |
| Người chơi quốc tế không hiểu bối cảnh văn hoá | TB | Tiếng Anh + Sổ tay làng; cơ chế tự giải thích, không phụ thuộc chữ |

TODO: cần làm rõ — thời gian chủ nhân dành cho dự án mỗi tuần (**[GĐ]** 6–10 giờ: duyệt, chơi thử,
quyết định), đặc biệt lịch rảnh quanh 24/12–7/1 (`business/roadmap.md` Q4); ngân sách thuê ngoài và kênh cổng: dời tới
khi lập kế hoạch v1.1+.
