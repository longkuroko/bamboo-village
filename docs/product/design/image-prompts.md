# Bộ prompt tạo ảnh: Thủ Thành Làng Tre v1.0

Ngày: 2026-12-11 · Lập bởi: cassiopeia · Trạng thái: **bản nháp, dùng ngay cho bộ tham chiếu (a)**; các nhóm (b)–(f) chờ chốt hướng 16/12
Đọc kèm: `design/art-direction.md` (bảng màu, luật nét, danh sách cấm "mùi AI", checklist duyệt). Bảng màu cho hậu kỳ:
`design/palette/lang-tre.gpl`.

Ký hiệu: **[GĐ]** giả định · **[KC]** cần kiểm chứng (đặc biệt tham số công cụ và điều khoản, vì công cụ đổi phiên bản thường xuyên).
Prompt viết bằng tiếng Anh (công cụ hiểu tốt hơn); mỗi prompt có một dòng tiếng Việt giải thích.

---

## 0. Thử ngay (một prompt đầy đủ)
**Ảnh a1: cổng làng ban ngày** (ảnh tham chiếu phong cách, gắn với Màn 1). Dán nguyên khối dưới đây.

*Midjourney:*
```
Traditional Vietnamese Đông Hồ folk woodblock print of a northern Vietnamese village entrance at midday: a whitewashed brick village gate with a rounded arch and a small double-pitched clay-tile roof on top, a dense clump of tall bamboo beside the gate, flat rows of young green rice paddies, a straw scarecrow wearing a brown peasant tunic, a round haystack, a dirt path leading to the gate, two white egrets flying across the bare paper sky. Hand-carved woodblock outlines in warm charcoal black, bold, slightly uneven and broken in places. Large flat areas of natural mineral color, no gradients, no shading except a few parallel hatch lines. Printed on handmade dó paper coated with seashell powder: warm cream paper with subtle fibers, plenty of bare paper left as background. Strictly limited palette: cinnabar red, sophora yellow, indigo, leaf green, wood brown, charcoal black. Slight misregistration of color blocks against the black line, small specks where ink did not cover. Naive flat folk composition, side view, no perspective, everything standing on one ground line, stylized curling clouds. Warm, gently humorous mood, timeless rural northern Vietnam. --ar 3:2 --style raw --stylize 60 --chaos 10 --no text, letters, calligraphy, chinese characters, signature, watermark, frame, gradient, glow, neon, 3d render, photo, cinematic lighting, anime, pagoda, torii
```
*ChatGPT (GPT image) hoặc Gemini:* dùng cùng mô tả, bỏ phần `--...` ở cuối, thêm vào cuối:
`Landscape 3:2. Do not include any text, letters, numbers, calligraphy, Chinese characters, seals, signatures, watermarks or decorative borders. No gradients, glow, soft shadows, depth of field, 3D or photographic look, no anime or Pixar style. The village gate must be a Vietnamese village gate, not a Chinese paifang or Japanese torii.`

Dòng tiếng Việt: *Cổng làng quét vôi có mái ngói nhỏ, bụi tre, ruộng lúa non, bù nhìn rơm, đống rơm, cò bay; in khắc gỗ Đông Hồ trên giấy điệp.*
Kết quả tốt khi: trời là giấy trống, nét đen dày hơi run, ≤ 6 màu, không chữ, cổng đúng kiểu Việt. Chạy 2–3 lượt, giữ 2 ảnh ưng nhất.

---

## 1. Cách giữ nhất quán giữa các ảnh
1. **Tạo bộ tham chiếu trước, hàng loạt sau.** Không tạo thẻ quái hay tranh truyện trước khi chủ nhân chốt bộ (a) ngày 16/12.
2. **Một "khối phong cách" (SB-v1) và một "khối cấm" (NG-v1) dán vào mọi prompt** (§2). Không sửa từng chữ trong khối giữa các ảnh;
   muốn đổi thì tăng phiên bản (SB-v2) và tạo lại ảnh tham chiếu.
3. **Ảnh mẹ phong cách**: sau 16/12, chọn **một** ảnh trong bộ (a) làm ảnh mẹ. Mọi ảnh sau đều tham chiếu ảnh này:
   Midjourney `--sref <URL ảnh mẹ>`; ChatGPT/Gemini đính kèm ảnh mẹ và nói rõ "chỉ lấy phong cách" (§2.3, §2.4).
4. **Ảnh mẹ nhân vật**: cắt từng nhân vật trong ảnh a2 ra file riêng (Mộc, cụ Từ, bé Sen, trâu Mộng) để làm tham chiếu nhân vật
   (Midjourney `--oref`, ChatGPT/Gemini đính kèm).
5. **Giữ tham số theo lô**: cùng công cụ, cùng phiên bản mô hình, cùng `--stylize`, `--sw`, `--seed` cho cả một nhóm (vd 8 thẻ quái
   tạo trong một buổi). Tạo xong cả lô thì đặt cạnh nhau, loại ảnh lệch, chạy lại ảnh đó với cùng tham số.
6. **Một công cụ chính cho cả bộ** (AD3 trong `art-direction.md` §9). Trộn ảnh từ nhiều công cụ dễ lệch nét và màu. Công cụ khác
   chỉ dùng để sửa cục bộ (vd ChatGPT sửa một bàn tay).
7. **Hậu kỳ giống nhau cho mọi ảnh** (§7): cùng bảng màu, cùng lớp vân giấy, cùng độ dày viền. Đây là bước làm cả bộ "cùng một
   ván in" mạnh nhất, mạnh hơn mọi tham số.
8. **Ghi sổ ảnh** (§9) mỗi ảnh được chọn: công cụ, phiên bản, prompt, seed, URL tham chiếu.

---

## 2. Khối dùng chung

### 2.1 SB-v1: khối phong cách (dán cuối mọi prompt)
```
Traditional Vietnamese Đông Hồ folk woodblock print. Hand-carved woodblock outlines in warm charcoal black, bold, slightly uneven and broken in places. Large flat areas of natural mineral color, no gradients, no shading except a few parallel hatch lines. Printed on handmade dó paper coated with seashell powder: warm cream paper (#F2E3C6) with subtle fibers, plenty of bare paper left as background and negative space. Strictly limited palette: cinnabar red (#B33A2B), sophora yellow (#E3A72F), indigo (#2F4B6E), leaf green (#6E8B3D), wood brown (#8B5A2B), charcoal black (#2A1F17). Slight misregistration of color blocks against the black line, small specks where ink did not cover. Naive flat folk composition, frontal or side view, no perspective, figures standing on one ground line, stylized curling clouds and repeating wave lines. Simple faces with dot or curved-line eyes. Warm, gently humorous mood. Rural northern Vietnamese village, timeless folk setting.
```
*Khối này nói: in khắc gỗ Đông Hồ, nét đen hơi run, màu phẳng, giấy điệp lộ nhiều, 6 màu, bố cục phẳng ngây thơ, mặt đơn giản, giọng hài ấm.*
Mã hex: Midjourney gần như bỏ qua, ChatGPT/Gemini dùng được một phần. Giữ để không tốn công viết hai bản; màu thật sẽ ép về chuẩn ở hậu kỳ.

