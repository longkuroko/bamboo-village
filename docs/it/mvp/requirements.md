# Requirement: Thủ Thành Làng Tre — MVP demo (web)

Tower defense 2D trên trình duyệt. Trưởng làng dùng tre để xây tháp, bẫy, luỹ tre, giữ **đình làng**
qua một đêm trăng tròn. Điểm khác biệt: bản sắc làng quê Việt và dân gian (thiết kế nguyên bản), và
**luỹ tre buộc quái đổi đường đi**. Code đặt ở `~/Projects/thu-thanh-lang-tre`.

Ngoài phạm vi: backend, bảng xếp hạng, đăng nhập, chế độ vô tận, cây kỹ năng vĩnh viễn, quảng cáo,
tài nguyên Lúa (xem Giả định).

## User story

1. Là người chơi, tôi muốn xây tháp, bẫy và luỹ tre để giữ đình qua từng đợt quái và được chấm sao
   theo máu đình còn lại, để có một trận thủ thành căng thẳng, mang chất làng quê Việt.
2. Là người chơi mới, tôi muốn có hướng dẫn ngắn ở màn 1 (bỏ qua được), để hiểu cách chơi và cơ chế
   luỹ tre mà không phải đọc tài liệu.
3. Là người chơi, tôi muốn tiến trình (màn đã mở, số sao) được lưu lại, để quay lại chơi tiếp.
4. Là chủ nhân, tôi muốn một bản demo chạy ngay trên trình duyệt với giao diện chỉn chu và nhất quán
   (không thô kiểu prototype), để trình diễn cho người khác mà họ không cần cài gì.
5. Là QA, tôi muốn có chế độ debug (FPS, mở khoá màn, thêm tre, sinh quái), để kiểm thử nhanh mọi
   tiêu chí, kể cả màn 3 và hiệu năng.

## Acceptance criteria

Số liệu cụ thể (giá, máu, tầm...) lấy theo mục **Đặc tả số liệu** bên dưới. QA kiểm tra hành vi đúng
theo bảng; giá trị trong bảng có thể chỉnh khi cân bằng mà không làm fail tiêu chí, miễn hành vi khớp
với bảng tại thời điểm test.

### A. Menu & tiến trình

- [ ] **MP-01** Mở trang → Menu chính hiển thị tên "Thủ Thành Làng Tre" (đủ dấu), các nút "Chơi", "Chọn màn", bật/tắt âm, "Xoá tiến trình".
- [ ] **MP-02** "Chơi" vào thẳng màn cao nhất đã mở khoá (lần đầu là Màn 1).
- [ ] **MP-03** Màn Chọn màn hiển thị 3 thẻ màn: số thứ tự, tên màn, 3 ô sao (tô theo số sao tốt nhất đã đạt), và nút quay lại Menu chính.
- [ ] **MP-04** Lần đầu chơi: chỉ Màn 1 mở; Màn 2, 3 hiển thị khoá (mờ + biểu tượng khoá); bấm vào không vào trận và hiện thông báo "Hoàn thành Màn X để mở khoá".
- [ ] **MP-05** Thắng màn N (≥1 sao) → màn N+1 mở khoá ngay (thấy ở Chọn màn và nút "Màn tiếp" dùng được).
- [ ] **MP-06** Số sao lưu là kết quả tốt nhất: chơi lại đạt ít sao hơn không làm giảm, đạt nhiều hơn thì cập nhật; thua không thay đổi gì.
- [ ] **MP-07** Tải lại trang hoặc đóng/mở lại trình duyệt: màn đã mở, số sao, trạng thái tắt tiếng, trạng thái đã xem hướng dẫn được giữ nguyên.
- [ ] **MP-08** Dữ liệu lưu ở localStorage key `thu-thanh-lang-tre:save:v1`. Nếu giá trị bị sửa thành dữ liệu hỏng (vd `abc`, JSON sai cấu trúc) → game vẫn khởi động bình thường với tiến trình mặc định, không có lỗi uncaught trong console.
- [ ] **MP-09** "Xoá tiến trình" hỏi xác nhận (hộp thoại tự vẽ, không dùng `confirm()`); xác nhận → về trạng thái lần đầu (chỉ Màn 1 mở, 0 sao, hướng dẫn sẽ hiện lại). Huỷ → không đổi gì.

