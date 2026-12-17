# Thiết kế Màn Ẩn Cuối (Easter Egg) — *Đêm Hội Ngọc Vực*

> **Trạng thái:** Đã chốt thiết kế với chủ nhân (14/12/2026) · Thuộc lộ trình **`v1.1+`** (sau Feature Freeze v1.0).

---

## 1. Cơ chế Mở khoá Màn Ẩn (Báu vật 3 sao)
- **Báu vật sưu tầm:** **Mảnh Ngọc Vực** *(biểu tượng ngọc/kim cương lấp lánh hợp phong cách Đông Hồ)*.
- **Cách nhận:** Hoàn thành mỗi màn chiến dịch đạt **3 sao** (độ khó Thường trở lên) nhận **1 Mảnh Ngọc Vực** (mỗi màn nhận tối đa 1 lần).
- **Mốc mở cổng:** Khi thu thập đủ mốc quy định *(ví dụ: 6/8 mảnh ở bản 8 màn hoặc 12/16 mảnh ở bản 16 màn)*, người chơi bấm **"Ghép Ngọc mở cổng"** tại bia đá bí ẩn trên màn Chọn vùng → mở khoá vĩnh viễn **Màn Ẩn Cuối — *Đêm Hội Ngọc Vực***.
- **Khi chưa đủ mốc:** Hiển thị dạng bóng mờ + ổ khoá đếm số mảnh (`X/N`) kèm 1 câu lục bát gợi ý bí ẩn.

---

## 2. Bối cảnh & Bố cục Bản đồ Độc bản (Lưới 20×12)
- **Thị giác:** Đêm Trăng Rằm tranh khắc gỗ Đông Hồ — nền chàm đậm (`#1B2A4A`), viền vàng kim (`#E8B230`), đỏ son (`#C83E2B`), đèn trời bay nhẹ, hoa sen phát sáng trên mặt nước *(ảnh tham khảo tại `secret_map_preview.md`)*.
- **Bố cục "Tử Thủ Tứ Phía" — Ưu tiên không gian dựng mê cung rộng:**
  - **Sân Đình trung tâm gọn gàng:** Đình Làng + Bệ Ngọc Vực nằm ngay chính giữa lưới 20×12, giữ kích thước nhỏ gọn để **phần lớn bản đồ xung quanh là đất rộng cho người chơi xây mê cung Luỹ tre & Tháp** ở cả 4 phía.
  - **4 Bức Tượng Tứ Linh nhỏ (1×1 ô) ở 4 góc sân Đình:** Tây Bắc (**🐢 Kim Quy**), Tây Nam (**🦁 Kỳ Lân**), Đông Nam (**🔥 Phượng Hoàng**), Đông Bắc (**🐉 Rồng Thần**).
    - *Chưa mở khoá:* tượng đá xám mực mờ (di chuột/chạm hiện tooltip tiến độ nhiệm vụ).
    - *Vừa mở khoá (sẵn sàng):* cột sáng vàng kim giáng xuống, tượng bừng sáng màu Đông Hồ + hào quang & khói hương; có thể bấm trực tiếp vào tượng hoặc Ấn ở thanh đáy để triệu hồi.
    - *Đã dùng lượt:* tượng giữ màu đá ấm có ánh sáng dịu (phân biệt rõ với tượng xám chưa mở).
    - *Rồng tự thức tỉnh (tốn Tre):* sáng ánh vàng–đỏ nhấp nháy kèm nhãn giá `200 Tre`.
    - *Đủ 4/4 Tượng sáng (cuối Đợt 14):* 4 tia sáng vàng kim bắn hội tụ vào **Ngọc Vực** giữa sân, kích hoạt **Tứ Linh Tụ Hội**.
  - **4 Cửa quái có tên & báo trước theo từng đợt (*Bắc Môn · Tây Môn · Đông Môn · Nam Môn*):**
    - Các cửa **không mở đồng loạt từ đầu**; tuỳ từng đợt sẽ chỉ định 1 cửa đơn lẻ (vd: *Đông Môn*, *Tây Môn*), cặp cửa đối diện hoặc đa cửa ở cao trào.
    - **Báo cửa chủ động trước mỗi đợt:** Trước khi đợt quái bắt đầu, giao diện hiện banner + biển chỉ dẫn & vòng sáng trên bản đồ chỉ rõ đợt sắp tới quái sẽ ra từ cửa nào, đồng thời **chỉ vẽ đường dự kiến của những cửa đó** để người chơi chủ động sắp xếp/bán Luỹ tre lái đàn quái đi đường vòng xa nhất.