### 2.2 NG-v1: khối cấm
**Bản ngắn cho Midjourney** (`--no`, giữ ≤ 15 mục; danh sách dài làm Midjourney kém nghe lời):
```
--no text, letters, calligraphy, chinese characters, signature, watermark, frame, gradient, glow, neon, 3d render, photo, cinematic lighting, anime, chinese dragon, pagoda
```
(Thay `chinese dragon, pagoda` bằng `kimono, torii` khi ảnh có người mà không có đình/thuồng luồng.)

**Bản đầy đủ cho ChatGPT / Gemini** (dán thành câu, các công cụ này không có trường negative riêng **[KC]**):
```
Do not include: any text, letters, numbers, calligraphy, Chinese or Japanese characters, seals with writing, signatures, watermarks, logos or decorative borders. No gradients, glow, neon, bloom, lens flare, light rays, rim light, soft shadows, depth of field or blur. No 3D render, CGI, glossy or plastic surfaces, no photorealism, no watercolor or oil paint look. No anime, manga, chibi, Pixar or Disney-style faces, no big sparkling eyes. Not a Chinese New Year print (nianhua), not ukiyo-e. No pagodas, torii gates, Chinese paifang gates, kimono, hanfu, qipao, queue braids, flat wide-brimmed bamboo hats, Chinese dragons with antlers or whiskers. No altars, statues, graves, blood or corpses. No extra fingers, limbs, tails or horns. Keep large areas of bare cream paper.
```
*Không chữ/ký tự/dấu/khung; không gradient, phát sáng, bóng mềm, nhoè; không 3D, bóng nhựa, ảnh chụp; không anime/Pixar; không tranh Tết Trung Hoa, ukiyo-e; không kiến trúc/trang phục/rồng Trung–Nhật; không bàn thờ, mộ, máu; không thừa ngón/chân.*

### 2.3 Tham số theo công cụ
| Công cụ | Giai đoạn (a): tìm hướng | Giai đoạn (b)–(f): tạo hàng loạt | Ghi chú |
|---|---|---|---|
| **Midjourney** (V7 hoặc mới hơn **[KC]**) | `--ar <tỉ lệ> --style raw --stylize 60 --chaos 10` | `--ar <tỉ lệ> --style raw --stylize 60 --sref <URL ảnh mẹ> --sw 250 --seed <số đã ghi>`; nhân vật thêm `--oref <URL ảnh nhân vật> --ow 120` **[KC: tên/khoảng tham số theo phiên bản]** | **Tắt Personalization** (không để gu riêng của tài khoản kéo ảnh về "kiểu Midjourney"). `--stylize` thấp (40–100) = ít "làm đẹp" kiểu AI. `--sw` 150–300: bám ảnh mẹ. Dùng `Vary (Subtle)` + `Editor` để sửa cục bộ thay vì tạo lại cả ảnh |
| **ChatGPT / GPT image** **[KC]** | Prompt + NG-v1 bản câu. Cỡ: 1536×1024 (ngang 3:2), 1024×1024, 1024×1536 | Đính kèm ảnh mẹ, mở đầu bằng câu mẫu §2.4 | Sửa cục bộ: chọn vùng (công cụ chọn/che) rồi mô tả chỉ phần đó. Nền trong suốt: có ở API (`background: transparent`) **[KC]**, nhưng **không khuyến nghị** (§3, cột Nền) |
| **Gemini (ứng dụng Gemini / AI Studio, Imagen)** **[KC]** | Prompt + NG-v1 bản câu; chọn tỉ lệ 1:1, 4:3, 3:4, 16:9, 9:16 | Đính kèm nhiều ảnh: ảnh 1 = ảnh mẹ phong cách, ảnh 2 = nhân vật; nói rõ ảnh nào dùng cho việc gì | Kiểm có **watermark nhìn thấy** trên ảnh (một số gói miễn phí có) **[KC]**: có thì không dùng ảnh đó, không tự xoá watermark. Có watermark ẩn SynthID, không ảnh hưởng hiển thị |

Tỉ lệ không có sẵn (630×500, 1200×630): tạo ở tỉ lệ gần nhất rồi cắt (§3 cột "Tạo ở").

### 2.4 Câu mở đầu khi đính kèm ảnh tham chiếu (ChatGPT / Gemini)
```
Use the first attached image only as a STYLE reference: match its line weight, flat colors, palette, paper texture and level of detail exactly. Do not copy its composition or subject. [If a second image is attached:] Use the second attached image as the CHARACTER reference: keep the same face, clothing, colors and proportions.
```
*Ảnh 1 chỉ để lấy phong cách (nét, màu, giấy, mức chi tiết), không chép bố cục; ảnh 2 để giữ nguyên nhân vật.*

### 2.5 Mẫu thẻ quái (CARD-v1) dùng cho mọi ảnh nhóm (c)
```
Single creature portrait for a game bestiary card: {CREATURE}. One creature only, centered, head and upper body filling about 70% of a square frame, side or three-quarter view, strong readable silhouette, minimal internal detail. Plain flat cream paper background with nothing else, no scenery, no ground, no frame. [SB-v1]
```
*Chân dung một con quái, giữa khung vuông, chiếm ~70%, dáng dễ đọc, ít chi tiết, nền giấy trơn. `{CREATURE}` thay bằng mô tả ở §5.*
Midjourney: `--ar 1:1 --style raw --stylize 50 --sref <URL ảnh mẹ> --sw 250 --seed <cố định cho cả 8 thẻ> --no text, letters, signature, watermark, frame, gradient, glow, 3d render, photo, anime, scenery, background`

---

## 3. Danh sách ảnh cần tạo
Hạn tính theo lịch `releases/v1.0-dong-bang.md` §5: chốt hướng 16/12; duyệt thoại 19–20/12; **đóng tính năng 23/12** (ảnh giao DEV
chậm nhất 22/12). Từ 24/12 chỉ được thay ảnh đã có bằng bản sửa (cùng tên, tăng `-vN`), không thêm ảnh mới.