### B. Gameplay lõi

- [ ] **GP-01** 3 màn có 3 bản đồ khác nhau (lưới 20×12 ô) đúng mô tả ở bảng Màn chơi: số cửa rừng, số đợt, tre khởi đầu.
- [ ] **GP-02** Vào màn → pha **Ban ngày**: không có quái, không giới hạn thời gian, tre = tre khởi đầu của màn, máu đình 20/20, HUD hiện "Đợt 0/N".
- [ ] **GP-03** Trong Ban ngày và khi đang chọn đặt luỹ, hiển thị đường đi dự kiến của quái mặt đất từ mỗi cửa rừng tới đình (nét chấm/mũi tên mờ), cập nhật ngay khi đặt/bán luỹ.
- [ ] **GP-04** Bấm "Bắt đầu đợt" → chuyển sang **Ban đêm** (chuyển cảnh sáng→tối ≤2s), quái đợt 1 xuất hiện từ cửa rừng theo danh sách đợt.
- [ ] **GP-05** Khi đợt hiện tại đã xuất hết quái và bản đồ không còn quái: +25 tre thưởng đợt, nút đợt chuyển thành "Gọi đợt sớm" kèm đếm ngược 15s; hết đếm ngược đợt kế tự bắt đầu.
- [ ] **GP-06** Bấm "Gọi đợt sớm" → đợt kế bắt đầu ngay, cộng thêm tre = số giây đếm ngược còn lại (làm tròn xuống), hiện chữ nổi "+X".
- [ ] **GP-07** Nút đợt hiển thị biểu tượng các loại quái của đợt kế (có nhãn "Boss" nếu đợt có boss).
- [ ] **GP-08** Xây, nâng cấp, bán được cả trong lúc đợt đang diễn ra.
- [ ] **GP-09** Hạ quái → cộng tre thưởng theo bảng ngay lập tức, kèm chữ nổi "+X" màu vàng tại chỗ quái chết.
- [ ] **GP-10** Quái tới đình → trừ máu đình theo bảng, quái biến mất, không thưởng tre; máu đình không hiển thị âm.
- [ ] **GP-11** Máu đình về 0 → mô phỏng dừng, màn Thua hiện trong ≤1s.
- [ ] **GP-12** Hết đợt cuối, không còn quái, máu đình >0 → chuyển cảnh **Bình minh** (≤3s) → màn Thắng. Sao: 3★ nếu máu ≥18/20, 2★ nếu ≥10, 1★ nếu ≥1.
- [ ] **GP-13** Tua nhanh x2 (nút hoặc phím F): mọi thứ trong mô phỏng (di chuyển, tốc đánh, đếm ngược, hồi chiêu, thời lượng buff/bỏng, chu kỳ đẻ của boss) nhanh gấp đôi; bấm lại về x1; nút hiển thị rõ trạng thái hiện tại.
- [ ] **GP-14** Tạm dừng (nút, phím Esc hoặc P): mọi chuyển động, đếm ngược, hồi chiêu dừng; lớp phủ Tạm dừng có "Tiếp tục", "Chơi lại", "Chọn màn", bật/tắt âm; không thao tác xây/bán được khi đang tạm dừng.
- [ ] **GP-15** Chuyển sang tab khác hoặc thu nhỏ cửa sổ khi đang Ban đêm → game tự tạm dừng (hiện lớp phủ Tạm dừng khi quay lại).
- [ ] **GP-16** "Chơi lại" (từ Tạm dừng/Thắng/Thua) → màn bắt đầu lại từ đầu: tre, máu đình, đợt, công trình, hồi chiêu đều reset.
- [ ] **GP-17** Lần đầu vào Màn 1 hiện hướng dẫn từng bước (làm nổi phần tử liên quan + ô chữ ngắn), tối thiểu: (1) chọn Chòi cung nỏ, (2) đặt lên ô Đất xây được tô sáng, (3) đặt Luỹ tre trên đường và quan sát đường đi dự kiến đổi, (4) bấm Bắt đầu đợt, (5) giới thiệu nút Gõ mõ và Tua nhanh. Bước chuyển tiếp khi người chơi làm đúng thao tác (bước chỉ giới thiệu thì có nút "Tiếp").
- [ ] **GP-18** Mọi bước hướng dẫn có nút "Bỏ qua"; bỏ qua hoặc hoàn thành → lưu đã xem, lần sau vào Màn 1 không hiện lại.