---

## 3. Cấu trúc 15 Đợt, Chu kỳ 3 Pha Trăng & Dàn Boss Độc Quyền

| Pha Trăng | Đợt | Không khí & Hình ảnh | Hiệu ứng Gameplay & Boss Độc Quyền |
|---|---|---|---|
| **🌙 Trăng Thường** | **Đợt 1 – 5** | Đêm chàm dịu, đom đóm nhẹ, nhạc nền êm | Quái chỉ số chuẩn 100%; mở dần các cửa để dựng mê cung, Ruộng lúa & tháp khung. **Đợt 5 (cuối đợt):** **🌳 Mộc Tinh Cổ Thụ (2 pha)** — trồi rễ trói tháp, Pha 2 đánh địa chấn phá Luỹ tre. |
| **🌕 Trăng Tròn** | **Đợt 6 – 10** | Ánh trăng vàng kim rực sáng, nước phản chiếu | Quái **+25% Máu, +15% Tốc độ**, nhưng hạ quái thưởng **+20% Tre** để kịp nâng Tháp Cấp 3. **Đợt 10 (cuối đợt):** **🎭 Song Diện Ma Tuồng (*Bạch Diện* & *Hồng Diện*)** tiến vào từ **2 cửa đối diện**. |
| **🔴 Huyết Nguyệt** | **Đợt 11 – 15** | Trời chuyển đỏ son, sấm nhẹ, trống hội dồn dập | **Cường hoá kỹ năng quái** (Lợn lòi lao sớm sau 2 ô thẳng, Rắn độc luồn luỹ nhanh hơn, Gấu đánh văng mạnh hơn, thêm **Bóng Sương Đêm**, Boss hồi chiêu nhanh hơn 30% & vào Pha 2 sớm hơn). **Đợt 15 (cuối đợt):** **🦊🔥 Boss Cuối Cửu Vĩ Yêu Hồ (3 Pha)** — *Mê Hồn Hương* (Pha 1), *Hồ Hỏa* đốt phá Luỹ có báo trước 3s (Pha 2), *Huyết Nguyệt* lướt cắt góc né đạn (Pha 3), kèm chiêu ***Hồ Yêu Hiệu Triệu*** (khi dùng chiêu sẽ cường hoá toàn bộ đàn quái đang có trên sân: **+20% tốc chạy & +20% giảm sát thương trong 5 giây**). |

- **Boss cũ tái xuất (tăng áp lực đội hình):** Bên cạnh 3 mốc Boss độc quyền mới (Đợt 5, Đợt 10, Đợt 15), các **Boss đã gặp ở những vùng/màn trước** (từ bể 13 Boss) vẫn có thể xuất hiện làm **Boss tiền trạm / hộ tống** ở các đợt cao trào (như Đợt 8, Đợt 12, Đợt 14 hoặc đi kèm mở đường ở Đợt 15).
- **Cơ chế *Hồ Yêu Hiệu Triệu* của Cửu Vĩ Yêu Hồ:** Mỗi khi Boss Cáo tung chiêu, toàn bộ đàn quái đang có mặt trên bản đồ (kể cả Boss hộ tống cũ) được tiếp thêm linh khí (**+20% tốc & +20% giáp/giảm sát thương trong 5s**) — ép người chơi phải **dọn gọn đàn quái trước** hoặc dồn Gõ mõ / Lân / Phụng để không bị vỡ trận.
- **Phác thảo tạo hình 3 mốc Boss mới:** xem tại `secret_bosses_preview.md`.

---

## 4. "Sự trợ giúp của thần linh" — Triệu hồi Tứ Linh trong trận

