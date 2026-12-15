# Kế hoạch thiết kế Sự kiện Tết: Phiên Chợ Tết Làng Trúc Nguyệt

- **Trạng thái:** Ý tưởng tạm lưu (**Backlog** — tạm hoãn code, ưu tiên hoàn thiện mạch game chính trước).
- **Ngày lưu:** 2026-12-15
- **Mục tiêu:** Đem lại không khí Tết dân gian Việt (hài nhẹ, ấm áp kiểu tranh Đông Hồ) kết hợp biến tấu chiến thuật mới mẻ: **chạy đua thời gian dọn sạch quái trước 12:00 Giao Thừa**.

---

## 1. Cốt truyện & Không khí (Tôn trọng văn hoá)

Tuân thủ nguyên tắc tại [story.md](../business/story.md) §8 (không đưa thần thánh được thờ thật vào làm phản diện/boss, không máu me, kết bằng hoà giải/rút lui vui vẻ):

- **Tình huống:** Ngày 28–30 Tết, dân làng Trúc Nguyệt mở **Phiên Chợ Tết** trước sân đình. Mùi bánh chưng, kẹo mứt thơm lừng đánh thức **Lão Niên** cùng bầy thú nghịch ngợm kéo xuống "ăn Tết sớm".
- **Nhân vật tham gia:**
  - **Cụ Từ:** Dựng **Cây Nêu** giữ sân đình, gióng chuông và trao Quẻ Xuân.
  - **Bé Sen & Trâu Mộng:** Quàng khăn đỏ mới, sẵn sàng húc đuổi quái.
  - **Anh Lực:** Dẫn đội dân quân mặc đồ **múa lân** canh chợ.
  - **Bá Lộc:** Mở sạp bán pháo/quất giá cao, nhưng thấy Lão Niên là ôm hòm tiền chạy trước.
  - **Cô Điệp:** In tặng 2 bức tranh Tết kèm lời đề lục bát khi hoàn thành sự kiện.
- **Cái kết:** Khi trống lân gióng lên và pháo Giao Thừa nổ rộn ràng đúng 00:00, Lão Niên giật mình cười khà khà, vẩy rụng **hoa đào & bao lì xì** khắp sân rồi chạy về núi hẹn năm sau.

---

## 2. Cơ chế trọng tâm: Đánh quái chạy đua trước 12:00 Giao Thừa

Thay vì chiến thuật thủ thành thuần tuý (bẻ luỹ thật dài để câu giờ), màn Giao Thừa buộc người chơi phải cân bằng giữa **uốn đường** và **dồn hoả lực hạ quái nhanh**.

### 2.1 Đồng hồ Canh Giao Thừa (`23:00 → 00:00`)
- Hiển thị trên HUD chạy liên tục từ **23:00** tới **00:00** (tương đương ~4–6 phút chơi thật).
- **Điều kiện thắng kép:** Giữ vững Sân Đình **VÀ** dọn sạch toàn bộ quái + Boss trước khi kim chạm **00:00** để kịp gióng chuông và châm giàn pháo hoa.
- **Phân hạng kết quả:**
  - **3 sao — *Đón Xuân Đúng Giờ* (xong trước 23:55):** Nổ pháo hoa Đông Hồ phủ sáng sân đình đúng 00:00, mưa lì xì, mở Quẻ Đại Cát.
  - **2 sao — *Kịp Phút Chót* (xong 23:55–23:59):** Thoại hài Anh Lực chạy hộc tốc châm ngòi pháo đúng giây cuối cùng.
  - **Quá 00:00 vẫn còn quái:**
    - *Dễ / Thường:* Vẫn cho đánh nốt để qua màn (**1 sao — *Đón Giao Thừa Muộn***, dân làng ăn bánh chưng nguội lúc 00:05).
    - *Ác mộng:* Hết giờ là **thua ngay** (*"Lỡ giờ Giao Thừa!"*).

### 2.2 Chiến thuật đua thời gian
- **Gọi đợt sớm = Tiết kiệm giờ + Thưởng Lì Xì (Tre):** Đồng hồ vẫn chạy trong thời gian nghỉ giữa các đợt; bấm gọi đợt sớm vừa giữ lại giây quý giá vừa nhận thêm Tre theo số giây rút ngắn.
- **Phễu sát thương thay vì mê cung kéo dài:** Người chơi phải tối ưu khúc cua gom quái vào vùng Lò rèn + Máy bắn đá + Trống đồng để dọn sạch nhanh nhất.
- **Nước rút phút cuối (`23:50 → 00:00`):** Tiếng trống hội dồn dập, đồng hồ đỏ son nhấp nháy, toàn bộ tháp nhận buff **"Hối Hả Đón Xuân"** (+15% tốc đánh).

### 2.3 Ba cột mốc việc làng trong trận
1. **23:00–23:20 — Giữ lửa Nồi Bánh Chưng:** Không để quái dập tắt bếp lửa; bánh chín đúng giờ giúp Dân quân & tháp nhận buff **"Ấm Bụng"**.
2. **23:20–23:40 — Dựng xong Cây Nêu:** Đạt mốc Tre hoặc hạ đủ số quái cướp bánh để dựng Cây Nêu giữa bản đồ → bật **vùng giảm giáp quái**.
3. **23:40–23:59 — Châm Ngòi Pháo Hoa (hạ Boss Lão Niên):** Khi Lão Niên bị đẩy lui trước 00:00, dây ngòi pháo cháy dọc đường về thẳng sân đình và kích nổ pháo hoa.

---

## 3. Cấu trúc 4 màn chơi ("Tứ Trụ Đón Xuân")