### C. Tháp, bẫy, luỹ tre

- [ ] **TB-01** Thanh xây dựng có 7 mục: 4 tháp, 2 bẫy, Luỹ tre; mỗi mục có biểu tượng vẽ riêng và giá tre.
- [ ] **TB-02** Rê chuột (máy tính) hoặc chạm chọn (cảm ứng) một mục → tooltip: tên, mô tả 1 câu, giá, chỉ số chính (dame, tầm, tốc đánh hoặc hiệu ứng), loại mục tiêu (đất / bay).
- [ ] **TB-03** Không đủ tre → mục bị làm mờ, giá chữ đỏ, không chọn được; bấm vào hiện thông báo ngắn "Không đủ tre".
- [ ] **TB-04** Khi đang chọn mục: bóng mờ công trình đi theo ô dưới con trỏ; ô hợp lệ viền xanh, ô không hợp lệ viền đỏ; với tháp hiển thị vòng tầm bắn (trống đồng: vòng buff).
- [ ] **TB-05** Quy tắc ô: tháp chỉ đặt trên ô **Đất xây**; bẫy và luỹ chỉ đặt trên ô **Đường**; không đặt lên ô Cản, ô đình, ô cửa rừng, ô đã có công trình (mỗi ô tối đa 1 công trình).
- [ ] **TB-06** Đặt hợp lệ → trừ đúng giá, công trình xuất hiện ngay, thoát chế độ đặt. Chuột phải hoặc Esc khi đang chọn → huỷ chọn (không mở Tạm dừng).
- [ ] **TB-07** Bấm vào công trình đã xây → bảng thông tin: tên, cấp (1/2), chỉ số hiện tại, chỉ số cấp sau, giá nâng cấp, giá bán, vòng tầm. Bấm ra ngoài hoặc Esc → đóng. Bẫy/luỹ hiện độ bền/máu còn lại và nút bán (không có nâng cấp).
- [ ] **TB-08** Nâng cấp khi đủ tre → trừ đúng giá, tháp lên cấp 2 với chỉ số đúng bảng và hình ảnh khác biệt thấy rõ (thêm chi tiết/cờ/màu). Cấp 2 là tối đa: nút hiện "Tối đa" và bị vô hiệu.
- [ ] **TB-09** Bán: hoàn 60% tổng tre đã chi cho công trình đó (giá + nâng cấp, làm tròn xuống); bán trong Ban ngày trước đợt 1 hoàn 100%. Ô trở lại trống.
- [ ] **TB-10** Chòi cung nỏ bắn mũi tên đơn mục tiêu, đánh được cả quái mặt đất và Ma trơi.
- [ ] **TB-11** Máy bắn đá chỉ nhắm quái mặt đất; đạn bay vòng cung tới vị trí mục tiêu lúc bắn, nổ gây dame cho mọi quái mặt đất trong bán kính lan; có hiệu ứng nổ/bụi.
- [ ] **TB-12** Chòi trống đồng không tấn công; tháp tấn công có tâm nằm trong bán kính buff được tăng tốc đánh theo bảng và có dấu hiệu thị giác đang được buff. Nhiều trống không cộng dồn (lấy mức cao nhất).
- [ ] **TB-13** Lò rèn lửa: mỗi nhịp gây dame cho mọi quái mặt đất trong tầm và gây Bỏng (dame theo giây trong 3s; trúng lại thì làm mới thời gian, không cộng dồn); quái đang bỏng có hiệu ứng lửa nhỏ.
- [ ] **TB-14** Cung nỏ và máy bắn đá ưu tiên mục tiêu trong tầm đã đi xa nhất trên đường (gần đình nhất).
- [ ] **TB-15** Cọc nhọn: mỗi lần một quái mặt đất bước vào ô → gây dame theo bảng, trừ 1 độ bền; độ bền 0 → cọc gãy và biến mất.
- [ ] **TB-16** Hố chông: quái mặt đất đầu tiên bước vào → kích hoạt rồi biến mất; quái nhỏ (Chuột đồng, Rắn con) chết ngay; quái khác nhận dame theo bảng (bỏ qua giáp).
- [ ] **TB-17** Ma trơi không kích hoạt bẫy và không bị luỹ cản.
- [ ] **TB-18** Luỹ tre chặn quái mặt đất, có máu theo bảng, thanh máu hiện khi bị đánh; máu về 0 → luỹ đổ (hoạt ảnh), ô trở lại thành Đường trống.
- [ ] **TB-19** Quy tắc không chặn kín: khi xem trước/đặt luỹ, game coi mọi luỹ là tường; nếu từ bất kỳ cửa rừng nào không còn lối tới đình → không cho đặt (bóng mờ đỏ) và hiện "Phải chừa ít nhất một lối về đình". Không cho đặt luỹ lên ô đang có quái.
- [ ] **TB-20** Khi luỹ được đặt, bán hoặc đổ → mọi quái mặt đất tính lại đường từ vị trí hiện tại ngay trong tick đó; không quái nào đi vào ô luỹ còn máu, không quái nào đi vào ô Cản.
- [ ] **TB-21** Quái chọn đường theo chi phí (mục Quy tắc tìm đường). Kiểm tra trên Màn 1: đặt 1 luỹ (máu đầy) chặn đường chính để quái phải đi vòng xa hơn 6–10 ô → Chuột đồng và Thằn lằn đá đi vòng; Cọp rừng đi thẳng, đứng lại phá luỹ rồi đi tiếp.
- [ ] **TB-22** Quái đang phá luỹ đứng ở ô kề luỹ, có hoạt ảnh tấn công; luỹ mất máu đúng tốc phá luỹ của quái đó.