Trong Màn Ẩn Cuối, người chơi mở khoá **4 Linh Thú (Tứ Linh: Long – Lân – Quy – Phụng)** thông qua **Nhiệm vụ trong trận**. Hoàn thành nhiệm vụ nào → banner vàng kim báo *"Sự trợ giúp của thần linh: [Tên Linh Thú] đã ứng lời!"* và Ấn của vị đó sáng rực ở đáy màn hình, sẵn sàng kích hoạt lúc nguy cấp.

### Bảng Nhiệm vụ Mở khoá & Công dụng (Đã chốt)

| Linh Thú | Nhiệm vụ Mở khoá trong trận | Chi phí Triệu hồi | Công dụng Khi Kích hoạt |
|---|---|---|---|
| **🐢 Thần Kim Quy** | **Giữ Vững Đình Làng:** Vượt qua hết **Đợt 5** (kết thúc Trăng Thường) mà Đình vẫn còn **≥ 12 máu**. | **Miễn phí** *(1 lần/trận)* | Tạo khiên vàng **miễn sát thương cho Đình 8 giây**, hồi **+5 máu Đình** và **vá toàn bộ Luỹ tre** bị phá. |
| **🦁 Kỳ Lân** | **Chặn Đầu Tiền Phong:** Hạ gục **Boss Đợt 5** trước khi nó kịp chạm vào Đình làng. | **Miễn phí** *(1 lần/trận)* | Toàn bộ tháp **+45% tốc bắn & sát thương trong 6 giây**, làm quái quanh Đình choáng 2 giây. |
| **🔥 Phượng Hoàng** | **Lò Lửa Tinh Anh:** Nâng cấp ít nhất **3 công trình lên Cấp 3** (trong đó có tối thiểu **1 Lò ba ống bễ**). | **Miễn phí** *(1 lần/trận)* | Mưa lông vũ lửa thiêu đốt toàn bộ **quái bay & quái mặt đất**, **hồi sinh ngay toàn bộ Dân quân** và giảm hồi chiêu kỹ năng. |
| **🐉 Rồng Thần** | **Vượt Bốn Canh Huyết Nguyệt:** Vượt trọn vẹn **4 đợt Huyết Nguyệt (Đợt 11 → 14)** mà Đình mất tổng cộng **≤ 5 máu** *(mở khoá ở cuối Đợt 14, ngay trước Boss Cuối)*. | **Miễn phí** *(nếu hoàn thành nhiệm vụ)*<br>**Tốn Tre** *(dự kiến 200 Tre nếu tự thức tỉnh)* | Bay chéo toàn bản đồ kèm sấm sét: **sát thương lớn xuyên giáp toàn màn** + đẩy lùi toàn bộ quái thường. |

> [!IMPORTANT]
> **Cơ chế Dự phòng — Tuyệt Cảnh Cầu Long:**
> Nếu người chơi **không hoàn thành** nhiệm vụ của Rồng Thần ở cuối Đợt 14, Rồng Thần vẫn sẽ **tự thức tỉnh** khi **Boss Cuối Đợt 15 bước vào Pha 2** lúc Đình còn **≤ 10 máu**. Tuy nhiên, ở trạng thái tự thức tỉnh này, người chơi **không được dùng miễn phí** mà phải **trả bằng Tre** (dự kiến **200 Tre**) để triệu hồi!

---

## 5. Easter Egg Ẩn Cấp 2 — *"Tứ Linh Tụ Hội"* & *"Ấn Sơn Hà"* (3 tầng thưởng cân bằng)

Trong Màn Ẩn Cuối, việc chỉ mở được 1–3 linh thú là hoàn toàn bình thường (người chơi vẫn thắng được). Nhưng nếu hoàn thành trọn vẹn **cả 4 nhiệm vụ Tứ Linh trong cùng 1 ván** *(tính theo 4 nhiệm vụ đã hoàn thành, kể cả đã dùng lẻ Quy/Lân/Phụng trước đó, nhưng không tính trường hợp Long tự thức tỉnh tốn Tre)*, hệ thống **tự động kiểm tra ở cuối Đợt 14** và kích hoạt chuỗi Easter Egg **3 tầng** sau:

