# Quy chuẩn hình ảnh: Thủ Thành Làng Tre v1.0 "Bản Đồng bằng"

Ngày: 2026-12-11 · Lập bởi: cassiopeia · Trạng thái: **bản nháp, chờ chủ nhân chốt hướng hình ảnh 16/12/2026**
Đi kèm: `design/image-prompts.md` (prompt tạo ảnh), `design/palette/lang-tre.gpl` (bảng màu nạp vào GIMP/Krita/Photopea).
Nguồn đã đọc: `business/story.md`, `business/prd.md`, `releases/v1.0-dong-bang.md` (H1–H16, Bảng S, Bảng L),
`it/thu-thanh-lang-tre/v1.0/requirements.md` (V1-SCN, V1-VIS, V1-ENM, V1-STORY, V1-REL), code MVP
`src/data/palette.ts`, `src/styles.css`, `src/fonts.css`, `src/game/sprites.ts`, `render.ts`, `terrain.ts` (chỉ đọc).

Ký hiệu: **[GĐ]** giả định của cassiopeia, cần người duyệt · **[KC]** cần kiểm chứng trước khi dựa vào.

---

## 0. Một câu định hướng
Trông như **một tờ tranh Đông Hồ mới in ra từ ván khắc**: màu phẳng, ít màu, giấy điệp lộ ra nhiều, nét khắc đen hơi
run tay, bố cục ngây thơ và hơi hài. Không giống "tranh minh hoạ game di động" và không giống "ảnh AI vẽ phong cách châu Á".

Phép thử nhanh: in ảnh ra khổ A5 đen trắng, dán lên tường. Nếu người qua đường nghĩ đó là **tranh in khắc gỗ** thì đạt.
Nếu họ nghĩ là **poster game** hay **ảnh AI** thì làm lại.

## 1. Phân vai hình ảnh (giữ nguyên, không đổi)
| Loại hình | Ai làm | Ghi chú |
|---|---|---|
| Bản đồ, ô lưới 20×12, đường đi, trang trí cảnh quan, sprite tháp/quái trong trận, hiệu ứng, ngày/đêm | **hercules vẽ bằng code** (Canvas 2D) | Ảnh ngoài **không** làm nền bản đồ vì không khớp lưới. Quy chuẩn màu/nét ở đây vẫn áp cho phần code |
| (a) Bộ tham chiếu phong cách · (b) tranh cốt truyện · (c) chân dung thẻ quái (+ tháp, tuỳ chọn) · (d) bìa itch + ảnh chia sẻ · (e) nền menu · (f) tranh bản đồ vùng | **Chủ nhân tạo bằng công cụ ngoài** theo `image-prompts.md`, hậu kỳ theo §7 ở đó | Không dùng ảnh Figma (đúng chỉ đạo chủ nhân) |
| Ảnh chụp màn hình trận (itch, video) | Xuất từ renderer (V1-REL-09) | Ảnh chụp gameplay **luôn là ảnh thật của game**, không thay bằng tranh vẽ |

Ảnh ngoài **không chứa chữ nào**. Mọi chữ (tên game, lời đề lục bát, ấn đỏ, tên quái) do code hoặc hậu kỳ đặt bằng font
của game (§4). Nhờ vậy đổi tên nhân vật/làng ở Q3 (hạn 16/12) **không phải tạo lại ảnh**.

---

## 2. Bảng màu chuẩn

### 2.1 Bộ lõi: năm màu tự nhiên của tranh Đông Hồ, đối chiếu với code
Tranh Đông Hồ in bằng màu lấy từ tự nhiên trên giấy điệp. Game đã có bảng `PAL` trong `src/data/palette.ts` (đồng bộ với
biến CSS trong `src/styles.css`). **Mã chuẩn = mã trong code**; cassiopeia chỉ đặt tên và luật dùng, không đổi mã.

