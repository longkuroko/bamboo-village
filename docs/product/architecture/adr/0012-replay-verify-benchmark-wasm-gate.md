# ADR-0012: Đo bắt buộc chi phí xác minh replay trên Worker; ngưỡng giữ TypeScript hay port phần nóng sang Rust/WASM
- Trạng thái: Đề xuất
- Ngày: 2026-12-11
- Áp dụng từ: cuối A1b, trước khi mở A2 (bản nâng cấp hệ thống sau v1.0); đo lại mỗi lần tăng `SIM_VERSION`
- Quan hệ: **bổ sung** ADR-0003 (mục "Khi nào xem lại") và ADR-0008 — không thay thế quyết định nào

## Bối cảnh
ADR-0003 chọn `game-core` TypeScript tất định dùng chung client + server; ADR-0008 chạy lại replay trên Worker để
chấm điểm BXH. Câu hỏi mở: TS có đủ nhanh để xác minh rẻ không, và khi nào đáng port sang Rust/WASM. Đề xuất ban đầu
từ PM: ngưỡng ~50 ms CPU cho một lần chạy lại trận 10 phút.

Số đo sơ bộ trên mã MVP (11/12/2026, Apple M4, Node 24, headless, chi tiết `../algorithms.md` §1):
| Số quái sống (30 tháp cấp 2) | 30 | 100 | 200 | 500 |
|---|---|---|---|---|
| Trận 10 phút = 36.000 tick | 0,20 s | 0,46 s | 0,85 s | 2,6 s |
| µs/tick | ~5,5 | ~13 | ~24 | ~72 |

Tìm đường **không** phải điểm nóng: tính lại cả 5 flow field mất 25 µs, chỉ xảy ra khi luỹ đổi. Điểm nóng là vòng
cập nhật quái/tháp/đạn (O(tháp × quái)), xoá bằng `splice`, và Fx chạy trong sim (25–40% CPU tick).

**Đánh giá ngưỡng 50 ms:** 50 ms / 36.000 tick = **1,4 µs/tick** — thấp hơn ~4× so với mã MVP ở tải nhẹ nhất (30
quái), ~17× ở 200 quái. Port WASM cho loại mã này thường nhanh hơn V8 JIT khoảng 1,5–3× [GĐ] → kể cả port toàn bộ
cũng không đạt. Áp ngưỡng này sẽ kích hoạt port ngay mà vẫn không qua được ngưỡng → không dùng làm điều kiện quyết định.

Ràng buộc thật của việc xác minh:
- Trần CPU mỗi lần gọi Worker/consumer Queue (mặc định ~30 s, cấu hình được tới vài phút [KC]) — cần biên an toàn lớn.
- Chi phí CPU Workers (~0,02 USD/triệu CPU-ms sau phần miễn phí [KC]) — ở S2 ước tính ~8–9 USD/tháng (`../algorithms.md` §3.11).
- Độ trễ "chờ xác minh" lúc reset Lệnh làng (thông lượng = số consumer ÷ CPU/lần).
- Phía client: tick 500 quái phải ≤ 1,3 ms trên Android P0 (`../algorithms.md` §2) — cùng mã `game-core`.

## Các phương án
| | A. Giữ TS, không đo | B. Port toàn bộ `game-core` sang Rust/WASM ngay | **C. Đo theo quy trình → tối ưu TS → port phần nóng nếu vẫn vượt** | D. Đo, dùng ngưỡng 50 ms/lần |
|---|---|---|---|---|
| Công sức | 0 | Rất cao (viết lại, 2 ngôn ngữ, agent AI sửa khó) | Thấp (đo) + chỉ trả khi cần | Như C nhưng chắc chắn kích hoạt port |
| Rủi ro | Không biết khi nào vượt trần CPU | Hai bản luật lệch nhau trong lúc chuyển | Thấp | Port mà vẫn không đạt ngưỡng |
| Dựa trên số đo | Không | Không | Có | Có, nhưng ngưỡng không gắn ràng buộc thật |

## Quyết định
Chọn **C**.

**1. Bước đo bắt buộc** (hercules thực hiện, draco kiểm lại, andromeda đọc kết quả; cuối A1b, trước khi mở A2):
1. **Bộ replay chuẩn** (sinh bằng bot §3.8 với seed cố định, lưu trong `packages/game-core/bench/replays/`):
   5 trận chiến dịch (5–8 phút), 5 Lệnh làng điển hình (~10 phút), 5 Vô tận tới đợt 40 (~30 phút),
   2 Vô tận "nặng" giữ 200 quái và 2 giữ 500 quái.
2. **Chạy trên Worker staging thật** (không chỉ `wrangler dev`): consumer `verify-bench` chạy `game-core` headless,
   mỗi replay 30 lần (lần đầu tách riêng để thấy chi phí khởi động isolate). Lấy CPU time từ Workers Logs/Tail [KC].
3. **Chạy cùng bộ trên Node ở CI** để có hệ số quy đổi Worker/CI; từ đó CI cảnh báo hồi quy > 20% mỗi PR mà không cần
   Worker.