| # | Tên file (bản giao) | Mục đích | Nơi dùng | Tạo ở | Xuất cuối | Nền | Trần dung lượng | Hạn |
|---|---|---|---|---|---|---|---|---|
| a1 | `ref-01-cong-lang-ngay.png` | Tham chiếu: cảnh ngày, kiến trúc | Duyệt hướng (không vào game) | 3:2 | ≥ 1536×1024 | Có | — | tạo 12–14/12, **chốt 16/12** |
| a2 | `ref-02-nhan-vat.png` | Tham chiếu nhân vật: Mộc, cụ Từ, bé Sen, trâu Mộng | Duyệt + ảnh mẹ nhân vật | 3:2 | ≥ 1536×1024 | Có (giấy trơn) | — | như trên |
| a3 | `ref-03-quai.png` | Tham chiếu quái: Chuột, Cọp, Thằn lằn, Ma trơi | Duyệt + kiểm khớp sprite | 3:2 | ≥ 1536×1024 | Có (giấy trơn) | — | như trên |
| a4 | `ref-04-dem-trang.png` | Tham chiếu luật đêm (trời chàm phẳng, trăng đĩa) | Duyệt | 3:2 | ≥ 1536×1024 | Có | — | như trên |
| a5 | `ref-05-the-chuot.png` | Thử quy trình thẻ quái (tạo → hậu kỳ → 256 px) | Duyệt | 1:1 | 256×256 + bản 1024 | Có (giấy trơn) | 30 KB | như trên |
| b1 | `story-01-mo-dau-v1.webp` | Tranh 1: lễ bầu Mộc + chuột kéo xuống | V1-STORY-03 | 3:2 | 1500×1000 | Có | 220 KB | tạo 17–18/12, **duyệt 19–20/12**, giao 21/12 |
| b2 | `story-02-ket-vung-1-v1.webp` | Tranh 2: Thuồng luồng con về sông, bác Thạch xuống làng | V1-STORY-05 | 3:2 | 1500×1000 | Có | 220 KB | như b1 |
| b3 | `story-03-sen-trau-mong-v1.webp` | Tranh 3 (Could H15) | V1-STORY-12 | 3:2 | 1500×1000 | Có | 220 KB | như b1, chỉ khi mở H15 |
| c1 | `enemy-rat-v1.webp` | Chân dung thẻ: Chuột đồng khổng lồ | V1-ENM-04 | 1:1 | 256×256 | Có (giấy trơn, CSS cắt tròn) | 30 KB | **giao ≤ 22/12** |
| c2 | `enemy-wisp-v1.webp` | Ma trơi | V1-ENM-04 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12 |
| c3 | `enemy-tiger-v1.webp` | Cọp rừng | V1-ENM-04 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12 |
| c4 | `enemy-lizard-v1.webp` | Thằn lằn đá | V1-ENM-04 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12 |
| c5 | `enemy-snake-v1.webp` | Rắn con | V1-ENM-04 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12 |
| c6 | `enemy-viper-v1.webp` **[GĐ id]** | Rắn độc | V1-ENM-04, V1-SNK-04 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12 |
| c7 | `enemy-boar-v1.webp` **[GĐ id]** | Lợn lòi (Should H8) | V1-ENM-04, 08 | 1:1 | 256×256 | Có | 30 KB | ≤ 22/12, chỉ khi H8 còn |
| c8 | `enemy-boss-v1.webp` | Thuồng luồng con | Giới thiệu boss (V1-ENM-07) | 1:1 | 512×512 | Có | 60 KB | ≤ 22/12 |
| c9–c12 | `tower-archer-v1.webp`, `tower-catapult-v1.webp`, `tower-drum-v1.webp`, `tower-forge-v1.webp` | Chân dung tháp (**tuỳ chọn, ưu tiên thấp**) | Tooltip/thanh xây dựng nếu DEV dùng | 1:1 | 256×256 | Có | 30 KB | chỉ làm nếu dư thời gian |
| d1 | `cover-itch-v1.png` | Ảnh bìa itch.io | Trang itch (tải lên tay, không vào `dist/`) | 5:4 | **630×500** (giữ bản 1260×1000) | Có | ≤ 300 KB | ≤ 22/12 (trang itch riêng tư tới 2/1) |
| d2 | `og-share-v1.jpg` | Ảnh chia sẻ Messenger/Zalo/Facebook | `og:image` (V1-REL-10) | 16:9 rồi cắt | **1200×630** | Có | 300 KB | ≤ 22/12 |
| e1 | `menu-bg-v1.webp` | Nền menu chính (H10) | V1-VIS-07 | 16:9 | 1920×1080 | Có | 250 KB | ≤ 22/12 |
| f1 | `map-dong-bang-v1.webp` | Tranh bản đồ vùng Đồng bằng (Could H14) | V1-VIS-08 | 16:9 | 1920×1080 | Có | 250 KB | chỉ khi mở H14 (quyết 20/12), ≤ 22/12 |

**Vì sao không dùng nền trong suốt:** công cụ AI cắt nền hay để viền răng cưa hoặc quầng trắng quanh nét mực. Chân dung để nền giấy
trơn, CSS cắt tròn và đặt trong khung (`art-direction.md` §5.1); nền giấy của ảnh trùng màu thẻ nên không lộ mép.
**Số chân dung quái:** 8 (6 loại trong code MVP: Chuột, Ma trơi, Cọp, Thằn lằn, Rắn con, boss + Rắn độc + Lợn lòi). "7 loại" trong
V1-ENM-01 đã gồm Rắn độc và boss.
**id `viper`, `boar`:** đặt theo kiểu `EnemyKind` trong `src/data/enemies.ts`; hercules đặt id thật khi thêm quái, đổi tên file theo.

---

## 4. Nhóm (a): bộ tham chiếu phong cách (trước 16/12)
Tạo 3–5 ảnh. Mục tiêu là **chốt hướng**, chưa cần hoàn hảo. Mỗi ảnh: 2–3 lượt × 4 biến thể, giữ 1–2 ảnh, hậu kỳ nhẹ (§7 bước 3 + 6),
gửi Kuroko kèm sổ ảnh. Nếu chưa chọn công cụ: chạy a1 trên cả ba công cụ để so.

**a1. Cổng làng ban ngày**: prompt đầy đủ ở §0.