| Màn | Chủ đề | Điểm nhấn địa hình & lối chơi |
|---|---|---|
| **Tết 1** | **Phiên Chợ Hoa (28 Tết)** | Các sạp đào, mai, quất xếp thành lối nhỏ sẵn có; làm quen quái Tết & Bao Lì Xì. |
| **Tết 2** | **Bếp Bánh Chưng (Đêm 29)** | Có sẵn 2–3 ô **Nồi Bánh Chưng rực lửa**; tháp đặt cạnh nồi được tăng nhẹ sát thương / tốc đánh. |
| **Tết 3** | **Ngõ Cây Nêu (Chiều 30)** | Giữa bản đồ có **Cây Nêu** tạo vùng làm chậm & giảm giáp; khuyến khích uốn luỹ tre quanh Cây Nêu. |
| **Tết 4** | **Đêm Giao Thừa (Sân Đình)** | Áp dụng đầy đủ đồng hồ `23:00 → 00:00`, 3 cột mốc việc làng & Boss **Lão Niên** ở đợt cuối. |

---

## 4. Quái Tết, Boss & Biến cố (khớp dự kiến 7 ảnh Đông Hồ)

1. **Chuột Rước Bánh / Chuột Cắn Dây Pháo** *(cảm hứng "Đám cưới chuột")*:
   - Chạy nhanh, lách kẽ hở. Nếu chạm sân đình/giàn pháo làm **trừ 5 giây đồng hồ** (hoặc rơi nhẹ Tre/Lúa); khi bị hạ **rơi Bao Lì Xì (thưởng Tre)**.
2. **Lợn Ỉn Ham Ăn** *(cảm hứng "Lợn ăn cây ráy")*:
   - Máu dày, lăn tròn tăng tốc trên đoạn thẳng; gặp cua gắt hoặc **Bẫy Pháo Tép** sẽ chóng mặt mất đà.
3. **Đèn Lồng Bay** *(quái bay)*:
   - Bay vượt luỹ tre; khi bị Chòi cung nỏ bắn hạ sẽ **nổ thành chùm tia lửa**, gây sát thương lan nhẹ cho quái xung quanh.
4. **Boss: Lão Niên (2 pha):**
   - **Pha 1:** Gầm vang làm chậm/tắt tạm thời 1 tháp gần nhất (Trống đồng / Gõ mõ giải nhanh), tạo giáp câu giờ.
   - **Pha 2 (≤ 50% máu):** Chạy nhanh hơn, nhưng **sợ tiếng nổ & sắc đỏ** → nhận sát thương tăng mạnh từ **Lò rèn lửa**, **Bẫy Pháo Tép** và bị choáng lâu hơn bởi **Trống đồng**.
5. **Biến cố vui giữa trận — Xe Quất của Bá Lộc (`23:30`):**
   - Xe chở quất gãy bánh chặn tạm 1 nhánh đường trong 15 giây, hoặc cho mua **1 gói Pháo Cối** bằng Tre để quét bớt quái khi đang trễ giờ.

---

## 5. Cơ chế độc quyền mùa Tết & Tính năng giữ chân

- **Bẫy Pháo Tép (Event Trap):** Đặt trên đường; nổ *lách tách* 3 nhịp liên tiếp gây choáng ngắn, đẩy lùi nhẹ và khắc chế giáp Lão Niên.
- **Lộc Đầu Xuân (chọn 1 trong 3 Bao Lì Xì giữa các đợt):**
  - *Lộc Tre:* +35 Tre ngay lập tức.
  - *Bánh Chưng Ấm Bụng:* Hồi +2 máu đình.
  - *Trống Lân Rộn Ràng:* Toàn bộ tháp +15% tốc đánh trong 2 đợt tới.
- **Biến tấu kỹ năng & hình ảnh:** **Gõ mõ** đổi thành **Trống Lân**; **Gọi trâu** kèm pháo hoa & trâu Mộng đội hoa mai đỏ; hoa đào/mai rơi nhẹ (tôn trọng tuỳ chọn *Giảm hiệu ứng*).
- **Rút Quẻ Đầu Năm & Kỷ lục "Sớm Giao Thừa":**
  - Sau khi thắng, Cụ Từ tặng **thẻ Quẻ Xuân Đông Hồ** (2 câu thơ vui + chỉ số trận + kỷ lục hoàn thành sớm nhất, vd *"Dọn sạch quái lúc 23:44"*), thuận tiện chụp màn hình chia sẻ.
- **Biến thể tuỳ chọn (nếu mở rộng):** *"Hộ tống Đoàn Múa Lân về Đình"* — từ `23:45`, đoàn lân của Anh Lực đi từ cổng làng về sân đình; gặp quái trên đường phải dừng lại múa dọa quái nên người chơi phải dọn đường kịp trước 00:00.

---

## 6. Hai phương án phạm vi khi triển khai sau này

- **Phương án 1 — Bản Gọn (ra nhanh):** Trang trí Tết (bật/tắt được) + **1 màn đặc biệt "Đêm Giao Thừa"** (đồng hồ `23:00 → 00:00`, Cây Nêu, Bẫy Pháo Tép, Boss Lão Niên) + tính năng **Rút Quẻ Đầu Năm**.
- **Phương án 2 — Bản Đầy Đủ (Gói Chợ Tết):** Đủ **4 màn Tứ Trụ Đón Xuân**, 3 quái Tết + Boss Lão Niên, 2 tranh Đông Hồ, cơ chế Lộc Đầu Xuân, nút mở/khoá theo mùa trong màn Chọn màn và bộ **7 ảnh Đông Hồ** tại `public/art/events/tet/` (lazy-load).