### D. Quái & boss

- [ ] **QB-01** Chuột đồng, Ma trơi, Cọp rừng, Thằn lằn đá, Thuồng luồng con, Rắn con có hình vẽ riêng, phân biệt được bằng hình dáng (không chỉ khác màu); chỉ số đúng bảng (đã nhân hệ số máu của màn).
- [ ] **QB-02** Thanh máu nhỏ trên đầu quái chỉ hiện khi máu < tối đa; quái trúng đòn chớp sáng ngắn.
- [ ] **QB-03** Chuột đồng ra theo đàn (cách nhau 0.5s), nhanh, máu thấp.
- [ ] **QB-04** Ma trơi bay đường thẳng từ cửa rừng tới đình, bỏ qua địa hình/bẫy/luỹ; chỉ Chòi cung nỏ đánh trúng được; vẽ dạng đốm lửa xanh lơ lửng, phát sáng.
- [ ] **QB-05** Cọp rừng máu cao, phá luỹ nhanh (tốc phá theo bảng).
- [ ] **QB-06** Thằn lằn đá có giáp phẳng: mỗi đòn bị trừ 6 dame (tối thiểu 1); miễn Bỏng (không nhận dame bỏng, không hiện hiệu ứng bỏng; dame trực tiếp của Lò rèn vẫn tính sau giáp).
- [ ] **QB-07** Boss Thuồng luồng con chỉ xuất hiện ở Màn 3, đợt 8: khi xuất hiện có thông báo tên boss và thanh máu lớn ở đỉnh màn hình; cứ 6s đẻ 2 Rắn con tại chỗ; khi chết đẻ 4 Rắn con; tới đình trừ 10 máu.
- [ ] **QB-08** Rắn con sinh ra tự tìm đường từ vị trí sinh tới đình theo cùng quy tắc tìm đường.
- [ ] **QB-09** Quái không va chạm nhau (không kẹt đường); quái chết có hoạt ảnh biến mất ≤0.5s và không còn bị nhắm bắn.