**a2. Nhân vật** (`--ar 3:2`)
```
Character lineup on plain cream paper, four figures standing side by side on one ground line, full body, evenly spaced, no background: (1) a slim young Vietnamese man of 24, round kind face, slightly raised worried eyebrows, brown peasant tunic (áo cánh), cream trousers rolled to the knee, indigo cloth head wrap, barefoot, a bundle of split bamboo strips tucked in his belt; (2) a thin elderly village keeper of 75, slightly stooped, sparse white beard, black folded turban (khăn xếp), long dark indigo gauze robe (áo the), holding a small wooden slit drum (mõ) and a wooden striker, leaning on a bamboo cane; (3) a cheeky 10-year-old village girl, short hair tied with a strip of red cloth, short sophora-yellow tunic, brown trousers rolled up, barefoot, a palm-leaf conical hat (nón lá, steep cone) hanging on her back, holding a thin herding switch; (4) a plump slate-gray water buffalo with wide crescent-shaped horns, a red cloth tied around one horn, calm friendly eyes. [SB-v1]
```
Midjourney thêm: `--style raw --stylize 50 --no text, letters, signature, watermark, frame, gradient, glow, 3d render, photo, anime, kimono, hanfu, queue braid, scenery`
*Bốn nhân vật đứng thành hàng trên giấy trơn: Mộc (áo cánh nâu, khăn chàm, bó nan tre), cụ Từ (khăn xếp, áo the chàm, mõ, gậy tre), bé Sen (áo vàng hoè, vải đỏ buộc tóc, nón lá sau lưng, roi chăn trâu), trâu Mộng (xám, khăn đỏ ở sừng).*
Kiểm: tay (cầm mõ, cầm roi) và chân trần; nón lá hình nón dốc; cụ Từ không thành đạo sĩ Trung Hoa.

**a3. Quái** (`--ar 3:2`)
```
Creature study sheet on plain cream paper, four creatures in side view arranged in a 2x2 grid with lots of empty paper between them, no background: (1) a giant field rat as big as a cat, flat gray-brown fur, pink ears and long pink tail, cheeky grin; (2) a striped tiger in classic Vietnamese folk-print manner, orange body with bold black stripes, cream belly, bulging round eyes and a wide toothy grin, more funny than scary; (3) a stocky rock lizard with bumpy gray-green skin patterned like laterite stone with small ink circles, yellow eye; (4) a will-o'-the-wisp: a small teal-green teardrop flame with two black dot eyes, thick black outline, no glow around it. [SB-v1]
```
Midjourney thêm: `--style raw --stylize 50 --no text, letters, signature, watermark, frame, gradient, glow, neon, 3d render, photo, anime, blood`
*Bảng nghiên cứu 4 quái trên giấy trơn: chuột to như mèo, cọp kiểu tranh dân gian mắt lồi cười nhe răng, thằn lằn da như đá ong, ma trơi là ngọn lửa xanh có hai chấm mắt, không phát sáng.*
Kiểm: màu khớp sprite (`art-direction.md` §2.2); cọp đủ 4 chân 1 đuôi; ma trơi không có quầng sáng.

**a4. Làng đêm trăng** (`--ar 3:2`)
```
The same kind of northern Vietnamese village at full-moon night: the sky is two flat bands of indigo with a few stylized curling clouds, a large cream full moon as a flat disc outlined in black ink with no halo, tiny cream star crosses; bamboo clumps still drawn with flat green and indigo color and black outlines (not silhouettes); a thatched hut whose small oil lamp is a flat yellow shape with one flat cream ring around it; a few small teal will-o'-the-wisp flames with dot eyes drifting over the rice field; fireflies as tiny flat yellow dots. [SB-v1]
```
Midjourney thêm: `--style raw --stylize 60 --no text, letters, signature, watermark, frame, gradient, glow, bloom, light rays, neon, 3d render, photo, anime, pagoda`
*Làng đêm rằm: trời là hai dải chàm phẳng, trăng là đĩa kem viền mực không quầng, tre vẫn có màu (không thành bóng đen), đèn dầu là mảng vàng phẳng, ma trơi và đom đóm nhỏ.*
Kiểm: đây là ảnh khó nhất về "mùi AI" (AI rất thích vẽ đêm phát sáng). Nếu cả 3 lượt đều còn quầng sáng thì giữ ảnh ít quầng nhất, xoá quầng ở hậu kỳ.

**a5. Thẻ thử: Chuột** dùng CARD-v1 (§2.5) với `{CREATURE}` của c1 (§5). Tạo ở 1024, hậu kỳ đủ bước, thu về 256×256, xem ở 64 px và thang xám.
*Thử trọn quy trình thẻ quái trên một con, để biết trước 16/12 khâu nào tốn công.*

**Chủ nhân chốt ngày 16/12 (AD1):** (1) ảnh mẹ phong cách (thường là a1 hoặc a4); (2) a2 có dùng làm chuẩn nhân vật không; (3) công cụ chính.

---

## 5. Nhóm (c): chân dung thẻ quái
Dán `{CREATURE}` vào CARD-v1 (§2.5). Cả 8 thẻ tạo **cùng một buổi, cùng seed, cùng `--sref`**. Màu trong ngoặc là màu sprite trong
trận (`src/game/sprites.ts`), phải khớp.