| Màu dân gian | Nguồn gốc (để hiểu "tính" màu) | Mã chuẩn | Khóa `PAL` / biến CSS | Thang xám* | Dùng cho |
|---|---|---|---|---|---|
| **Trắng điệp** | vỏ sò điệp nghiền + hồ nếp, ánh hơi óng | `#F2E3C6` | `paper` / `--paper` | 228 | Nền giấy, khoảng trống. Phải lộ ra nhiều (§2.4) |
| Trắng điệp sẫm | giấy cũ, chỗ hồ dày | `#E4CFA6` · `#D6BC8C` | `paperDark`, `paperDeep` / `--paper-2`, `--paper-3` | 207 · 189 | Vân giấy, bóng giấy, khung UI |
| Trắng sáng | điểm sáng | `#FFF8EA` | `white` | 247 | Chữ trên nền đỏ, mắt, răng, nanh |
| **Đen than lá tre** | than lá tre đốt | `#2A1F17` | `ink` / `--ink` | 33 | **Mọi nét viền, nét khắc**, chữ chính |
| Mực phụ | nét in nhạt tay | `#4A3A2C` (canvas) · `#5A4636` (CSS) | `inkSoft` / `--ink-soft` | 60 · 72 | Nét phụ, vân trong mảng, chữ phụ |
| **Đỏ son** | sỏi son, đất son | `#B33A2B` · thẫm `#8A2A1F` | `red`, `redDark` / `--red`, `--red-dark` | 92 · 66 | Ấn đỏ, điểm nhấn, khăn trâu Mộng, hoa gạo. Cùng mã với viền đỏ khi đình mất máu (V1-VIS-03) |
| **Vàng hoè** | hoa hoè sao vàng | `#E3A72F` · nhạt `#F3CB6B` | `gold`, `goldLight` / `--gold`, `--gold-light` | 171 · 207 | Rơm, lúa chín, đèn dầu, áo bé Sen, nhấn ấm |
| **Xanh chàm** | lá chàm ủ | `#2F4B6E` · đêm `#1E3350` | `indigo`, `indigoDark` / `--indigo`, `--indigo-dark` | 71 · 48 | **Trời đêm**, áo cụ Từ, khăn Mộc, nước sâu |
| Xanh lá (xanh đồng/lá) | gỉ đồng, lá cây | `#6E8B3D` · lúa non `#94AE5C` · thẫm `#4F6A2A` | `green`, `greenLight`, `greenDark` / `--green`, `--green-dark` | 121 · 157 · 90 | Cây, lúa, cỏ, Rắn con |
| Nâu gỗ | gỗ, đất | `#8B5A2B` · sáng `#B07A42` · thẫm `#5E3A1A` | `wood`, `woodLight`, `woodDark` / `--wood`, `--wood-dark` | 99 · 133 · 66 | Áo cánh nâu, cột đình, chòi |

\*Thang xám = độ sáng 0–255 (0,299R + 0,587G + 0,114B), để dự đoán ảnh còn phân biệt được khi chuyển xám (V1-ENM-01).
**Cảnh báo thang xám:** đỏ son (92) ≈ nâu gỗ (99); xanh lá (121) ≈ nước (126). Không dùng **chỉ** hai cặp này để phân biệt hai
vật cạnh nhau. Phải khác cả hình dáng hoặc độ sáng (vd đỏ son cạnh trắng điệp, không cạnh nâu gỗ).

### 2.2 Bộ mở rộng (đã có trong code, dùng đúng chủ thể, không lan ra)
| Màu | Mã | Khóa `PAL` | Chỉ dùng cho |
|---|---|---|---|
| Thân tre | `#8DA24A` · `#B5C36A` · `#5D7230` | `bamboo*` | Tre, luỹ tre |
| Rơm rạ / mái tranh | `#C99A4B` · `#9C7232` | `thatch*` | Mái tranh, đống rơm, bù nhìn |
| Đất đường | `#D7B47A` · `#BE9658` | `road*` | Đường đất |
| Nước | `#5F86A6` · `#3F6585` | `water*` | Sông, ao, mương |
| Đá | `#8F8A7E` · `#B5AFA1` · `#615C53` | `stone*` | Giếng, đá, Thằn lằn đá |
| Đồng (trống đồng) | `#B0793A` · `#D9A45C` · `#7A4E22` | `bronze*` | Trống đồng, mõ |
| Đĩa trăng | `#F4F1DC` | (trong `drawMoon`) | Mặt trăng (đĩa phẳng + viền mực) |
| Ánh trăng | `#A9C6E8` | `moon` | **Viền sáng quái ban đêm** (V1-FIX-01), nét ánh trăng mảnh. Không làm quầng |
| Lửa | `#F08A24` · `#FFD36B` | `fire*` | Lò rèn, đèn dầu (mảng nhỏ) |
| **Lửa ma trơi** | lõi `#7FF0E0` · viền `#3FB7B0` | `wisp` (+ trong `drawWisp`) | **Chỉ** Ma trơi. Là màu "phát sáng" duy nhất được phép, ≤ 3% diện tích ảnh |
| Trâu Mộng | `#5C5650` **[GĐ]** | (chưa có, hercules thêm khi vẽ V1-SKL-07) | Thân trâu, khăn đỏ son ở sừng |

Màu nhận diện quái trong chân dung **phải khớp sprite trong trận** (đã đọc từ `sprites.ts`):
Chuột `#8A7560`/`#9A8670` (tai, đuôi hồng `#D9938A`) · Cọp `#E08A2E` vằn mực, bụng `#FFF3DC` · Thằn lằn `#7E8A6A`/`#8F9A78`,
mắt `#E3C24A` · Rắn con `#5E8A3A`/`#6E9A44`, lưỡi đỏ son · Ma trơi `#7FF0E0`/`#3FB7B0` · Thuồng luồng con `#2F5E6E`/`#356A7A`/
`#3F7A8A`, bụng `#D9B55A`, vây đỏ son · Rắn độc và Lợn lòi chưa có sprite: đề xuất ở §5.3 để hercules vẽ khớp.

### 2.3 Bảng màu theo màn (Bảng S) **[GĐ: đề xuất, hercules chốt trong `src/data/scenes.ts`]**
Đáp ứng V1-SCN-01 (≥ 5 mã/màn). Dùng cho phần vẽ code và làm "màu nền" khi tạo tranh liên quan tới màn đó (bản đồ vùng §f,
tranh cốt truyện). hercules vẫn phải tự kiểm V1-SCN-07 (đọc đúng 20/20 ô) và V1-ENM-03 (tương phản đêm ≥ 3:1).