### E. Kỹ năng "Gõ mõ báo động"

- [ ] **KN-01** Nút Gõ mõ trên HUD (biểu tượng mõ, phím tắt Q); chỉ dùng được trong Ban đêm; sẵn sàng ngay khi đợt 1 bắt đầu.
- [ ] **KN-02** Kích hoạt → mọi tháp tấn công +50% tốc đánh trong 10s (cộng với buff trống: tốc thực = tốc gốc × (1 + buff trống + 0.5)); có hiệu ứng thị giác lan từ đình và trên các tháp (+ tiếng mõ nếu có âm thanh).
- [ ] **KN-03** Hồi chiêu 45s tính từ lúc kích hoạt; nút hiển thị lớp quạt hồi chiêu + số giây còn lại; bấm khi đang hồi không có tác dụng.
- [ ] **KN-04** Thời lượng hiệu lực và hồi chiêu dừng khi tạm dừng, chạy gấp đôi khi tua x2.

### F. UI/UX & hình ảnh

- [ ] **UI-01** HUD trong trận luôn hiển thị: máu đình (biểu tượng + "x/20"), tre, "Đợt x/N", nút đợt, tua nhanh, tạm dừng, Gõ mõ, thanh xây dựng; không che đình và cửa rừng.
- [ ] **UI-02** Dùng thống nhất bảng màu ở mục Giả định cho cả UI HTML và canvas; mọi sprite (tháp, bẫy, luỹ, quái, đình) có viền đậm màu mực; nền có vân giấy dó nhẹ. Không có hình khối trơn kiểu placeholder (ô vuông/tròn đơn sắc) đại diện cho tháp hay quái.
- [ ] **UI-03** Không có nút/ô điều khiển mang style mặc định của trình duyệt; mọi nút có trạng thái hover, nhấn, vô hiệu.
- [ ] **UI-04** Font hỗ trợ tiếng Việt được đóng gói kèm (không tải từ CDN); toàn bộ chữ hiển thị là tiếng Việt có dấu đúng, không lỗi glyph.
- [ ] **UI-05** Ban ngày ánh sáng ấm; Ban đêm phủ xanh ánh trăng, có trăng tròn, đèn lồng phát sáng quanh mỗi tháp; Bình minh chuyển sắc cam hồng. Chuyển cảnh mượt, không nháy giật.
- [ ] **UI-06** Đình làng vẽ chi tiết (mái cong, đầu đao); rung nhẹ và chớp đỏ khi bị trừ máu.
- [ ] **UI-07** Tháp có hoạt ảnh bắn (cung nỏ/lò rèn quay về phía mục tiêu); quái có hoạt ảnh di chuyển (tối thiểu nhún/lắc), quay theo hướng đi.
- [ ] **UI-08** Chuyển giữa các màn hình (Menu, Chọn màn, Trận, Thắng/Thua) có hiệu ứng mờ dần ≤400ms.
- [ ] **UI-09** Màn Thắng: sao hiện lần lượt có hoạt ảnh, hiện máu đình còn lại, nút "Chơi lại", "Màn tiếp" (ở Màn 3 thay bằng "Về menu"), "Chọn màn". Màn Thua: thông điệp, "Chơi lại", "Chọn màn".
- [ ] **UI-10** Máy tính ≥1280×720: bản đồ hiện đủ, không thanh cuộn; canvas co giãn giữ tỉ lệ và nét trên màn Retina (xử lý devicePixelRatio).
- [ ] **UI-11** Điện thoại ngang (vd 844×390) và tablet: các phần HUD không chồng lên nhau, mọi nút chạm ≥40×40 px CSS; chơi hết Màn 1 bằng chạm được (chọn, đặt, nâng cấp, bán, kỹ năng, tua nhanh). Màn hình dọc → hiện lớp "Xoay ngang màn hình để chơi".
- [ ] **UI-12** Trên cảm ứng: chạm liên tục không gây bôi đen chữ, zoom, cuộn trang hay menu ngữ cảnh.
- [ ] **UI-13** (Nếu có âm thanh) Nút bật/tắt ở Menu chính và Tạm dừng, trạng thái được lưu; âm thanh chỉ phát sau tương tác đầu tiên; tắt tiếng → im ngay lập tức, kể cả nhạc nền.