| # | `{CREATURE}` | Tiếng Việt |
|---|---|---|
| c1 Chuột | `a giant field rat as big as a cat, flat gray-brown fur (#8A7560), pink ears and long pink tail (#D9938A), clutching a stolen rice ear, cheeky buck-toothed grin` | Chuột đồng to như mèo, ôm bông lúa ăn trộm, nhe răng thỏ |
| c2 Ma trơi | `a will-o'-the-wisp: a small teardrop-shaped flame, teal-green core (#7FF0E0) with a darker teal rim (#3FB7B0), two black dot eyes and a lost, puzzled expression, thick black woodblock outline, a few tiny flat yellow firefly dots around it, absolutely no glow or light bloom` | Ngọn lửa xanh lạc đường, mặt ngơ ngác, vài chấm đom đóm, tuyệt đối không phát sáng |
| c3 Cọp | `a forest tiger in Vietnamese folk-print manner, orange (#E08A2E) with bold black stripes, cream belly, bulging round eyes, wide grin showing teeth, one front paw raised to claw, comical rather than scary` | Cọp kiểu tranh dân gian, mắt lồi, nhe răng, giơ vuốt cào, buồn cười hơn đáng sợ |
| c4 Thằn lằn đá | `a heavy rock lizard crawling low to the ground, bumpy gray-green skin (#7E8A6A) patterned like laterite stone with small ink circles, yellow eye (#E3C24A), sleepy unimpressed expression, back looking like a sun-warmed stone` | Thằn lằn nặng nề bò sát đất, da như đá ong, mắt vàng, mặt lì lợm |
| c5 Rắn con | `a small young paddy snake, plain leaf-green body (#6E9A44) with a pale yellow belly, short and slim, coiled in a playful S-curve, tiny red forked tongue, round head` | Rắn ruộng nhỏ xanh lá trơn, uốn chữ S, đầu tròn |
| c6 Rắn độc | `a long venomous banded snake, body ringed with alternating sophora-yellow (#E3A72F) and charcoal-black bands, flat triangular head, yellow eyes, slithering through a gap between two bamboo stems, sly expression` | Rắn độc dài, khoang vàng xen đen, đầu tam giác, đang luồn qua khe hai thân tre |
| c7 Lợn lòi | `a wild boar charging forward, low long body, dark brown-black bristly coat (#3E2E22) as flat color with short ink strokes, a stiff mane of bristles along the spine, long snout, curved cream-white tusks, small red eyes, little puffs of dust behind its hooves drawn as ink curls` | Lợn lòi đang lao, thân thấp, bờm dựng dọc lưng, nanh cong trắng, bụi cuộn sau chân |
| c8 Thuồng luồng con | `a young thuồng luồng, a Vietnamese folk river serpent (NOT a Chinese dragon): long scaly serpent body in teal-blue (#356A7A, #3F7A8A) with a cream-yellow belly (#D9B55A), a cinnabar-red fin crest along its back, rounded head with small fin-like ears, no antlers, no whiskers, no legs, coiled among stylized repeating ink waves, sulky offended expression rather than evil` | Thuồng luồng non: mình rắn xanh lam, bụng vàng kem, vây lưng đỏ son, không sừng, không râu, không chân, cuộn trong sóng cách điệu, mặt hờn dỗi chứ không ác |

Boss (c8) tạo ở 1:1 nhưng cho phép thân tràn ra ngoài khung (cắt vào khung là đúng chất "to lớn"). Midjourney thêm `chinese dragon,
antlers, whiskers, claws` vào `--no`.

**Chân dung tháp (tuỳ chọn, c9–c12)**: cũng CARD-v1, thay "creature" bằng "structure":
| Tháp | Mô tả | Tiếng Việt |
|---|---|---|
| Chòi cung nỏ | `a bamboo watchtower on four bamboo poles with a thatched roof, a large bamboo crossbow mounted at the top, a quiver of bamboo arrows` | Chòi tre bốn cột, mái tranh, nỏ tre lớn |
| Máy bắn đá | `a wood-and-bamboo throwing machine: a long bent bamboo arm on a wooden frame with a woven basket holding a round stone` | Cần tre uốn cong trên khung gỗ, giỏ đan đựng đá |
| Chòi trống đồng | `a small thatched pavilion sheltering a bronze drum seen at a slight angle, its top face showing only a simple central star and plain concentric rings, two wooden drumsticks, treated respectfully` | Chòi nhỏ che trống đồng, mặt trống chỉ có sao giữa và vòng tròn đơn giản |
| Lò rèn lửa | `a village blacksmith's clay forge with bamboo bellows, flat orange and yellow folk-style flame shapes (#F08A24, #FFD36B), an anvil and tongs` | Lò rèn đất, ống bễ tre, lửa là mảng phẳng cam vàng |
Rủi ro trống đồng: AI hay vẽ hoa văn giả cổ rối và chữ giả trên mặt trống, mà trống đồng là biểu tượng di sản. Nếu không ra mặt trống
sạch sau 2 lượt thì **bỏ ảnh này**, giữ hình vẽ code.

---

## 6. Nhóm (b), (d), (e), (f): tranh lớn
Mọi prompt dưới đây = **mô tả cảnh + SB-v1**. Midjourney thêm cụm tham số giai đoạn hàng loạt (§2.3) với `--ar` ghi bên cạnh.
ChatGPT/Gemini: câu mở đầu §2.4 + mô tả + SB-v1 + NG-v1 bản câu.

**b1. Tranh 1 "Mở đầu"** (`--ar 3:2`, `--oref` = Mộc)
```
A single folk-print scene at the first full moon of the dry season. On the left two-thirds: in the stone courtyard of a Vietnamese communal house (đình: single-storey, low and wide, a massive dark clay-tile roof with upturned curled leaf-shaped corners, wooden columns, open front, raised on a stone platform; not a pagoda), villagers in brown and indigo clothes stand in a row and hand a bamboo staff to a young man in a brown peasant tunic and indigo head wrap, who looks proud but nervous; an elderly keeper in a black folded turban and indigo robe beats a small wooden slit drum. Across the top, a flat indigo night band with a large cream full-moon disc. On the right third, beyond cracked dry fields, a line of giant field rats as big as cats sneaks toward the village on tiptoe, drawn comically. No altar, no statues, no incense. [SB-v1]
```
*Sân đình (đúng kiểu đình Việt), dân làng trao gậy tre cho Mộc làm trưởng làng, cụ Từ gõ mõ; dải trời chàm có trăng rằm; góc phải đàn chuột to như mèo rón rén kéo về. Không bàn thờ, tượng, hương khói.*
Lời đề lục bát do code đặt **dưới** tranh, không vẽ vào tranh.

**b2. Tranh 2 "Kết vùng 1"** (`--ar 3:2`)
```
A folk-print scene at dawn by a river. A young teal-blue river serpent (Vietnamese thuồng luồng, not a Chinese dragon, no antlers, no whiskers, no legs) slides back into the river through stylized repeating wave lines, glancing back sulkily. On the left bank, villagers with bamboo poles, the young village head in a brown tunic and the old keeper holding a wooden slit drum watch with relief. From a mountain path on the right, a stocky stonemason in worn brown work clothes carrying a stone hammer arrives and points back toward stylized folk mountains where a stream has run dry and rocks are broken. Bare cream paper sky with a pale cinnabar sun disc and a narrow light-yellow band at the horizon. [SB-v1]
```
*Bình minh bên sông: Thuồng luồng con trườn về sông, ngoái lại hờn dỗi; dân làng, Mộc, cụ Từ thở phào; bác Thạch từ đường núi xuống, chỉ về phía núi có suối cạn, đá vỡ.*
Kiểm: bác Thạch **không** mặc trang phục dân tộc cụ thể (`story.md` §8).