| Màn | Nền ô Đất xây | Nền ô Đường | Nền ô Cản / cỏ | Màu điểm nhấn | Mực phụ / bóng |
|---|---|---|---|---|---|
| 1 Bờ ruộng đầu làng (xanh lúa non, vàng rơm) | `#F2E3C6` | `#D7B47A` | lúa non `#94AE5C` | vàng rơm `#D9B55A` + mái ngói cổng `#A0452E` | `#4F6A2A` |
| 2 Bến sông (xanh nước, nâu phù sa) | `#EADCBF` | phù sa `#BF9466` | bãi sậy `#A7A866`, nước `#5F86A6` | hoa gạo đỏ son `#B33A2B` | chàm `#2F4B6E` |
| 3 Cánh đồng khô (vàng đất, nâu cháy) | `#EDD6A6` | `#C99A5E` | ruộng nứt `#C4A26A`, vết nứt `#6B4A2A` | khăn đỏ trâu `#B33A2B` + trâu `#5C5650` | nâu cháy `#7A4E22` |
| 4 Gò đình (đỏ son, nâu gỗ, xanh đa) | `#F0DDBA` | sân gạch `#C98A68` | xanh đa `#5E7A35` | đỏ son `#B33A2B` + gỗ `#8B5A2B` | `#5E3A1A` |

### 2.4 Luật dùng màu
1. **Mỗi ảnh ≤ 6 màu + đen than + trắng điệp** (không tính sắc thẫm/nhạt của cùng màu). Sau hậu kỳ, ảnh chỉ còn màu trong
   `lang-tre.gpl`.
2. **Giấy phải thở:** ảnh ban ngày để lộ ≥ 30% trắng điệp (trời, khoảng trống giữa nhân vật). Ảnh đêm ≥ 10% (đĩa trăng, mặt
   đất, áo trắng).
3. **Đỏ son là gia vị:** ≤ 15% diện tích. Một ảnh có **đúng một** tâm điểm đỏ son mạnh nhất (ấn, khăn trâu, hoa gạo...).
4. **Không chuyển sắc (gradient).** Muốn diễn tả sáng tối thì dùng: (a) hai mảng phẳng sáng/tối cạnh nhau, (b) nét gạch song
   song bằng mực, (c) chấm mực. Ngoại lệ duy nhất: vân giấy (texture thật, §7 `image-prompts.md`).
5. **Ngày:** nền trời = giấy trắng điệp để trống (đúng kiểu Đông Hồ). Mặt trời nếu có = đĩa đỏ son phẳng.
6. **Đêm:** trời = **mảng xanh chàm phẳng** `#1E3350` (có thể 2 dải `#2F4B6E`/`#1E3350` ranh giới rõ, kiểu mây cuộn). Trăng =
   đĩa `#F4F1DC` viền mực, **không quầng sáng**. Sao = chấm trắng điệp hoặc dấu chữ thập nhỏ. Đèn dầu/đèn lồng = mảng vàng hoè
   nhỏ có một vòng trắng điệp phẳng quanh, không toả sáng mờ. Người, vật ban đêm **giữ nguyên màu** áo, chỉ phủ thêm nét gạch
   chàm ở phía khuất trăng; không nhuộm cả tranh thành xanh.
   *(Trong trận, code đang phủ lớp màu đêm bán trong suốt và quầng sáng: đó là phần chơi, giữ như V1-SCN-10. Luật số 6 áp cho
   ảnh tĩnh và cho trang trí mới, để đêm trong tranh vẫn "in" chứ không "chiếu sáng".)*
7. **Hoàng hôn/bình minh** (tranh 2, tranh 3): thêm một dải vàng hoè nhạt `#F3CB6B` hoặc đỏ son nhạt ở chân trời, mảng phẳng.
   Không dùng sắc tím.

---

## 3. Luật nét và bố cục (học từ tranh Đông Hồ, không sao chép tranh cổ)
**Nét**
- Viền ngoài **đen than, dày, đều tay nhưng không hoàn hảo**: đầu nét bo, có chỗ hơi đứt, hơi run như dao khắc. Ở kích thước
  hiển thị cuối: viền ngoài ≥ 3 px (thẻ quái 96 px CSS hiển thị) / ≥ 2 px (tranh lớn thu nhỏ). Trong code: `OUTLINE = 2.5`.
- Nét trong (vằn cọp, vảy, nếp áo) mảnh hơn viền ngoài khoảng một nửa, **ít và có chủ đích**. Không có nét tóc từng sợi, lông
  từng sợi.
- Mảng màu **lệch khỏi nét 1–2 px** ở vài chỗ (lệch bản in), có chỗ màu không phủ kín (lốm đốm giấy). Lệch có kiểm soát, không
  làm méo hình.

**Mảng**
- Màu phẳng tuyệt đối trong mỗi vùng. Không đổ bóng mềm, không ánh phản quang, không điểm sáng bóng.
- Bóng dưới chân (nếu có) = một hình bầu dục mực phụ phẳng, giống `groundShadow` trong `sprites.ts`.