### G. Kỹ thuật & hiệu năng

- [ ] **KT-01** Trong `~/Projects/thu-thanh-lang-tre`: `npm install` rồi `npm run build` thành công, không lỗi TypeScript (`strict: true`).
- [ ] **KT-02** `npm run dev` chạy được; `dist/` chạy đầy đủ khi host tĩnh (`npm run preview` hoặc server tĩnh bất kỳ), kể cả khi đặt dưới đường dẫn con (vd `/demo/`).
- [ ] **KT-03** Không có lỗi hay cảnh báo trong console khi chơi hết Màn 1–3 (cả thắng lẫn thua) trên Chrome và Safari bản mới nhất trên macOS.
- [ ] **KT-04** Thêm `?debug=1` vào URL → hiện FPS và bảng debug: mở khoá mọi màn, +500 tre, sinh 50 Chuột đồng, hạ toàn bộ quái hiện có. Không có tham số thì không hiện gì liên quan debug.
- [ ] **KT-05** Chrome trên máy tính phổ thông (vd MacBook Air M1 hoặc laptop Core i5 đời gần): 50 quái + 15 tháp đang bắn trên màn hình → FPS trung bình ≥55 trong 30s (đo bằng FPS debug).
- [ ] **KT-06** Logic chạy bước thời gian cố định (60 tick/s), tách khỏi tốc độ khung hình; quay lại từ tab nền không làm quái nhảy cóc hay xuyên qua luỹ.
- [ ] **KT-07** Không có request mạng ra ngoài (không CDN, không analytics); tổng dung lượng `dist/` ≤3 MB; từ lúc mở trang tới Menu chính ≤3s khi host local.
- [ ] **KT-08** Toàn bộ số liệu cân bằng (tháp, bẫy, quái, đợt, bản đồ) nằm trong file dữ liệu riêng (vd `src/data/`), chỉnh số không cần sửa logic.
- [ ] **KT-09** Có `README.md`: phiên bản Node yêu cầu, lệnh cài/chạy/build, cách dùng `?debug=1`.

## Đặc tả số liệu (khởi điểm — sẽ chỉnh khi test cân bằng)

Đơn vị: tầm/bán kính tính bằng ô (từ tâm tới tâm), tốc độ quái bằng ô/giây, tốc đánh bằng phát/giây.

### Tháp (Cấp 1 → Cấp 2)

| Tháp | Giá | Nâng cấp | Dame | Tầm | Tốc đánh | Mục tiêu | Ghi chú |
|---|---|---|---|---|---|---|---|
| Chòi cung nỏ | 50 | 60 | 10 → 16 | 3.5 → 4.0 | 1.25 → 1.6 | đất + bay | đơn mục tiêu |
| Máy bắn đá | 90 | 100 | 30 → 50 | 4.5 → 5.0 | 0.4 → 0.5 | đất | lan bán kính 1.0 → 1.2, đạn bay ~0.6s |
| Chòi trống đồng | 70 | 80 | — | buff 2.0 → 2.5 | — | — | +25% → +40% tốc đánh tháp trong vùng |
| Lò rèn lửa | 80 | 90 | 6 → 9 mỗi nhịp | 2.0 → 2.5 | 2 nhịp/s | đất (vùng tròn) | Bỏng 4 → 6 dame/s trong 3s |

### Bẫy & luỹ (không nâng cấp)

| Công trình | Giá | Thông số |
|---|---|---|
| Cọc nhọn | 30 | 15 dame mỗi lần quái bước vào; độ bền 8 lần |
| Hố chông | 40 | 1 lần; giết ngay quái nhỏ; quái khác nhận 120 dame (bỏ qua giáp) |
| Luỹ tre | 20 | máu 150; chỉ đặt trên Đường |

### Quái (máu cơ bản, nhân hệ số máu của màn trừ Boss và Rắn con)