**b3. Tranh 3 "Bé Sen và trâu Mộng"** (Could; `--ar 3:2`, `--oref` = bé Sen hoặc trâu Mộng, chọn một)
```
A folk-print scene on a cracked dry field at dusk. A cheeky 10-year-old village girl in a short yellow tunic, red cloth in her hair, palm-leaf conical hat on her back, whistles with two fingers while leading a plump slate-gray water buffalo with a red cloth tied on one horn. Behind them a dry village well of gray stone and a leafless dead tree. The ground is yellow-ochre earth with black ink crack lines. A cream full-moon disc rises in a flat indigo band at the top. In the far background, small animals (giant rats, a wild boar, a few birds) run down from stylized mountains as if fleeing something. [SB-v1]
```
*Đồng khô nứt nẻ lúc chạng vạng: bé Sen huýt sáo dắt trâu Mộng (khăn đỏ ở sừng), giếng cạn, cây khô; trăng lên; xa xa muông thú chạy từ núi xuống như đang trốn gì đó.*

**d1. Bìa itch.io 630×500** (`--ar 5:4`, tạo rồi thu về 630×500)
```
Key art for a folk-style village defense game. In the foreground a dense curved bamboo hedge protects the village. Behind it the young village head in a brown tunic aims a large bamboo crossbow, the old keeper beats a wooden slit drum, and a girl rides a slate-gray water buffalo with a red cloth on its horn. Coming from the right across rice fields: a comical striped tiger, three giant field rats and a small teal will-o'-the-wisp flame. Keep the top 30% of the image as calm flat indigo night sky with only a large cream full-moon disc on the right, empty space for a title added later. [SB-v1]
```
*Ảnh bìa: luỹ tre uốn cong che làng, Mộc giương nỏ tre, cụ Từ gõ mõ, bé Sen cưỡi trâu; từ phải tràn tới cọp, chuột, ma trơi; chừa 30% phía trên làm trời chàm yên để đặt tên game.*
Hậu kỳ: đặt chữ **"Thủ Thành Làng Tre"** bằng Playfair Display 800 màu vàng hoè nhạt `#F3CB6B` (8,25:1 trên chàm đêm), viền mực 3 px;
có thể thêm ấn đỏ nhỏ "Làng Tre" bằng Be Vietnam Pro 800. Kiểm chữ đọc được khi thu ảnh còn 315×250 (cỡ itch hiện trong lưới).

**d2. Ảnh chia sẻ 1200×630** (Midjourney `--ar 40:21`; ChatGPT 1536×1024 rồi cắt; Gemini 16:9 rồi cắt)
Dùng prompt d1, thay câu cuối bằng: `Wide horizontal composition: keep the left 45% of the image as calm flat indigo night sky above a simple bamboo hedge, empty space for a title; put the characters and creatures in the right 55%.`
*Bản ngang của d1: nửa trái yên để đặt tên game, nhân vật và quái dồn sang phải.*
Lưu ý: Messenger/Zalo cắt ảnh xem trước theo khung riêng **[KC]**: đặt tên game và nhân vật chính trong vùng giữa 1000×530.

**e1. Nền menu chính** (`--ar 16:9`)
```
A quiet village at full-moon night, wide horizontal view. A flat indigo night sky in two bands with a few stylized curling clouds; a large cream full-moon disc outlined in ink on the upper right; a Vietnamese communal house roof (đình, massive tile roof with upturned curled corners) on a small mound in the distance at the bottom center; thatched huts with tiny flat yellow lamp shapes; tall bamboo clumps framing the left and right edges; rice fields in the foreground drawn as flat rows. The central vertical column of the image (middle 40% of the width) must stay calm and low in detail: mostly flat indigo sky above and simple fields below. [SB-v1]
```
*Làng đêm rằm toàn cảnh: trăng góc trên phải, mái đình trên gò ở giữa phía dưới, nhà tranh có đèn, tre đóng khung hai bên, ruộng phía trước; cột giữa (40% bề ngang) phải yên để đặt tên game và nút menu.*
Vùng an toàn: ảnh 1920×1080 bị cắt thành 1440×1080 ở màn 4:3 (800×600, 1024×768) và 1920×890 ở màn 844×390. Đặt trăng, mái đình,
bụi tre trong vùng giữa **1440×890**. Không có chữ trong ảnh: tên game, ấn, nút do code vẽ như menu hiện tại.

**f1. Tranh bản đồ vùng Đồng bằng** (Could H14; `--ar 16:9`)
```
A Vietnamese folk-print map of a lowland region seen from above in a naive flat way, like an old hand-printed village map. Bottom left: a village gate with a bamboo clump and green rice paddies. Middle left: a river with a small ferry landing, a boat and a kapok tree with red flowers. Middle right: a cracked dry yellow field with a dry well and a dead tree. Upper right: a raised mound with a communal house (đình) under a huge banyan tree beside a pond. Stylized folk mountains along the top edge, one winding river crossing the map. Leave a small patch of plain paper near each of the four places. No paths drawn between places, no labels, no text, no compass rose, no legend. [SB-v1]
```
*Bản đồ dân gian nhìn từ trên: góc dưới trái cổng làng + ruộng lúa (Màn 1), giữa trái bến sông + cây gạo (Màn 2), giữa phải đồng khô + giếng cạn (Màn 3), trên phải gò đình + cây đa + ao (Màn 4); núi dọc mép trên; chừa khoảng giấy trống cạnh mỗi nơi để code đặt điểm màn. Không đường nối, không chữ.*
Toạ độ điểm màn **[GĐ]** (% ngang, % dọc): M1 (18, 78) · M2 (40, 55) · M3 (62, 68) · M4 (80, 30). Ảnh thật sẽ lệch: sau khi chọn
ảnh, đo lại vị trí bốn nơi và gửi Kuroko để hercules ghi vào dữ liệu.

---

## 7. Hậu kỳ: bước làm bớt "mùi AI" (áp cho mọi ảnh)
Công cụ miễn phí: Photopea (trên web), GIMP hoặc Krita; dòng lệnh: ImageMagick (`magick`) và `cwebp` **[KC: máy chủ nhân đã cài
chưa; macOS cài bằng Homebrew]**. Làm theo thứ tự; bước 3 và 6 là quan trọng nhất.