4. **Chỉ số chính `T10`** = CPU ms p95 trên Worker, **chuẩn hoá về 10 phút trận** (36.000 tick), báo riêng cho nhóm
   "Lệnh làng điển hình" và "Vô tận nặng 200 quái". Kèm µs/tick, bộ nhớ đỉnh (đo bằng Node `--max-old-space-size=128`
   cho cùng bộ), kích thước replay.
5. Ghi kết quả vào mục "Kết quả đo" dưới đây (bổ sung, có ngày) và cập nhật bảng §2 trong `../algorithms.md`.

**2. Ngưỡng quyết định** [GĐ — xét lại sau lần đo đầu]:
| Mức | Điều kiện | Hành động |
|---|---|---|
| Xanh | `T10` ≤ **1.500 ms** ở cả hai nhóm | Giữ TypeScript. Không port. |
| Vàng | 1.500 < `T10` ≤ 5.000 ms | Tối ưu trong TS trước: headless thật (không Fx), pool SoA + nén ổn định, cache buff trống, lưới ô + danh sách ô phủ (`../algorithms.md` §3.3–3.4) — kỳ vọng 2–4× [GĐ]. Đo lại. |
| Đỏ | Sau tối ưu TS vẫn: `T10` > **5.000 ms**, **hoặc** p99 của replay dài nhất > 30% trần `cpu_ms` đã cấu hình, **hoặc** CPU xác minh > 30% chi phí Workers (ADR-0008), **hoặc** tick 500 quái > 1,3 ms trên Android P0 | Port **chỉ phần nóng** sang Rust/WASM (điều kiện ở mục 3). |

Lấy 1.500 ms vì: ~5% trần CPU mặc định [KC], chi phí xác minh ở S2 ~2–4% hạ tầng, và 5 consumer song song vẫn xử lý
~12k lần/giờ. Lấy 5.000 ms vì: vẫn < 20% trần mặc định nhưng thông lượng giảm còn ~3,6k lần/giờ — sát đỉnh reset Lệnh
làng ở S2.

**3. Nếu phải port — phạm vi và điều kiện:**
- "Phần nóng" = vòng cập nhật mỗi tick: di chuyển quái, chọn mục tiêu, đạn, áp sát thương — chạy trực tiếp trên khối
  SoA trong bộ nhớ tuyến tính WASM (vì vậy A1b phải dùng bố cục SoA, `../algorithms.md` §3.4). **Không** port riêng
  tìm đường (25 µs/lần, hiếm — không có lợi). Lệnh, sinh đợt, kinh tế, sự kiện vẫn ở TS.
- Client và server chạy **cùng một gói WASM** — không để client TS còn server WASM (hai bản luật).
- Bản TS giữ làm **bản tham chiếu** ít nhất một `SIM_VERSION`: toàn bộ bộ replay chuẩn phải cho cùng `stateHash` giữa
  TS và WASM (yêu cầu fixed-point đã làm ở A1b; WASM không có FMA tự động).
- Ngân sách kích thước: WASM ≤ 150 KB gzip [GĐ]; không tăng thời gian tải menu quá 3 s p75.

## Hệ quả
- Tốt: quyết định port dựa trên số đo và ràng buộc thật (trần CPU, chi phí, thông lượng, khung hình); tránh viết lại
  sớm; bộ replay chuẩn dùng lại cho test hồi quy hiệu năng và tất định.
- Xấu: thêm ~1–2 ngày công ở cuối A1b để dựng bộ replay + consumer benchmark [GĐ]; ngưỡng đầu là giả định.
- Việc phải làm: consumer `verify-bench` ở staging; script `bench:sim` trên CI; cột CPU ms/lần xác minh (p50/p95) trong
  giám sát A2 (`../operations.md` §4); bố cục SoA ở A1b.

## Khi nào xem lại
- Mỗi lần tăng `SIM_VERSION` hoặc thêm quái/tháp có cơ chế mới: chạy lại bước đo; `T10` tăng > 20% → ghi lý do.
- Cloudflare đổi giá CPU hoặc trần `cpu_ms` [KC]; hoặc xác minh chuyển khỏi Workers (container, lối thoát ADR-0005) →
  tính lại ngưỡng theo nền tảng mới.
- Sau 30 ngày chạy A2: dùng CPU thật trên production thay cho số đo staging.

## Kết quả đo
| Ngày | `SIM_VERSION` | Nhóm | `T10` p50 / p95 (ms) | µs/tick | Bộ nhớ đỉnh | Mức |
|---|---|---|---|---|---|---|
| 2026-12-11 | MVP (chưa tất định) | Sơ bộ, Node 24 trên Apple M4, không phải Worker | 200–850 (30–200 quái), 2.600 (500 quái) | 5,5–72 | 5–31 MB heap | Tham khảo — chưa đủ điều kiện kết luận |
| _cuối A1b_ | | Lệnh làng điển hình (Worker) | | | | |
| _cuối A1b_ | | Vô tận nặng 200 quái (Worker) | | | | |