| Quái | Máu | Giáp | Tốc | Thưởng tre | Trừ máu đình | Phá luỹ (máu/s) | Đặc tính |
|---|---|---|---|---|---|---|---|
| Chuột đồng khổng lồ | 30 | 0 | 1.6 | 3 | 1 | 5 | quái nhỏ, ra theo đàn |
| Ma trơi | 45 | 0 | 1.1 | 5 | 1 | — | bay thẳng, bỏ qua bẫy/luỹ |
| Cọp rừng | 220 | 0 | 0.9 | 12 | 3 | 40 | phá luỹ nhanh |
| Thằn lằn đá | 160 | 6 | 0.7 | 10 | 2 | 10 | miễn Bỏng |
| Thuồng luồng con (boss) | 2500 | 3 | 0.45 | 150 | 10 | 60 | đẻ 2 Rắn con/6s, chết đẻ 4 |
| Rắn con | 20 | 0 | 1.4 | 1 | 1 | 5 | quái nhỏ |

### Màn chơi

| Màn | Tên | Cửa rừng | Số đợt | Tre đầu | Hệ số máu | Bản đồ |
|---|---|---|---|---|---|---|
| 1 | Bờ ruộng đầu làng | 1 | 5 | 200 | ×1.0 | 1 đường chính + 1 nhánh vòng qua bờ ruộng dài hơn 6–10 ô (để dạy luỹ tre) |
| 2 | Bến sông | 2 | 7 | 250 | ×1.2 | 2 nhánh nhập nhau trước đình, có ≥2 vòng tránh |
| 3 | Gò đình | 2 | 8 | 300 | ×1.4 | mạng đường nhiều ngã rẽ; boss ở đợt 8 |

Máu đình: 20 ở mọi màn. Thưởng cuối đợt: +25 tre. Đếm ngược giữa các đợt: 15s.

### Danh sách đợt

Quái ra theo thứ tự liệt kê. Khoảng cách xuất: Chuột 0.5s, Ma trơi 1.0s, Cọp/Thằn lằn 1.5s. Màn có 2
cửa: quái chia luân phiên giữa hai cửa.

| Đợt | Màn 1 | Màn 2 | Màn 3 |
|---|---|---|---|
| 1 | 8 Chuột | 12 Chuột | 15 Chuột |
| 2 | 12 Chuột | 8 Chuột + 3 Thằn lằn | 10 Chuột + 6 Thằn lằn |
| 3 | 10 Chuột + 4 Ma trơi | 10 Chuột + 8 Ma trơi | 12 Ma trơi + 4 Cọp |
| 4 | 12 Chuột + 2 Cọp | 10 Chuột + 4 Cọp | 25 Chuột + 4 Thằn lằn |
| 5 | 15 Chuột + 6 Ma trơi + 3 Cọp | 5 Thằn lằn + 8 Ma trơi | 10 Ma trơi + 6 Cọp |
| 6 | — | 20 Chuột + 4 Cọp | 15 Chuột + 8 Thằn lằn + 6 Cọp |
| 7 | — | 10 Ma trơi + 6 Thằn lằn + 5 Cọp | 30 Chuột + 12 Ma trơi |
| 8 | — | — | Boss + 10 Chuột + 4 Cọp |

### Quy tắc tìm đường (luỹ tre)

- Bản đồ lưới 20×12, 3 loại ô: **Đường** (quái đất đi được; đặt bẫy/luỹ), **Đất xây** (đặt tháp;
  quái không đi), **Cản** (ao, ruộng nước, nhà, cây — không đặt gì, không đi qua). Quái đất đi 4 hướng.
- Chi phí đi qua ô Đường = 1. Chi phí đi qua ô Luỹ = 1 + (máu luỹ hiện tại ÷ tốc phá luỹ của quái) ×
  tốc độ quái. Quái chọn đường tổng chi phí nhỏ nhất (A*/Dijkstra); bằng nhau thì ưu tiên đường
  không phá luỹ. Ví dụ với luỹ máu đầy: Chuột ≈ 49, Thằn lằn ≈ 11.5, Cọp ≈ 4.4, Boss ≈ 2.1.