1. **Soát và loại** theo checklist `art-direction.md` §7 nhóm A, B. Lỗi lớn (sai văn hoá, giải phẫu khó sửa) → tạo lại, đừng cứu.
2. **Cắt và căn** đúng tỉ lệ, đặt chủ thể trong vùng an toàn (§6, e1, d2).
3. **Làm phẳng và ép về bảng màu chuẩn**
   - Gom mảng: lọc trung vị (Median) 2–3 px để xoá lấm tấm và chuyển sắc nhỏ.
   - Ép màu: GIMP/Photopea `Image → Mode → Indexed`, chọn palette tuỳ chỉnh `design/palette/lang-tre.gpl`, **Dithering: None**.
     Chỉ bật các màu ảnh đó cần (vd thẻ Cọp: giấy, mực, cam cọp, kem, đỏ son), ít màu thì mảng sạch hơn.
   - Hoặc dòng lệnh (tạo ảnh bảng màu một lần rồi dùng lại):
     ```
     magick xc:'#F2E3C6' xc:'#E4CFA6' xc:'#FFF8EA' xc:'#2A1F17' xc:'#4A3A2C' xc:'#B33A2B' xc:'#8A2A1F' xc:'#E3A72F' xc:'#F3CB6B' xc:'#2F4B6E' xc:'#1E3350' xc:'#6E8B3D' xc:'#94AE5C' xc:'#4F6A2A' xc:'#8B5A2B' xc:'#5E3A1A' +append palette-core.png
     magick input.png -median 2 -dither None -remap palette-core.png output-flat.png
     ```
     Ảnh có chủ thể dùng màu mở rộng (cọp, nước, đá, ma trơi...) thì thêm đúng các mã đó vào lệnh tạo bảng màu.
   - Chuyển lại RGB, tô tay chỗ bị ép sai màu (vd mặt người thành nâu gỗ).
4. **Sửa viền**: chọn vùng màu mực, nới 1 px nếu viền mảnh hơn quy định (`art-direction.md` §3); xoá nét lông tơ AI thêm; dùng tẩy cứng
   nhỏ tạo vài chỗ đứt nét. Nét quanh mắt, tay đơn giản hoá.
5. **Lệch bản in** (tuỳ chọn, cho tranh lớn): tách lớp một màu (vd đỏ son), dịch 1–2 px. Không dùng cho thẻ quái (nhỏ, dễ nhoè).
6. **Vân giấy thật**: dùng ảnh chụp/quét **một tờ giấy dó hoặc giấy điệp thật** (ánh sáng đều, không bóng, ≥ 2000 px), hoặc vân giấy có
   giấy phép CC0 **[KC giấy phép]**. Đặt lớp trên cùng, chế độ **Multiply**, độ mờ 25–45% (vùng đêm chàm 15–25%). Cùng một file vân
   giấy cho cả bộ. **Không** dùng vân giấy do AI tạo. Thẻ quái 256 px: vân nhẹ 15–20% hoặc bỏ, để không bẩn ở cỡ nhỏ.
7. **Kiểm tay, mặt, chữ** ở 200%: xoá mọi chữ/ký tự/dấu giả (Clone/Healing); tay lỗi → vẽ lại đơn giản hoặc giấu vào tay áo; mặt
   → mắt chấm/cong, miệng nét ngắn. Đếm chân, đuôi, sừng.
8. **Thu nhỏ** về cỡ xuất (Lanczos). Thẻ quái: xem ở 64 px và thang xám, đặt cạnh các thẻ khác.
9. **Xuất**
   - Tranh, menu, bản đồ: `cwebp -q 80 -m 6 -sharp_yuv in.png -o out.webp`
   - Thẻ quái/tháp: `magick in.png -resize 256x256 -quality 82 out.webp` (boss: `512x512`)
   - OG: `magick in.png -resize 1200x630^ -gravity center -extent 1200x630 -quality 85 -strip og-share-v1.jpg`
   - Bìa itch: `magick in.png -resize 630x500^ -gravity center -extent 630x500 cover-itch-v1.png`
   - Kiểm dung lượng với trần ở §3 (`ls -l`). Vượt trần: giảm `-q` 5 bậc, hoặc giảm vân giấy (vân giấy tốn dung lượng nhất).
   - Bản gốc (có metadata của công cụ) giữ ở thư mục gốc (§8); bản giao có thể bỏ metadata cho nhẹ **[KC: điều khoản công cụ có yêu
     cầu giữ nhãn nguồn gốc C2PA hay không]**.

---

## 8. Đặt tên file và nơi để file
**Quy cách tên:** `<nhóm>-<id>-v<N>.<đuôi>`; chữ thường, không dấu, nối bằng gạch ngang. Nhóm: `ref`, `story`, `enemy`, `tower`, `menu`,
`map`, `cover`, `og`. `id` lấy theo id trong code (`rat`, `wisp`, `tiger`, `lizard`, `snake`, `boss`, `archer`, `catapult`, `drum`,
`forge`) hoặc id trong file truyện. **Không** đặt tên nhân vật/làng vào tên file (tên còn chờ Q3). Sửa ảnh → tăng `vN`, không ghi đè.

**Nơi để:**
| Loại | Thư mục | Vào `dist/`? |
|---|---|---|
| Bản gốc từ công cụ (PNG lớn, có metadata) + file hậu kỳ (XCF/PSD) + sổ ảnh | Máy chủ nhân, ngoài repo, vd `~/Pictures/thu-thanh-lang-tre-art/goc/`, `.../hau-ky/` | Không |
| Bộ tham chiếu (a) | Gửi Kuroko trong chat (hoặc `~/Pictures/thu-thanh-lang-tre-art/ref/`) | Không |
| Tranh truyện | `~/Projects/thu-thanh-lang-tre/public/art/story/` | Có |
| Thẻ quái, tháp | `~/Projects/thu-thanh-lang-tre/public/art/enemies/`, `.../public/art/towers/` | Có |
| Nền menu, bản đồ | `~/Projects/thu-thanh-lang-tre/public/art/menu/`, `.../public/art/map/` | Có |
| Ảnh OG | `~/Projects/thu-thanh-lang-tre/public/og/og-share-v1.jpg` | Có (không tải trong game) |
| Bìa itch | `~/Pictures/thu-thanh-lang-tre-art/cover/` → tải lên itch bằng tay | Không |

Luồng giao: chủ nhân gửi bản giao (đã hậu kỳ) cho Kuroko → Kuroko giao hercules đặt vào `public/art/...`, cập nhật manifest và commit
(`feat(V1-...): ảnh ...`). Chủ nhân không cần tự sửa repo. Chỉ đặt file vào `public/` khi chủ nhân đã đồng ý AD2 (`art-direction.md` §9).

---

## 9. Bản quyền, điều khoản và sổ ảnh