**Bố cục**
- Nhìn thẳng hoặc nghiêng hẳn sang ngang; không phối cảnh điểm tụ, không góc máy thấp "điện ảnh", không mắt cá (fisheye).
- Nhân vật đứng trên **một đường đất**; to nhỏ theo **tầm quan trọng**, không theo xa gần.
- Mây = cuộn tròn cách điệu; nước = các đường sóng lặp; tre = khóm cách điệu thân thẳng, lá hình mũi mác xếp lớp.
- Ít chi tiết, khoảng trống rộng. Một tranh kể **một** khoảnh khắc với tối đa 4–5 nhân vật/nhóm chính.
- Có thể "nháy mắt" tranh dân gian (vd đàn chuột nhỏ khiêng gì đó ở góc), nhưng **không chép bố cục** "Đám cưới chuột",
  "Lợn đàn", "Đánh ghen", "Hứng dừa"... (`business/story.md` §8).
- Khung: viền mực đơn dày do **code/hậu kỳ** vẽ (V1-STORY-04), không để công cụ AI tự vẽ khung (hay ra hoa văn rối).

**Giọng**: ấm, hài nhẹ; quái dữ kiểu "doạ trẻ con" chứ không ghê. **Không máu, không xác** (quái tan thành khói/đom đóm).

### 3.1 Ngôn ngữ hình nhân vật (để mọi ảnh nhất quán) **[GĐ, chờ Q3 tên + giọng kể]**
| id (trong file truyện) | Dáng | Trang phục / vật nhận diện | Không được |
|---|---|---|---|
| `moc` (Trưởng làng Mộc, 24) | Gầy, nhanh nhẹn, mặt tròn hiền, lông mày hơi nhướn (hơi nhát ma) | Áo cánh nâu gỗ, quần trắng điệp xắn gối, khăn chít đầu xanh chàm, chân đất; bó nan tre/dao vót tre ở thắt lưng | Áo giáp, kiếm, tóc kiểu anime |
| `cu-tu` (Cụ Từ, ~75) | Gầy, lưng hơi còng, râu trắng thưa, chống gậy tre | Khăn xếp đen, áo the dài xanh chàm thẫm, cầm **mõ gỗ** + dùi | Râu dài kiểu đạo sĩ Trung Hoa, mũ quan |
| `sen` (Bé Sen, 10) + `mong` (trâu Mộng) | Bé gái lém, tóc ngắn buộc mảnh vải đỏ son, cầm roi chăn trâu; nón lá đeo sau lưng | Áo cánh ngắn vàng hoè, quần nâu xắn | Tóc hai bím kiểu anime, mắt to long lanh |
| `mong` (trâu Mộng) | Trâu mập, sừng cong hình lưỡi liềm rộng, mắt hiền | Xám đá `#5C5650` **[GĐ]**, **khăn đỏ son buộc ở sừng** (dấu nhận diện chung với V1-SCN-05, V1-SKL-07) | Bò sữa, bò tót, bò Tây Tạng lông dài |
| `thach` (Bác Thạch) | Vạm vỡ, mặt vuông cau có | Áo nâu sờn, búa đá + đục, quang gánh đá | **Không** trang phục dân tộc cụ thể (`story.md` §8) |
| Dân làng | Đơn giản, mặt chấm mắt | Áo cánh nâu/chàm, nón lá (nữ), khăn mỏ quạ | Trang phục Trung/Nhật/Hàn |

Mặt người kiểu Đông Hồ: mắt là nét cong/chấm, má tròn, miệng nét ngắn, có thể đánh má hồng bằng một chấm đỏ son nhạt.

### 3.2 Kiến trúc và vật dụng Việt (sai ở đây là lỗi văn hoá, loại ảnh ngay)
| Vật | Đúng | AI hay làm sai thành |
|---|---|---|
| **Đình làng** | Một tầng, thấp và rộng, **mái ngói rất to** (cao hơn tường), đầu đao cong vút cuộn lên như lá; cột gỗ, mặt trước mở, đặt trên nền đá | Chùa tháp nhiều tầng (pagoda) kiểu Trung/Nhật, mái xanh lưu ly, rồng chầu trên nóc kiểu Trung Hoa |
| **Cổng làng** | Cổng xây gạch quét vôi, có vòm, trên có mái ngói nhỏ hai mái | Cổng torii Nhật, cổng paifang Trung Hoa nhiều tầng mái |
| Nhà | Nhà tranh vách đất, mái rơm dày | Nhà gỗ Nhật, nhà chân cao kiểu Đông Nam Á khác |
| Nón | **Nón lá**: hình nón dốc, màu kem, nan rõ | Nón tre vành rộng phẳng (douli Trung Hoa), kasa Nhật |
| Áo | Áo cánh, áo tứ thân, áo the, khăn xếp, khăn mỏ quạ | Kimono, hanfu tay rộng, sườn xám, áo khuy tết kiểu Trung Hoa, đuôi sam |
| **Trống đồng** | Mặt trống có ngôi sao giữa + vòng đồng tâm, đơn giản | Hoa văn rối giả cổ, chữ giả trên mặt trống. Trống đồng là di sản: không bị phá, không bị chế giễu |
| Thuồng luồng | Thuỷ quái mình rắn có vây, sống ở vực | **Rồng Trung Hoa** (sừng hươu, râu dài, năm móng, ngọc lửa) |
| Tín ngưỡng | Không vẽ bàn thờ, tượng thờ, Thành hoàng, thần thánh được thờ thật | Bàn thờ khói hương, tượng Phật, thần tài |
| Ma trơi | Đốm lửa lạc trên đồng | Gần mộ phần, bia mộ, hồn người chết |