- Nếu đường đã chọn đi qua luỹ: quái dừng ở ô kề, phá tới khi luỹ đổ rồi đi tiếp.
- Kiểm tra "không chặn kín" (TB-19) dùng BFS coi luỹ là tường, độc lập với chi phí trên.
- Tính lại đường khi luỹ đặt/bán/đổ. Ma trơi không dùng lưới, bay thẳng tới đình.
- Tháp và bẫy không ảnh hưởng đường đi.

## Giả định

- **Kỹ thuật:** Vite + TypeScript (strict), Canvas 2D cho phần chơi, HTML/CSS cho menu/HUD/bảng
  thông tin; lưới ô vuông + A*/Dijkstra có trọng số; build ra `dist/` tĩnh với `base: './'`. Không
  dùng game engine nặng; được dùng thư viện nhỏ nếu cần (vd font đóng gói qua `@fontsource`).
- **Đồ hoạ:** không có asset ảnh; mọi hình vẽ bằng code (Canvas path / SVG inline), có thể vẽ sẵn ra
  canvas phụ khi khởi động để tăng hiệu năng. Phong cách cảm hứng tranh Đông Hồ, nhìn từ trên xuống
  (cho phép hơi nghiêng 3/4 để tháp/đình dễ nhận diện). Thiết kế nguyên bản, không sao chép game nào.
- **Bảng màu gợi ý:** giấy dó `#F2E3C6`, mực `#2A1F17`, đỏ son `#B33A2B`, vàng nghệ `#E3A72F`,
  xanh lá mạ `#6E8B3D`, chàm `#2F4B6E`, ánh trăng `#A9C6E8`. Viền sprite 2–3px màu mực.
- **Font:** một font sans/serif hỗ trợ đầy đủ tiếng Việt (vd Be Vietnam Pro hoặc Lora), đóng gói kèm.
- **Tài nguyên:** MVP chỉ dùng một tài nguyên trong trận là **Tre**; Lúa để vòng sau (giảm độ phức tạp
  UI và cân bằng).
- **Nâng cấp:** mỗi tháp tối đa 2 cấp; bẫy và luỹ không nâng cấp, không sửa luỹ.
- **Quái chỉ tấn công luỹ chắn đường và đình**, không tấn công tháp. Quái không va chạm nhau.
- **Xây giữa trận** được phép; **không** xây khi đang tạm dừng.
- **Bắt đầu mỗi đêm:** đợt 1 chỉ bắt đầu khi người chơi bấm (Ban ngày không giới hạn thời gian); các
  đợt sau tự bắt đầu sau 15s, gọi sớm được thưởng tre. Không chồng đợt (đợt kế chỉ tới sau khi bản
  đồ sạch quái).
- **Sao** tính theo máu đình còn lại: ≥18 → 3★, ≥10 → 2★, ≥1 → 1★. Màn sau mở khi thắng màn trước.
- **Hướng dẫn** chỉ ở Màn 1, chỉ tự hiện lần đầu; xem lại bằng cách "Xoá tiến trình" (không làm nút
  xem lại riêng).
- **Âm thanh** (không bắt buộc): nếu làm thì tổng hợp bằng Web Audio, không dùng file âm thanh.
- **Trình duyệt mục tiêu:** Chrome và Safari bản mới nhất trên macOS là bắt buộc; mobile chỉ yêu cầu
  không vỡ bố cục nặng và chơi được bằng chạm ở chế độ ngang (iOS Safari / Chrome Android).
- **Tương tác cảm ứng:** chạm mục trên thanh xây dựng = chọn + hiện tooltip; chạm ô hợp lệ = đặt
  ngay; chạm công trình = mở bảng thông tin.
- **Chế độ debug** (`?debug=1`) là phần của bản demo để QA kiểm thử, không hiện với người chơi thường.
- Số liệu ở mục Đặc tả số liệu là **khởi điểm**; DEV/QA được chỉnh khi chơi thử, ghi thay đổi vào
  `status.md`. Mục tiêu cảm nhận: Màn 1 thắng 3★ dễ với người mới; Màn 3 cần dùng luỹ và kỹ năng hợp
  lý mới đạt 3★.