### 9.1 Điều khoản thương mại: **[KC] toàn bộ, chủ nhân tự đọc bản hiện hành trước khi phát hành**
cassiopeia không kiểm được điều khoản hiện hành. Các điểm cần tự xem:
| Công cụ | Cần kiểm |
|---|---|
| Midjourney | Gói nào được dùng thương mại; quy định riêng cho doanh nghiệp theo doanh thu; ảnh ở chế độ thường **công khai** trong thư viện (người khác xem được prompt/ảnh) → cân nhắc chế độ riêng tư nếu gói hỗ trợ |
| ChatGPT / OpenAI | Quyền với ảnh đầu ra, chính sách nội dung, khác biệt giữa ChatGPT và API |
| Gemini / Imagen | Điều khoản ứng dụng Gemini so với AI Studio/Vertex; watermark nhìn thấy trên gói miễn phí; quyền dùng thương mại |
| Chung | (1) Ảnh do AI tạo có thể **không được bảo hộ bản quyền** ở nhiều nơi: người khác có thể dùng lại; đừng đặt nhận diện thương hiệu chỉ vào ảnh AI (tên game là chữ đặt bằng font). (2) itch.io có thể yêu cầu khai báo nội dung tạo bằng AI. (3) Repo đang dùng **giấy phép MIT** (`LICENSE`): nếu repo công khai, cần ghi rõ ảnh trong `public/art/` **không** thuộc MIT (vd thêm `public/art/LICENSE-ART.md`); việc này để hercules làm khi được giao. (4) Không dùng tên họa sĩ còn sống ("in the style of ..."), không dùng ảnh chụp tranh Đông Hồ của người khác làm `--sref` hay ảnh đính kèm; nếu muốn tham chiếu tranh thật, chỉ dùng ảnh do chủ nhân tự chụp tranh mình mua, và vẫn không chép bố cục |

Font trên ảnh bìa/OG: Playfair Display và Be Vietnam Pro dùng giấy phép SIL OFL, được dùng trong ảnh thương mại **[KC: kiểm file
giấy phép trong `node_modules/@fontsource/*`]**.

### 9.2 Sổ ảnh (ghi cho mỗi ảnh được chọn)
```
| Tên file | Ngày | Công cụ + phiên bản mô hình | Prompt (hoặc "SB-v1 + c3") | Tham số (ar/stylize/sref/sw/seed/oref) | Ảnh tham chiếu dùng | Hậu kỳ (bước nào) | Người duyệt + ngày |
```
Gửi kèm ảnh cho Kuroko; Kuroko lưu sổ ở `design/image-log.md` khi có ảnh đầu tiên.

## 10. Lịch đề xuất
| Ngày | Việc của chủ nhân | Đầu ra |
|---|---|---|
| 12–14/12 | Đọc điều khoản (§9.1); tạo a1–a5 (§0, §4) | 3–5 ảnh tham chiếu + sổ ảnh |
| **16/12** | Chốt AD1 (ảnh mẹ, công cụ), cùng lúc duyệt ảnh Màn 1 (V1-SCN-03), chốt Q3 tên | Ảnh mẹ + URL `--sref` |
| 17–18/12 | Tạo b1, b2 (+ b3 nếu mở H15) theo bản thoại nháp | Tranh nháp |
| **19–20/12** | Duyệt tranh cùng thoại; tạo lô 8 thẻ quái (§5) trong một buổi | Tranh chốt, thẻ nháp |
| 20–21/12 | Hậu kỳ thẻ quái; tạo e1, d1, d2 (+ f1 nếu mở H14) | Bản giao |
| **22/12** | Gửi Kuroko toàn bộ bản giao | DEV gắn trước đóng tính năng 23/12 |
| 24–29/12 | Chỉ sửa ảnh đã có (tăng `-vN`) theo góp ý playtest | |

---

## 11. Bổ sung Prompt Thẻ Boss Mở Rộng (Bể Boss 3 bậc — dùng cùng SB-v1 & NG-v1)

Dùng cùng khung `CARD-v1` + `SB-v1` + `NG-v1` (§2), nền giấy điệp phẳng `#F2E3C6`, tỉ lệ 1:1, không chữ, không hiệu ứng 3D/phát sáng.

| Mã | Tên Boss | Mô tả `{CREATURE}` (tiếng Anh) |
|---|---|---|
| `boss-rat-king` | Chuột Chúa Kho Thóc *(Tiểu trùm)* | Plump commanding giant field rat in three-quarter view, earthy brown fur (`#8A7560`), large round pink-tinted ears (`#D9938A`), thick curling S-shaped tail, wearing a small flat cinnabar red (`#B33A2B`) folk neck sash and holding a tiny bundle of golden rice stalks (`#E3A72F`). |
| `boss-wasp-queen` | Chúa Ong Vò Vẽ *(Trung trùm bay)* | Giant hornet queen in three-quarter view with wings spread wide, sophora yellow (`#E3A72F`) and charcoal black (`#2A1F17`) striped abdomen, wood-brown thorax with cinnabar red crest mark, flat cream veined wings, clutching a broken chunk of papery honeycomb nest (`#C99A4B`). |
| `boss-silver-boar` | Heo Rừng Nanh Bạc *(Trung trùm)* | Massive charging mountain wild boar with head lowered, dark wood-brown coat (`#5E3A1A`), bristled spine mane, cinnabar red eyes, huge dramatically curved ivory-white tusks (`#FFF8EA`), tiny flat dust puffs at hooves. |
| `boss-stone-bear` | Gấu Chúa Đá Tảng *(Trung trùm)* | Huge Asian moon bear standing powerfully with one paw raised, charcoal-brown fur with crisp ivory crescent moon on chest, angular flat quarry stone plates (`#8F8A7E`) with tiny leaf-green moss accents (`#6E8B3D`) across shoulders and forearms, sophora yellow eyes. |
| `boss-catfish` | Cá Trê Tinh *(Trùm Vùng 3)* | Enormous ancient Vietnamese river catfish curving energetically in side view, wide flat head with long curving black barbels, slate-indigo body (`#2F4B6E`), golden belly (`#E3A72F`), cinnabar red fin tips, two stylized curling folk wave spirals beneath. |
| `boss-final` | Thuồng Luồng Chúa Vực Ngân *(Trùm cuối Vùng 4)* | Ancient Vietnamese mythological river water-serpent (strictly NOT a Chinese dragon: NO antlers, NO whiskers, NO legs), thick coiled indigo-teal scaled body (`#2F4B6E`), golden-ochre belly plates (`#D9B55A`), jagged cinnabar red dorsal fin (`#B33A2B`), serpent head curving protectively around a flat pale ivory circular pearl (`Ngọc Vực`, thin ink outline, no glow). |