---

## 4. Chữ (typography)
Font đang dùng (đóng gói trong `src/fonts.css`, không gọi CDN, có subset tiếng Việt):
| Vai trò | Font | Độ đậm có sẵn | Dùng cho |
|---|---|---|---|
| Tiêu đề | **Playfair Display** | chỉ **800** | Tên game, tên màn, tiêu đề tranh, chữ trên bìa/ảnh chia sẻ |
| Giao diện | **Be Vietnam Pro** | **400, 600, 800** | HUD, nút, thoại, thẻ quái, lời đề lục bát |

Quy tắc chữ Việt có dấu:
1. **Không bao giờ để công cụ AI vẽ chữ** (kể cả tiếng Anh). AI làm hỏng dấu tiếng Việt và hay sinh ký tự giả kiểu Hán. Chữ trên
   ảnh do code hoặc hậu kỳ đặt bằng hai font trên.
2. Chỉ dùng độ đậm đã đóng gói. CSS đang khai `font: 700` ở `.btn`: trình duyệt sẽ lấy 800. Ghi rõ 600 hoặc 800 cho chắc
   (gợi ý cho H10, không bắt buộc).
3. Dòng có dấu chồng (Ằ, Ẫ, Ổ, Ữ): `line-height` ≥ 1.25 cho Be Vietnam Pro, ≥ 1.15 cho Playfair Display, chừa đệm trên ≥ 0,15 em
   để dấu không chạm viền khung. Kiểm bằng chuỗi mẫu **"Thủ Thành Làng Tre · Ẵm Ổ Ữ Ỡ Ậ Ặ · Đình"**.
4. Không giãn chữ (`letter-spacing`) với chữ thường tiếng Việt. Chữ IN HOA có dấu chỉ dùng ≥ 12 px (nhãn "MÀN 1" đang ổn).
5. Không dùng chữ nghiêng giả (font không có italic). Không ép chữ "kiểu thư pháp", không giả chữ Nôm/Hán.
6. Lời đề lục bát dưới tranh: Be Vietnam Pro 600, mực `#2A1F17` trên trắng điệp (tương phản 12,7:1), câu 6 thụt vào so với câu 8
   như cách trình bày thơ lục bát.
7. **Ấn đỏ**: ô vuông đỏ son `#B33A2B`, chữ thật bằng Be Vietnam Pro 800 màu trắng điệp/trắng sáng, do code vẽ (menu đã có ấn
   "Làng Tre"). Ấn do AI vẽ luôn chứa ký tự giả, phải xoá.

Tương phản chữ (WCAG, đã đo):
| Chữ / nền | Tỉ lệ | Dùng được |
|---|---|---|
| Mực `#2A1F17` / trắng điệp `#F2E3C6` | 12,69 | Mọi cỡ |
| Mực / giấy sẫm `#E4CFA6` | 10,54 | Mọi cỡ |
| Mực phụ CSS `#5A4636` / trắng điệp | 7,01 | Chữ phụ |
| Trắng điệp / đỏ son `#B33A2B` | 4,66 | Vừa đạt 4.5:1, **không làm nhạt đỏ thêm** |
| Trắng sáng `#FFF8EA` / đỏ son | 5,59 | Chữ nhỏ trên nút đỏ nên dùng màu này |
| Trắng điệp / chàm đêm `#1E3350` | 10,08 | Chữ trên menu đêm |
| Vàng hoè nhạt `#F3CB6B` / chàm đêm | 8,25 | Tiêu đề trên nền đêm |
| Xanh lá `#6E8B3D` / trắng điệp | 3,06 | **Không** dùng cho chữ thường, chỉ cho hình |

## 5. Quy tắc giao diện và ảnh trong game

### 5.1 Giao diện (áp cho H10, cũng là khung chứa ảnh ngoài)
- Một bộ khung chung: nền giấy (`--paper`), viền mực ≥ 2 px, góc bo nhỏ (≤ 14 px như `.btn`), bóng **cứng** lệch xuống
  (`0 5px 0 var(--ink)`), kiểu tờ giấy đặt trên bàn. **Không** bóng mờ lớn, không `backdrop-filter: blur`, không kính mờ.
- Gợi ý nhỏ cho H10 **[GĐ]**: lớp bóng trắng bên trong nút (`inset 0 2px 0 rgba(255,255,255,0.28)`) tạo cảm giác bóng nhựa nhẹ.
  Có thể giảm xuống ≤ 0.12 để phẳng như giấy in.
- Ảnh ngoài luôn nằm **trong khung giấy viền mực** do CSS vẽ. Ảnh không tự mang khung.
- Thẻ giới thiệu quái (V1-ENM-04): chân dung vuông được cắt tròn bằng CSS, đặt trong vòng viền mực 3 px + vòng đỏ son 2 px (giống
  khung chân dung thoại V1-STORY-02), cỡ hiển thị 72–96 px CSS. Tên quái Be Vietnam Pro 800, câu chuyện 400, mẹo 600.