1. **Tầng 1 — Trong trận Đợt 15 (Tự động kích hoạt *"Tứ Linh Tụ Hội"* + ban *"Ấn Sơn Hà"* dùng 1 lần):**
   - **Tự động kích hoạt (không cần bấm):** Ngay đầu Đợt 15, 4 linh thú cùng xuất hiện tạo **bầu trời Nhật thực Đỏ–Vàng** (áp chế Huyết Nguyệt có chừng mực, **không xoá hẳn** để giữ trọn độ kịch tính):
     - Quái hộ tống Boss Đợt 15 bị áp chế Huyết Nguyệt trong **15 giây đầu**.
     - Boss Cuối Đợt 15 vẫn giữ **đủ 3 pha & toàn bộ kỹ năng**, chỉ giảm **15% tốc độ hồi chiêu kỹ năng** (và nhận trạng thái **"Chân Thân"** +10% máu để xứng tầm đại chiến).
     - Bùa lợi vừa tay: toàn bộ tháp **+15% sát thương lên Boss** và Đình hồi **+2 máu**.
   - **Lá bài giải nguy duy nhất — *"Ấn Sơn Hà"* (dùng đúng 1 lần ở Đợt 15):**
     - Khi đủ 4/4 Ấn, người chơi được trao thêm **1 lần dùng *"Ấn Sơn Hà"*** dành riêng cho Đợt 15 để **chủ động bấm giải vây lúc Đình sắp bị phá** (đóng ấn đỏ son đẩy lùi toàn bộ quái áp sát Đình, làm choáng quái thường, gián đoạn nhẹ Boss & vá lại một phần Luỹ tre bị vỡ).
     - **Triết lý cân bằng cốt lõi:** Ấn Sơn Hà chỉ **giải vây đúng 1 lần duy nhất** (dùng xong là mất hẳn, không kết liễu Boss). Nếu bày binh bố trận chưa đủ sắc hoặc dùng Ấn sai nhịp không hạ nổi Boss Cuối 3 Pha thì **vẫn có thể thua như bình thường** — chiến thắng vẫn thuộc về chiến thuật khôn ngoan của người chơi!
2. **Tầng 2 — Sau trận (True Ending & Dấu ấn vĩnh viễn):**
   - Mở khoá bức **Tranh Đông Hồ Bí Mật *"Tứ Linh Chầu Đình"*** kèm bài lục bát ẩn (hoàn toàn giấu kín trước khi đạt được).
   - Mái Đình làng trên **Menu chính & mọi màn chơi** vĩnh viễn có thêm **hoa văn / 4 lá cờ hội Tứ Linh vàng kim** bay phấp phới.
3. **Tầng 3 — Giá trị chơi lại (Chế độ Thưởng *"Hộ Pháp Tứ Linh"*):**
   - Mở khoá tuỳ chọn cho phép chọn **mang 1 Linh Thú yêu thích** (1 lần triệu hồi/trận) khi chơi lại các màn chiến dịch hoặc **Chế độ Vô tận ("Canh thâu")** — có công tắc bật/tắt gọn trước trận *(và đánh dấu nhỏ trên kỷ lục nếu có bật để giữ công bằng)*.

---

## 6. Phác thảo Đồ hoạ Tứ Linh (Đã tạo xem trước)
- Bộ 4 phác thảo Đông Hồ nền đêm vàng kim đã lưu tại `tulinh_preview.md` (chờ chốt đồng bộ viền/khung rồi nén `.webp` đưa vào `public/art/tulinh/` khi triển khai).

## 7. Phần thưởng Phá đảo Màn Ẩn Cuối (Thắng chuẩn)
- Cảnh kết ẩn: **Pháo hoa giấy Đông Hồ + đèn trời bay kín màn hình** + câu lục bát chúc mừng.
- Phần thưởng vĩnh viễn: **Skin Luỹ Tre Vàng Kim (Tre Ngà)** dùng cho mọi màn chơi + **Ấn Hộ Làng** phát sáng trên menu chính.