- Cỡ chạm ≥ 40×40 px CSS (UI-11). Chữ trên khung ≥ 4.5:1 (V1-VIS-06).

### 5.2 Tranh cốt truyện, menu, bản đồ vùng
- Tranh hiển thị trên nền giấy, có khung mực, lời đề lục bát **dưới** tranh (V1-STORY-04). Tranh không bị cắt ở 1280×720,
  800×600, 844×390. Vì vậy tranh vẽ **tỉ lệ 3:2**, chủ thể nằm trong vùng an toàn giữa 90%.
- Nền menu (nếu dùng ảnh): chừa **cột giữa** yên tĩnh, ít chi tiết, tông chàm đêm phẳng để chữ tiêu đề và nút đọc rõ. Phần chuyển
  động (đom đóm, mây trôi) vẫn do code vẽ đè lên ảnh (V1-VIS-07).
- Bản đồ vùng (H14, Could): tranh không có điểm đánh dấu, không có đường nối, không có chữ. Code vẽ điểm màn, đường, sao.

### 5.3 Đề xuất hình nhận diện cho quái chưa có sprite (để chân dung và sprite khớp nhau) **[GĐ]**
- **Rắn độc** (V1-SNK-01: dài ≥ 1,5 lần Rắn con, đầu tam giác, có khoang): thân có **khoang vàng hoè xen đen than** (gợi rắn cạp
  nong), đầu tam giác dẹt, mắt vàng. Khi chuyển xám, khoang sáng/tối xen kẽ khác hẳn Rắn con xanh lá trơn.
- **Lợn lòi** (V1-ENM-08): thân thấp dài, lông nâu đen `#3E2E22` **[GĐ]**, **bờm dựng dọc lưng**, **nanh cong trắng sáng**, mõm dài,
  mắt nhỏ đỏ son. Khác Cọp ở dáng thấp, đầu to, không vằn.

---

## 6. Danh sách cấm "mùi AI"
Gặp bất kỳ mục nào dưới đây thì **sửa ở hậu kỳ** nếu nhỏ, **loại ảnh** nếu lan rộng.

**Màu và ánh sáng**
1. Gradient trời tím–hồng–xanh, chuyển sắc kiểu hoàng hôn ảnh chụp; tông "teal & orange" điện ảnh.
2. Glow, neon, bloom, lens flare, tia sáng xuyên mây (god rays), viền sáng ven nhân vật (rim light), quầng trăng mờ.
3. Ánh sáng 3D có hướng, bóng mềm (ambient occlusion), độ sâu trường ảnh (bokeh, hậu cảnh nhoè), sương mù khí quyển.
4. Màu bão hoà quá mức, "đẹp lung linh" kiểu ảnh quảng cáo; quá 8 màu trong một ảnh.

**Chất liệu và nét**
5. Da/vảy/lông **bóng nhựa**, ánh phản xạ, tán xạ dưới da; "đất sét", "đồ chơi vinyl", "3D render".
6. Nét vẽ vector hoàn hảo đều tăm tắp như logo; hoặc ngược lại "màu nước loang", "sơn dầu", "phác chì" (sai chất liệu).
7. Chi tiết rối vô nghĩa: hoa văn dày đặc không ra hình, vảy/lông từng sợi, đồ trang sức thừa, vật thể mọc dính vào nhau.
8. Vân giấy giả do AI tạo (lặp đều, vết gấp nhân tạo, mép giấy cháy, vết cà phê). Chỉ dùng vân giấy thật (§7 `image-prompts.md`).

**Chữ và ký hiệu**
9. Chữ giả, ký tự lạ, "chữ Hán/Nôm" vô nghĩa, chữ ký, watermark, logo, con dấu có nét chữ giả.
10. Khung viền hoa văn do AI tự thêm.

**Giải phẫu**
11. Tay sáu ngón, ngón dính, cổ tay vặn; chân ngược; vật cầm không có tay cầm.
12. Con vật thừa/thiếu chân, hai đuôi, sừng mọc lệch, mắt lệch hai bên khác cỡ không chủ đích, răng thừa.

**Gương mặt và phong cách**
13. Mặt kiểu anime/manga (mắt to long lanh, cằm nhọn), kiểu Pixar/Disney (đầu to, má bóng, mắt 3D), kiểu chibi, kiểu "Ghibli".
14. Người da trắng hoá, mặt người mẫu, trang điểm hiện đại, tóc nhuộm.
15. Phong cách "tranh Tết Trung Hoa" (nianhua), ukiyo-e Nhật, minh hoạ "Asian fantasy" chung chung.

**Văn hoá**
16. Nón, đình, cổng, áo, rồng sai văn hoá như bảng §3.2 (chùa tháp, torii, kimono, hanfu, rồng sừng hươu, đuôi sam...).
17. Bàn thờ, tượng thờ, thần thánh được thờ thật, mộ phần; đình bị đổ/cháy; máu, xác quái.

**Bố cục**
18. Góc máy điện ảnh (góc thấp, góc nghiêng chéo, ống kính rộng), nhân vật đứng giữa đối xứng hoàn hảo kiểu poster phim.
19. Tranh kín đặc không còn khoảng giấy trống.

## 7. Checklist duyệt ảnh trước khi đưa vào game
Chủ nhân (hoặc Kuroko) điền từng ảnh. **Một dòng "Không" ở nhóm A hoặc B = chưa được dùng.**

**A. Văn hoá và an toàn (bắt buộc)**
- [ ] Không có chữ, ký tự lạ, chữ ký, watermark, logo, con dấu chữ giả (zoom 200% soát cả góc ảnh).
- [ ] Kiến trúc, nón, áo, rồng/thuồng luồng đúng bảng §3.2.
- [ ] Không bàn thờ/tượng thờ/mộ phần, không máu/xác, đình nguyên vẹn.
- [ ] Không giống rõ một tranh Đông Hồ cổ nổi tiếng, một tác phẩm hoặc nhân vật có thật (thử tìm ảnh ngược bằng Google Lens) **[KC]**.

**B. Giải phẫu và nhận diện (bắt buộc)**
- [ ] Đếm ngón tay (hoặc tay giấu trong tay áo), chân, đuôi, sừng, mắt.
- [ ] Chân dung quái khớp sprite trong trận: màu nhận diện §2.2, dấu nhận diện (khăn đỏ trâu Mộng, khoang Rắn độc, nanh Lợn lòi).
- [ ] Thu ảnh còn 64 px và chuyển xám: vẫn nhận ra loài (so cạnh các thẻ quái khác).

**C. Phong cách**
- [ ] Đạt "phép thử treo tường" (§0) và không dính mục nào ở §6.
- [ ] Màu phẳng: zoom 200% vào trời/mảng lớn, không thấy chuyển sắc. Sau hậu kỳ chỉ còn màu trong `lang-tre.gpl`.
- [ ] Viền mực đen than rõ, đủ dày ở cỡ hiển thị (§3).
- [ ] Còn khoảng giấy trống đúng §2.4.
- [ ] Đặt cạnh ảnh tham chiếu đã chốt (bộ (a)): cùng một "bộ tranh".

**D. Kỹ thuật**
- [ ] Đúng kích thước, tỉ lệ, nền (trong suốt hay không) theo bảng ảnh trong `image-prompts.md` §3.
- [ ] Đúng dung lượng tối đa và định dạng (§8 dưới đây).
- [ ] Đặt tên đúng quy cách, có bản gốc lưu riêng ngoài thư mục `public/`.
- [ ] Đã ghi công cụ, ngày tạo, prompt vào sổ ảnh (`image-prompts.md` §9) để truy lại khi cần kiểm bản quyền.

---

## 8. Thay đổi DEV cần để dùng ảnh ngoài (Kuroko chuyển pegasus bổ sung AC; cassiopeia không sửa requirement)

### 8.1 Mâu thuẫn với requirement hiện tại (cần chủ nhân/Kuroko quyết trước)
Requirement đang cấm file ảnh trong game. Muốn dùng ảnh ngoài phải sửa ít nhất các chỗ sau:
| Chỗ | Đang ghi | Cần đổi thành (đề xuất) |
|---|---|---|
| Ràng buộc chung | "Mọi hình vẽ bằng Canvas 2D... không file ảnh/âm thanh trong game (ngoại lệ: favicon và ảnh OG xuất từ renderer)" | Thêm ngoại lệ: **ảnh minh hoạ** trong `public/art/` theo manifest, chỉ cho tranh cốt truyện, chân dung thẻ quái, nền menu, bản đồ vùng, ảnh OG. Bản đồ trận, sprite, hiệu ứng vẫn vẽ bằng code |
| V1-STORY-04 | Tranh vẽ bằng Canvas/SVG, "không dùng file ảnh" | Tranh là ảnh ngoài; tranh vẽ bằng code (hoặc màn chữ C2) là **phương án dự phòng** |
| V1-STORY-02, V1-ENM-04 | Chân dung/biểu tượng vẽ bằng code | Thẻ quái dùng chân dung ảnh nếu có, không có thì dùng biểu tượng code như cũ. Chân dung thoại giữ code (không nằm trong đợt ảnh này) |
| V1-VIS-07 | Menu "vẽ bằng code" | Nền menu là ảnh tĩnh, lớp chuyển động (đom đóm, mây) vẫn vẽ bằng code đè lên |
| V1-VIS-08 (Could) | Tranh bản đồ vẽ bằng code | Tranh nền là ảnh, điểm màn/đường/sao do code vẽ theo toạ độ trong dữ liệu |
| V1-REL-09 (thumbnail 630×500), V1-REL-10 (`og:image` xuất từ renderer) | Từ renderer | Cho phép dùng tranh bìa (d). Ảnh chụp màn hình gameplay trên itch vẫn từ renderer |

### 8.2 Việc DEV (đề xuất AC, pegasus viết lại cho chuẩn)
1. **Manifest ảnh**: một file dữ liệu (vd `src/data/art.ts`): `id → { path, w, h, alt }`. Thiếu mục nào → coi như không có ảnh
   đó. Chữ `alt` lấy tên từ bảng `id → tên` của file truyện (V1-STORY-01), không viết cứng tên nhân vật.
2. **Tải lười, không chặn menu**: đường tới Menu chính chỉ tải **nền menu** (nếu có). Tranh 1 tải trước khi người chơi bấm "Chơi"
   (lúc menu rảnh). Chân dung quái tải khi vào màn, chỉ các loại có trong đợt của màn đó. Dùng `img.decode()` trước khi hiện để
   không nháy. Ảnh hiển thị bằng `<img>`/CSS trong lớp HTML, **không vẽ vào canvas trận** (giữ FPS V1-REL-11).
3. **Dự phòng (fallback)**: ảnh lỗi 404, lỗi giải mã hoặc tải quá 3 s **[GĐ]** → dùng bản vẽ code hiện có (tranh Canvas/màn chữ C2,
   biểu tượng quái code, menu code, màn chọn màn dạng thẻ). Không để khung trống, không chặn luồng truyện. Thêm cờ Bảng F
   **`externalArt`**: tắt → toàn bộ game như chưa có ảnh ngoài. Cờ C2 cắt tranh vẫn thắng cờ này.
4. **Ngân sách dung lượng** (theo `engineering/testing.md`: tải ban đầu ≤ 3 MB, tới menu ≤ 3 s p75 "Fast 4G"; `dist/` ≤ 3 MB). Bản
   build hiện tại ≈ 0,30 MB (đo `dist/` ngày 11/12):
   | Nhóm | Số file | Trần mỗi file | Trần nhóm | Lúc tải |
   |---|---|---|---|---|
   | Nền menu | 1 | 250 KB | 250 KB | Trước menu (chỉ file này) |
   | Tranh cốt truyện | 2 (+1 Could) | 220 KB | 660 KB | Lười |
   | Chân dung thẻ quái (7 loại 256 px + boss 512 px) | 8 | 30 KB (boss 60 KB) | 270 KB | Lười, theo màn |
   | Chân dung tháp (tuỳ chọn) | 4 | 30 KB | 120 KB | Lười |
   | Bản đồ vùng (Could) | 1 | 250 KB | 250 KB | Lười |
   | Ảnh OG | 1 | 300 KB | 300 KB | Không tải trong game |
   | **Tổng ảnh** | | | **≤ 1,9 MB** | |
   → `dist/` dự kiến ≈ 2,2 MB, còn dư ≈ 0,8 MB. Thêm kiểm vào `npm run check` hoặc QA: tổng `public/art/` ≤ 1,9 MB, mỗi file ≤ trần
   (draco kiểm bằng `du`/`ls -l`). Tải ban đầu tới menu tăng ≤ 250 KB.
5. **Bộ nhớ đệm**: tên file có hậu tố phiên bản `-v1`, `-v2`; đổi ảnh thì tăng số, không ghi đè (tránh người chơi thấy ảnh cũ).
6. **Định dạng**: WebP cho ảnh trong game (Safari ≥ 14 hỗ trợ **[KC]** với danh sách thiết bị P0 của V1-FIX); JPG cho OG (Messenger/
   Zalo đọc WebP không chắc chắn **[KC]**).
7. **Khớp sprite**: trâu Mộng có khăn đỏ ở sừng (V1-SCN-05, V1-SKL-07), Rắn độc có khoang vàng–đen, Lợn lòi có bờm + nanh (§5.3),
   để chân dung thẻ và sprite trận cùng một con.
8. **Ghi công/khai báo AI**: thêm một dòng ở màn "Thông tin" (vd "Tranh minh hoạ: tạo với hỗ trợ của công cụ AI, hậu kỳ bởi nhóm
   phát triển") và khai báo trên trang itch nếu itch yêu cầu **[KC]**. Nội dung dòng này do chủ nhân duyệt.
9. **Giấy phép ảnh**: repo dùng giấy phép MIT (`LICENSE`). Thêm `public/art/LICENSE-ART.md` ghi ảnh minh hoạ không thuộc MIT
   (nội dung do chủ nhân duyệt) **[KC: repo có công khai không]**.
10. **QA bổ sung (draco)**: (a) xoá tạm từng file ảnh → luồng vẫn chạy bằng dự phòng; (b) "Fast 4G" tới menu ≤ 3 s khi có nền menu;
   (c) tranh không bị cắt ở 1280×720, 800×600, 844×390; (d) thẻ quái có chân dung vẫn không chồng HUD (V1-ENM-04).

### 8.3 Không đổi
Bản đồ trận, ô lưới, đường, trang trí cảnh quan H1, sprite tháp/quái, hiệu ứng H2, ngày/đêm H6: **vẫn vẽ bằng code**. Ảnh ngoài
chỉ là lớp minh hoạ ngoài trận.

## 9. Việc chủ nhân cần quyết
| # | Câu hỏi | Hạn |
|---|---|---|
| AD1 | Chốt hướng hình ảnh từ bộ tham chiếu (a), cùng lúc duyệt ảnh Màn 1 (V1-SCN-03) | **16/12** |
| AD2 | Đồng ý cho phép file ảnh minh hoạ trong game (sửa ràng buộc §8.1)? Nếu không: chỉ dùng ảnh cho bìa itch, ảnh chia sẻ, video | 13/12 cùng R9 **[GĐ]** |
| AD3 | Chọn công cụ chính (Midjourney / ChatGPT / Gemini) sau khi đọc điều khoản thương mại **[KC]** | 14/12 |
| AD4 | Màu trâu Mộng, hình Rắn độc, Lợn lòi theo §2.2, §5.3? | 16/12 |
