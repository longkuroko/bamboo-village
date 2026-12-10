# Thuật toán lõi game — Thủ Thành Làng Tre

Ngày: 2026-12-11 · Lập bởi: andromeda (Solution Architect) · Trạng thái: **đề xuất, chờ chủ nhân duyệt**
**[KC]** = giá/giới hạn bên thứ ba cần kiểm chứng · **[GĐ]** = giả định/ngân sách chưa đo trên thiết bị đích ·
**[ĐO]** = đã đo (điều kiện ghi ở §1).

**Phạm vi theo quyết định chủ nhân (11/12/2026):** v1.0 (launch 7/1/2027) chỉ làm nội dung (luật chơi, hình ảnh,
quái, cảnh quan). **Mọi nâng cấp hệ thống/thuật toán trong tài liệu này thuộc "bản nâng cấp hệ thống sau v1.0"**,
chia theo mã giai đoạn kiến trúc A1a / A1b / A2 / A4 (xem `README.md`). Số version cụ thể do orion đánh lại trong
`releases/`. Ngoại lệ duy nhất trong v1.0: giữ tương thích save cũ (migrate) nếu v1.0 đổi cấu trúc save.

Mã MVP tham chiếu (chỉ đọc): `~/Projects/thu-thanh-lang-tre/src/` — dẫn dạng `file:hàm (dòng)`.

## 0. Tóm tắt một trang

| # | Bài toán | MVP hiện tại | Đích | Giai đoạn | Kích hoạt |
|---|---|---|---|---|---|
| 3.1 | Tìm đường quái đất | Flow field Dijkstra ngược từ đình, 5 field/loại quái, tính lại toàn bộ khi luỹ đổi | **Giữ**; đổi chi phí sang số nguyên; tính lại cục bộ chỉ khi chạm ngưỡng | A1b (số nguyên) · A4/khi bản đồ lớn (cục bộ) | Tính lại > 0,2 ms trên Android P0 |
| 3.2 | Không chặn kín đường | BFS mỗi cửa, gọi mỗi khung hình khi rê luỹ | **Giữ**; gộp thành 1 BFS đa nguồn từ đình + cache theo `wallsVersion` | A1b | Kiểm > 0,1 ms hoặc bản đồ > 2.500 ô |
| 3.3 | Chọn mục tiêu | Quét O(tháp × quái) mỗi tick; buff trống O(tháp²) mỗi tick | Lưới ô (spatial hash = chính lưới bản đồ) + danh sách ô phủ sắp theo `steps` + cache buff | A1b (cache buff) · khi chạm ngưỡng (lưới ô) | Tick 500 quái > 1,3 ms trên Android P0 |
| 3.4 | Quản lý đối tượng | `new` mỗi quái/đạn, `splice` khi xoá, `unshift` cho vệt rắn, đạn giữ tham chiếu quái | Pool cố định + nén ổn định cuối tick + handle `id` + ring buffer; trần thực thể | A1b | Bắt buộc trước Vô tận dài (chống OOM/GC) |
| 3.5 | Mô phỏng tất định | Số thực, `Math.random`/`atan2`/`hypot` trong logic, Fx gọi từ logic | Tick nguyên, fixed-point, RNG có seed tách luồng, thứ tự duyệt cố định, logic không lượng giác | **A1b (bắt buộc)** | Trước mọi chế độ xếp hạng |
| 3.6 | Replay + băm trạng thái | Không có | Header + lệnh theo tick (varint) + checkpoint hash mỗi 600 tick | A1b | Cùng 3.5 |
| 3.7 | Sinh đợt Vô tận | Chưa có (màn chiến dịch dùng bảng cố định) | Theo ngân sách đe doạ, truy cập ngẫu nhiên theo đợt, trần số quái → tăng máu | Cùng tính năng Vô tận (sau A1b) | — |
| 3.8 | Bot cân bằng headless | Script tạm với `Math.random` (v1.0 lấy trung bình) | 3 bot trên lõi tất định, seed cố định, chạy song song, khoảng tin cậy | A1b | — |
| 3.9 | BXH | Chưa có | Redis ZSET, điểm ghép (điểm, thời điểm), khôi phục khi gỡ điểm gian lận | A2 | — |
| 3.10 | Seed Lệnh làng | Chưa có | `HMAC-SHA256(khoá bí mật, ngày ICT)` công bố lúc reset | A2 | — |
| 3.11 | Xác minh replay | Chưa có | Chọn lọc: top 100 + bất thường + mẫu 5%; 2 hàng ưu tiên | A2 | Ngưỡng CPU: ADR-0012 |

**Kết luận chính từ số đo (§1):** trên lưới 20×12 hiện tại, **tìm đường không phải điểm nóng** (25 µs cho cả 5
loại quái). Điểm nóng là vòng cập nhật quái/tháp/đạn (tỉ lệ thuận số quái × số tháp) và rác bộ nhớ. Vì vậy ưu tiên
**tất định + replay** (điều kiện để có BXH) và **quản lý đối tượng** (chống OOM/GC trong Vô tận), còn tối ưu
tìm đường để sau cùng.

## 1. Số đo nền trên mã MVP [ĐO]

Điều kiện: 11/12/2026, Apple M4, Node 24 (V8), mã MVP nguyên trạng đóng gói bằng rolldown trong thư mục tạm,
màn 2 (2 cửa rừng), tháp nâng cấp cấp 2 đặt trên ô xây kề đường (cung/đá/lò rèn/trống), quái được bơm liên tục để
giữ số quái sống cố định. "Headless" = thay mọi hàm của `Fx` bằng hàm rỗng (gần đúng chế độ xác minh/bot).
Đây là **kịch bản tổng hợp** để so sánh bậc độ lớn, không thay cho đo trên thiết bị đích.

| Phép đo | Kết quả |
|---|---|
| `recomputeFields` (5 field, `path.ts:costField`) | **25 µs** / lần |
| `allGatesConnected` (2 cửa) | **3,7 µs** / lần |
| Tick, 50 quái + 30 tháp | 0,013 ms (có Fx) · 0,008 ms (headless) |
| Tick, 200 quái + 30 tháp | 0,030 ms TB, p99 0,040 (có Fx) · 0,023 ms (headless) |
| Tick, 500 quái + 30 tháp | 0,078 ms (có Fx) · 0,071 ms (headless) |
| Tick, 200 / 500 / 1.000 quái + 80 / 80 / 120 tháp (headless) | 0,062 / 0,178 / 0,513 ms |
| **Trận 10 phút (36.000 tick), headless, quái chết và sinh lại liên tục** | 30 quái sống: **0,20 s** · 100: **0,46 s** · 200: **0,85 s** · 500: **2,6 s** |
| Trận 10 phút, 200 quái, có Fx | 1,07 s; 106 lần GC nhỏ (scavenge), dừng dài nhất 0,5 ms; heap cuối 15,7 MB |
| Trận 10 phút, 500 quái, có Fx | 2,8 s; 121 scavenge + 2 mark-compact; heap cuối 23 MB |

Đọc số: Fx chiếm ~25–40% thời gian tick ở 50–200 quái → chế độ headless thật (không sinh Fx) đã là một bước tối
ưu cho xác minh/bot. 500 → 1.000 quái tăng ~3× thời gian cho 2× quái: dấu hiệu O(tháp × quái) và `splice`.
Hệ số quy đổi **[GĐ]**: Android tầm thấp P0 chậm hơn M4 khoảng **8–12×** đơn luồng; CPU Worker Cloudflare chậm hơn
khoảng **1,5–2,5×** [KC]. Cả hai phải đo lại (§2, ADR-0012).

## 2. Ngân sách hiệu năng

Ngân sách khung hình: 60 FPS = 16,7 ms; ở tốc độ x3 một khung hình chạy 3 tick → phần sim tối đa ~4 ms, còn lại
cho vẽ. Do đó **mỗi tick ≤ 1,3 ms trên Android P0** là trần cứng của client.

| Hạng mục | Ngân sách đích | MVP đo trên M4 [ĐO] | Ước tính Android P0 (×8–12) [GĐ] | Trạng thái |
|---|---|---|---|---|
| Tick sim, 200 quái + 30 tháp, có Fx | ≤ 0,15 ms desktop · ≤ 1,3 ms Android P0 [GĐ] | 0,030 ms | 0,24–0,36 ms | Đạt (ước tính) |
| Tick sim, 500 quái + 80 tháp | ≤ 0,5 ms desktop · ≤ 1,3 ms Android P0 [GĐ] | 0,178 ms (headless) | **1,4–2,1 ms** | **Có thể vượt** → kích hoạt §3.3 + §3.4 khi đo thật |
| Tick sim 200 quái trên Node CI (giữ từ `engineering/testing.md` §6) | ≤ 2 ms (trần) + cảnh báo hồi quy > 20% so với lần chạy trước | 0,023 ms | — | Đạt |
| Tính lại flow field (mọi loại quái) | ≤ 0,2 ms Android P0 [GĐ] | 0,025 ms | 0,2–0,3 ms | Sát ngưỡng → đo thật |
| Kiểm không chặn kín (mỗi khung hình khi rê luỹ) | ≤ 0,1 ms Android P0 [GĐ] | 0,004 ms | 0,03–0,05 ms | Đạt |
| Xác minh replay 10 phút trên Worker | Xem ngưỡng ADR-0012 (xanh ≤ 1.500 ms p95) | 0,20–0,85 s headless (Node M4) | Worker 0,3–2,1 s [GĐ] | **Đo bắt buộc cuối A1b** |
| Bộ nhớ trạng thái sim (500 quái, sau SoA) | ≤ 2 MB [GĐ] | — (đối tượng JS rời rạc) | — | Ước tính SoA ~0,3 MB |
| Heap client toàn ứng dụng | ≤ 150 MB; Vô tận 60 phút không tăng dần | heap sim 16–23 MB sau 10 phút (gồm rác chưa thu) | — | Đo trên máy thật |
| Isolate Worker xác minh | ≤ 64 MB (½ trần ~128 MB [KC]) | sim headless 5–31 MB (Node) | — | Đạt dự kiến |
| Cấp phát mỗi tick ở trạng thái ổn định | ~0 đối tượng mới (sau pool) | ~100 scavenge/10 phút | — | Mục tiêu §3.4 |
| Trần thực thể [GĐ] | quái 512 · đạn 256 · hạt Fx 450 (đã có) · chữ nổi 70 (đã có) | quái/đạn không có trần | — | §3.4 |

Mọi ô **[GĐ]** đổi thành số đo khi có: `?bench=endless200` / `endless500` trên thiết bị P0 (draco) và benchmark
Worker theo ADR-0012 (hercules). Ngưỡng nào vượt → bật mục tương ứng ở §3, không làm trước.

## 3. Từng bài toán

### 3.1 Tìm đường quái đất (flow field + luỹ)

**Hiện trạng.** `path.ts:costField (28–50)` chạy Dijkstra ngược từ các ô đình, mỗi loại quái đất một field
(`game.ts:recomputeFields (360–362)`, 5 loại). Chi phí vào ô `path.ts:enterCost (18–25)` = 1 nếu ô trống, =
`1 + hp/breakRate × speed + 1e-3` nếu có luỹ (∞ nếu quái không phá luỹ). Quái chọn bước bằng
`path.ts:bestNext (72–86)` dùng **máu luỹ hiện tại**; field chỉ tính lại khi luỹ được đặt/bán/đổ
(`game.ts:onWallsChanged (364–387)`), không tính lại khi luỹ mất máu dần. Đường xem trước:
`game.ts:previewPaths (390–397)` + cache theo `wallsVersion` ở `ui/game-screen.ts:currentPaths (349)`.

**Đánh giá.** Đúng hướng và đủ nhanh: một field dùng chung cho mọi quái cùng loại (không A* từng con), O(N log N)
với N = 240 ô, đo 25 µs cho cả 5 field. Điểm yếu: (a) chi phí số thực với hai epsilon `1e-3` (ưu tiên đường không
phá luỹ) và `1e-9` (so sánh) — dễ lệch khi port hoặc khi đổi công thức; (b) field dùng máu luỹ tại lúc tính,
`bestNext` dùng máu hiện tại → quái có thể "thấy" luỹ đang bị phá rẻ hơn field nói; đây là hành vi hiện có, giữ
nguyên như luật (ghi vào test) chứ không coi là lỗi; (c) mảng `nb` dùng chung cấp module (`path.ts:5`) — an toàn
hiện tại vì không gọi lồng, nhưng phải giữ quy tắc này khi port.

**Thuật toán đích.**
1. **Giữ flow field Dijkstra ngược.** Chi phí chuyển sang **số nguyên**: `cost = 2 × (2^16 + ⌊hp × speed × 2^16 / breakRate⌋) + (có luỹ ? 1 : 0)`
   — nhân 2 rồi cộng bit luỹ thay cho `+1e-3`; so sánh nguyên thay cho `1e-9`. Heap nhị phân trên `Int32Array`/
   `Float64Array` chứa số nguyên, phá hoà theo chỉ số ô (đã tất định vì `grid.ts:neighbors` duyệt hướng cố định).
2. **Gộp field trùng**: hai loại quái có cùng tỉ lệ `speed/breakRate` (và cùng cờ không phá luỹ) dùng chung một
   field — khoá field = `(speed, breakRate)` sau khi lượng tử hoá. Rẻ, làm khi thêm quái mới.
3. **Tính lại cục bộ (chỉ khi chạm ngưỡng):** khi thêm một luỹ chỉ có chi phí **tăng** ở các ô mà đường tối ưu đi
   qua ô luỹ đó → đánh dấu cây con trong "cây đường ngắn nhất" (con trỏ cha), xoá khoảng cách các ô đó và chạy lại
   Dijkstra chỉ từ biên của vùng bị ảnh hưởng (kiểu Ramalingam–Reps / LPA*). Khi bỏ luỹ (chi phí **giảm**) → đẩy ô
   đó vào heap với khoảng cách mới và lan ra (chỉ lan khi giảm được). Kết quả phải **giống hệt** tính lại toàn bộ
   (test so sánh trên 10.000 chuỗi đặt/bán luỹ ngẫu nhiên có seed).

**Độ phức tạp.** Toàn bộ: O(K · N log N), K = số field (≤ 5), N = số ô. Cục bộ: O(A log A), A = số ô bị ảnh hưởng
(thường ≪ N). Bộ nhớ: K × N × 4 byte (240 ô → < 5 KB).

**Ngưỡng nâng cấp (bước 3).** Một trong: tính lại toàn bộ > 0,2 ms trên Android P0; bản đồ > ~2.500 ô (50×50);
> 10 lần đổi luỹ/giây trong Vô tận (đo bằng bộ đếm sự kiện `wallsChanged`). Với lưới 20×12 hiện tại: **không làm**.

**Giai đoạn.** Bước 1–2: A1b (cùng đợt chuyển số nguyên, đổi `SIM_VERSION`). Bước 3: chỉ khi chạm ngưỡng (A4 hoặc
khi thiết kế bản đồ lớn).

### 3.2 Không cho chặn kín đường

**Hiện trạng.** `path.ts:allGatesConnected (103–125)` chạy một BFS cho **mỗi cửa rừng**, coi mọi luỹ là tường;
`game.ts:checkPlace (261–279)` gọi nó khi đặt luỹ, và `ui/game-screen.ts:frame (326)` gọi `checkPlace` **mỗi khung
hình** khi người chơi đang rê luỹ. Mỗi BFS cấp phát `Uint8Array(N)` và mảng hàng đợi mới.

**Đánh giá.** Đúng; O(G · N) mỗi lần, đo 3,7 µs → không cần đổi thuật toán. Lãng phí nhỏ: cấp phát mỗi khung hình,
và tính lại kể cả khi ô rê chuột không đổi.

**Thuật toán đích.**
1. **Một BFS đa nguồn từ các ô đình** (đồ thị vô hướng nên tương đương), kiểm mọi cửa đã được đánh dấu → O(N) thay
   cho O(G · N). Bộ đệm `Uint8Array`/`Int32Array` cấp một lần, xoá bằng "số thế hệ" (mảng `visitedGen`, tăng thế hệ
   thay vì `fill(0)`).
2. **Cache theo (`wallsVersion`, ô)** ở lớp UI — chỉ kiểm khi đổi ô hoặc đổi luỹ.
3. Khi bản đồ lớn (ngưỡng dưới): tính trước **điểm khớp (articulation points)** của đồ thị đường với luỹ hiện tại
   bằng Tarjan O(N) mỗi lần đổi luỹ; ô `t` chặn kín khi và chỉ khi `t` là điểm khớp tách một cửa khỏi đình (kiểm
   bằng cây DFS) → mỗi lần rê chuột O(1).

**Độ phức tạp.** Bước 1: O(N) thời gian, O(N) bộ nhớ dùng lại. Bước 3: O(N) mỗi lần đổi luỹ, O(1) mỗi truy vấn.

**Ngưỡng.** Kiểm > 0,1 ms trên Android P0 hoặc bản đồ > 2.500 ô → bước 3. Hiện tại: chỉ bước 1–2.

**Giai đoạn.** A1b (bước 1 vào `game-core`, bước 2 vào `client`).

### 3.3 Chọn mục tiêu (và các truy vấn vùng khác)

**Hiện trạng.**
- `game.ts:findTarget (678–697)`: mỗi tháp, mỗi tick, duyệt **toàn bộ** quái, lọc trong tầm, chọn quái có
  `remaining()` nhỏ nhất (`game.ts:remaining (657–664)` = `steps[to] + (1 − t)`, `steps` là BFS bỏ qua luỹ —
  luật TB-14). Hoà → quái đứng trước trong mảng thắng (phụ thuộc thứ tự mảng).
- `game.ts:drumBuffAt (668–676)`: mỗi tháp, mỗi tick, duyệt mọi công trình tìm trống trong tầm → **O(tháp²)/tick**
  dù trống chỉ đổi khi xây/bán/nâng.
- Lò rèn (`updateTower`, 740–752) và đá nổ (`updateProjectiles`, 793–799) duyệt toàn bộ quái mỗi lần bắn/nổ;
  `game.ts:tileHasEnemy (281–288)` duyệt toàn bộ quái.

**Đánh giá.** O(T × E) mỗi tick. Đo: 200 quái/30 tháp chỉ 0,03 ms trên M4 nhưng 500 quái/80 tháp 0,18 ms →
ước tính 1,4–2,1 ms trên Android P0, **vượt** trần 1,3 ms/tick ở Vô tận đợt cao. Phá hoà theo thứ tự mảng sẽ đổi kết
quả khi đổi cách xoá phần tử (§3.4) → phải phá hoà tường minh.

**Thuật toán đích.**
1. **Cache buff trống** (làm ngay ở A1b, rẻ): bảng `drumBuff[structureSlot]` tính lại O(T²) **chỉ khi** công trình
   đổi (xây/bán/nâng/đổ) → O(1)/tick.
2. **Lưới ô làm spatial hash** (khi chạm ngưỡng): ô bản đồ (1×1) chính là ô băm; đầu mỗi tick xếp quái vào ô bằng
   **counting sort** (`cellStart: Int32Array(N+1)`, `cellItems: Int32Array(maxEnemies)`) — O(E), không cấp phát.
   Quái bay xếp theo ô chứa toạ độ hiện tại.
3. **Danh sách ô phủ cho từng tháp**: khi xây/nâng, tính trước các ô có tâm nằm trong `range + 0,5 + jitter`, sắp
   tăng dần theo `steps` (ô đường) — lưu `Int16Array`. Chọn mục tiêu: duyệt ô theo thứ tự `steps` tăng; vì
   `remaining ∈ [steps[to], steps[to] + 1]`, khi đã có ứng viên ở mức `k` chỉ cần xét hết các ô mức `k` và `k + 1`
   rồi dừng sớm. Kiểm khoảng cách chính xác từng quái (biên tầm bắn), **hoà → `id` nhỏ hơn thắng**. Quái bay
   (ít) xét riêng bằng quét thẳng.
4. Lò rèn/đá nổ/`tileHasEnemy` dùng cùng lưới ô: chỉ duyệt các ô giao hình tròn.

**Độ phức tạp.** Hiện tại O(T·E + T²)/tick. Đích: O(E) dựng lưới + O(Σ ô quét đến khi dừng) ≈ O(E + T·k), k nhỏ
(thường vài ô). Lưu ý lưới 20×12 và tầm bắn 3,5–5 ô phủ 1/4–1/3 bản đồ → riêng lưới ô chỉ lợi ~2–3×; phần lợi lớn
đến từ **dừng sớm theo `steps`** [GĐ — đo sau khi làm]. Bộ nhớ: O(N + E + Σ ô phủ) < 50 KB.

**Ngưỡng.** Bước 1: làm ở A1b. Bước 2–4: khi tick 500 quái + 80 tháp > 1,3 ms trên Android P0, hoặc > 30% thời gian
tick nằm trong chọn mục tiêu (profile).

**Giai đoạn.** A1b (1); bước 2–4 theo ngưỡng — dự kiến cùng đợt làm Vô tận nếu đo thật vượt.

### 3.4 Quản lý đối tượng (chống OOM, giảm GC)

**Hiện trạng.**
- Quái tạo bằng object literal mới (`game.ts:makeEnemy (430–452)`, kèm mảng `trail` 48 số), đạn tạo mới mỗi phát
  (`updateTower`, 724–735).
- Xoá bằng `splice` trong vòng lặp ngược: quái (`step`, 860–863), đạn (`updateProjectiles`, 803), công trình
  (`removeStructure`, 351–356 — `indexOf` + `splice`). Mỗi lần O(E) → chết hàng loạt (đá nổ, lò rèn) thành O(E²).
- Vệt rắn/boss `pushTrail (637–646)` dùng `unshift` trên mảng 48 phần tử.
- Đạn giữ **tham chiếu trực tiếp** `target: Enemy` (66–82). Quái chết vẫn nằm trong mảng 0,45 s chỉ để vẽ hoạt ảnh
  chết (`deathT`) — trạng thái trình bày nằm trong sim.
- Quái sinh ra giữa vòng `for…of` (boss đẻ rắn, `spawnBrood` 454–469) được cập nhật **ngay trong tick đó** vì
  `for…of` thấy phần tử mới thêm — hành vi ngầm.
- `spawnQueue.shift()` (834) O(n) — nhỏ, không đáng kể.
- Fx đã làm đúng: trần 450 hạt, xoá bằng hoán đổi với phần tử cuối (`fx.ts:update`).

**Đánh giá.** Số đo: ~100 GC nhỏ/10 phút ở 200 quái, dừng ≤ 0,5 ms trên M4 → trên Android P0 có thể 3–6 ms [GĐ] =
giật khung hình. Không có trần số quái/đạn → Vô tận đợt cao hoặc lỗi sinh quái có thể làm heap tăng không giới hạn
(rủi ro OOM tab trên mobile). Tham chiếu trực tiếp sẽ thành **lỗi ABA** khi dùng pool: đạn bay tới "quái" là một
slot đã tái dùng cho quái khác.

**Thuật toán đích.**
1. **Pool cố định, dạng SoA** (structure of arrays): mỗi loại thực thể một khối `TypedArray` dung lượng cố định
   (`MAX_ENEMIES = 512`, `MAX_PROJECTILES = 256` [GĐ]), danh sách slot trống (free list `Int32Array`). Không cấp phát
   trong tick. SoA cũng là điều kiện để port vòng nóng sang WASM sau này mà không chép dữ liệu (ADR-0012).
2. **Handle = (slot, generation)** hoặc `id` toàn cục tăng dần; đạn lưu `targetId`, mỗi tick kiểm
   `enemyId[slot] === targetId` trước khi dùng. Hết ABA.
3. **Xoá:** đánh dấu chết trong tick, cuối tick **nén ổn định tại chỗ** (một con trỏ ghi, O(E), giữ thứ tự sinh)
   cho quái/đạn/công trình — thứ tự duyệt ổn định là điều kiện tất định dễ hiểu (§3.5). **Hoán đổi với phần tử cuối
   (swap-remove)** O(1) chỉ dùng cho tập mà thứ tự không ảnh hưởng luật: hạt Fx, chữ nổi (đã có). Nếu muốn
   swap-remove cho quái để tiết kiệm thêm thì bắt buộc mọi chỗ phá hoà dùng `id` (§3.3) — chấp nhận được nhưng khó
   suy luận hơn; khuyến nghị nén ổn định vì chi phí như nhau (đằng nào cũng duyệt O(E) mỗi tick).
4. **Ring buffer** cho vệt rắn/boss (`Float32Array(48)` + chỉ số đầu) — và chuyển hẳn sang client (chỉ để vẽ).
5. **Hoạt ảnh chết ra khỏi sim:** sim phát sự kiện `kill{id, kind, x, y}`, xoá quái ngay; client tự giữ hoạt ảnh
   0,45 s. Giảm số thực thể phải duyệt và bỏ trạng thái trình bày khỏi `stateHash`.
6. **Luật sinh trong tick** ghi tường minh: thực thể sinh trong tick `n` bắt đầu cập nhật từ tick `n + 1` (đổi hành vi
   so với MVP → nằm trong lần đổi `SIM_VERSION` của A1b, bot kiểm lại cân bằng boss).
7. **Khi pool đầy** (chống OOM có chủ đích, tất định): quái — hàng đợi sinh **chờ** tới khi có slot (quyết định dựa
   trên trạng thái sim nên vẫn tất định) và §3.7 giữ số quái/đợt dưới trần; đạn — tháp không bắn tick đó; hạt Fx —
   bỏ hạt mới (đã có).

**Độ phức tạp.** Xoá O(1) đánh dấu + O(E) nén/tick (thay cho O(E) mỗi lần xoá). Bộ nhớ cố định: ước tính quái
512 × ~30 trường × 4–8 byte ≈ 60–120 KB, đạn 256 × ~12 trường ≈ 25 KB [GĐ].

**Ngưỡng đo được.** Vô tận 60 phút: heap không tăng dần (đường xu hướng phẳng sau phút 5); 0 đối tượng cấp phát mỗi
tick ở trạng thái ổn định (DevTools Allocation sampling); p99 thời gian khung hình trên Android P0 không có gai > 2×
trung vị do GC.

**Giai đoạn.** A1b — **bắt buộc trước khi Vô tận chạy dài** (đây là phần chống OOM của client).

### 3.5 Mô phỏng tất định

**Hiện trạng (vi phạm tất định trong logic).**
| Loại | Vị trí trong `game.ts` | Ảnh hưởng luật? |
|---|---|---|
| `Math.random()` | 437 (`ox/oy` lệch vị trí quái), 458–459 (lệch rắn con) | **Có** — đổi khoảng cách tầm bắn và vùng nổ |
| `Math.random()` | 298 (`beatT` trống), 439 (`walk`) | Không (chỉ hiển thị) nhưng nằm trong trạng thái sim |
| `Math.random()` chỉ để sinh Fx | 553, 580, 593, 708 | Không — nhưng nếu dùng chung RNG sim thì **làm lệch dãy số** khi chạy headless |
| `Math.hypot` | 570 (quái bay di chuyển), 660 (`remaining` quái bay → chọn mục tiêu), 673 (tầm trống), 769 (mũi tên bay) | **Có** — đặc tả ECMAScript cho phép mỗi engine tính xấp xỉ khác nhau |
| `Math.hypot` | 642 (vệt rắn) | Không |
| `Math.atan2` + `turnToward` | 413, 444, 447, 578, 630, 718, 771; 922–928 | Không — góc chỉ để vẽ (`fx.flame` dùng góc nhưng sát thương lò rèn là hình tròn) |
| Thời gian số thực cộng dồn | `time`, `waveClock` (so `+ DT_EPS`, 833), `cd`, `intermission`, `moActive`, `burnT`… | Tất định trong JS (IEEE-754) nhưng phụ thuộc thứ tự cộng, khó port, cần epsilon |
| Fx gọi thẳng từ logic | `this.fx.*` khắp `game.ts`; `step` gọi `fx.update` (809) | Trộn trình bày vào sim, tốn 25–40% CPU tick |

Vòng lặp ngoài đã đúng: bước cố định 1/60 s, tốc độ x2/x3 = chạy nhiều tick (`ui/game-screen.ts:frame (301–314)`).

**Đánh giá.** Lưu ý quan trọng: trong JS, `+ − × ÷ √` trên số thực **đã tất định giữa các engine** (đặc tả buộc
IEEE-754 double, làm tròn gần nhất). Nguồn lệch thật là: RNG không seed, các hàm `Math.*` xấp xỉ (`hypot`, `atan2`,
`sin`, `cos`, `pow`, `exp`), thứ tự duyệt phụ thuộc cách xoá, và (sau này) port một phần sang ngôn ngữ khác.
Fixed-point không bắt buộc để tất định giữa trình duyệt, nhưng **nên làm cùng A1b** vì: bỏ được mọi epsilon, hoà
so sánh chính xác, `stateHash` gọn, và là điều kiện để TS và WASM (nếu port, ADR-0012) cho kết quả bit-giống nhau.
Làm sau khi đã có replay xếp hạng thì phải giữ nhiều bản sim cũ để xác minh replay cũ — nên làm **trước** replay
xếp hạng đầu tiên.

**Thuật toán đích.**
1. **Thời gian = tick nguyên** (`u32`). Mọi bộ đếm (hồi chiêu, bỏng, đợt, Gõ mõ, đẻ rắn…) tính bằng tick. Hồi chiêu
   tháp tính bằng **1/1000 tick** để giữ đúng tốc bắn lẻ và buff (ví dụ 1,6 phát/s → `cd = 37.500` milli-tick; mỗi
   tick trừ `1000 + buff‰`, buff gộp trống + Gõ mõ).
2. **Fixed-point** (số nguyên lưu trong `number`, luôn < 2^53 nên phép tính chính xác):
   - Vị trí Q16: 1 ô = 65.536 đơn vị. Toạ độ ≤ 2^21 → bình phương ≤ 2^42, tổng bình phương vẫn chính xác.
   - Tốc độ = đơn vị Q16/tick, làm tròn một lần khi nạp dữ liệu (chuột 1,6 ô/s → 1.748; sai số 0,02%).
   - Máu, sát thương, bỏng tính bằng **milli-HP** (×1000) để bỏng/giây chia tick không mất phần lẻ đáng kể.
   - Khoảng cách: so **bình phương** (đã làm ở `findTarget`). Khi cần độ dài (mũi tên đuổi, quái bay): căn bậc hai
     nguyên `isqrt(x) = Math.floor(Math.sqrt(x))` + 1 bước hiệu chỉnh (đúng cho x < 2^52) — `Math.sqrt` được đặc tả
     làm tròn đúng nên tất định.
   - Chia: `Math.floor`/`Math.trunc` tường minh; cấm `|0` khi giá trị có thể > 2^31.
3. **Bỏ lượng giác khỏi logic:** sim lưu hướng dạng vector/ô kế (`from → to`), `targetId`, vận tốc đạn; **client**
   tính `atan2` và `turnToward` để vẽ. ESLint cấm `Math.random|sin|cos|tan|atan2|hypot|pow|exp|log` trong
   `packages/game-core`.
4. **RNG có seed, tách luồng:** **mulberry32** (trạng thái 1 × u32, vài phép `Math.imul`, đủ chất lượng cho game,
   chu kỳ 2^32 ≫ số lần rút mỗi trận) làm bộ sinh; **splitmix32(seed ⊕ streamId)** để dẫn xuất các luồng độc lập:
   `spawn` (sinh đợt, §3.7), `jitter` (lệch vị trí quái), `rule` (biến thể Lệnh làng), `bot` (chỉ bot dùng). Luồng
   tách nhau để **đợt quái không phụ thuộc hành động người chơi** — hai người chơi cùng seed Lệnh làng luôn gặp cùng
   đợt quái. Rút số nguyên `[0, n)`: `Math.floor(u32 × n / 2^32)` (chính xác khi n < 2^21). PCG32 (trạng thái 64 bit)
   tốt hơn về thống kê nhưng trong JS cần BigInt hoặc giả lập 64 bit → chậm và dễ sai; chỉ cân nhắc nếu port toàn bộ
   sang Rust. Test khoá "vector vàng": 10 số đầu cho seed 1 và 42 phải giống nhau trên Node/Chromium/WebKit (và WASM
   nếu có).
5. **Fx dùng RNG riêng không seed** (`Math.random` ở client) và **không bao giờ** gọi từ sim: sim phát sự kiện, client
   sinh hiệu ứng (event bus đã có trong kế hoạch A1b).
6. **Thứ tự duyệt cố định:** quái theo thứ tự sinh (nén ổn định §3.4), công trình theo thứ tự xây, đạn theo thứ tự
   bắn; mọi phá hoà dùng `id`; không duyệt `Set`/`Map` có khoá chèn theo thứ tự phụ thuộc thời gian thực; không
   `Date.now()`/`performance.now()` trong sim. Lệnh người chơi chỉ áp dụng **giữa hai tick**, ghi kèm số tick.
7. **Ranh giới rõ:** `step()` chỉ đọc trạng thái + lệnh của tick đó; listener sự kiện không được sửa sim.

**Độ phức tạp.** Không đổi bậc; fixed-point có thể nhanh hơn chút (số nguyên nhỏ được V8 tối ưu). Chi phí chính là
công refactor (đã tính trong A1b 1,5–2 tuần, `README.md`).

**Ngưỡng/kiểm chứng.** CI hằng đêm: 50 seed × chạy 36.000 tick trên Node, Chromium, WebKit (Playwright) → **0** lệch
`stateHash`. Sau A2: tỉ lệ run hợp lệ bị lệch khi xác minh ≤ 0,1% (ADR-0003). Đo thêm: chạy cùng seed + lệnh hai lần
→ cùng hash (hiện tại **không thể** vì `Math.random`).

**Giai đoạn.** **A1b, bắt buộc** trước mọi chế độ xếp hạng. Bước 1, 3, 4, 5, 6 là lõi; bước 2 (fixed-point) khuyến
nghị cùng đợt (lý do ở trên). Tất cả nằm trong một lần đổi `SIM_VERSION` → bot cân bằng chạy lại toàn bộ.

### 3.6 Replay và băm trạng thái định kỳ

**Hiện trạng.** Không có. Lệnh người chơi gọi thẳng `place/upgrade/sell/pressWave/useMo` từ UI giữa các bước.

**Thuật toán đích.**
- **Định dạng** (nhị phân, gzip khi gửi):
  `magic "TTLT" | format_ver u8 | sim_version u16 | content_hash 8 byte (SHA-256 gói dữ liệu content) | mode u8 |
  board/level id | difficulty u8 | modifiers | seed u32 (×2 nếu cần 64 bit) | end_tick varint | claimed_score varint
  | final_hash u32 | checkpoints[] | commands[]`.
- **Lệnh**: `delta_tick varint | op u8 | tham số` — chỉ số ô vừa 1 byte (240 ô), loại công trình 1 byte. Lệnh:
  xây, nâng, bán, gọi đợt (sớm), Gõ mõ, kỹ năng có mục tiêu (Gọi trâu…). **Không** ghi tạm dừng, tốc độ, chọn ô
  (không thuộc sim). Ước tính 3–5 byte/lệnh; trận 10 phút ~200–500 lệnh → 1–2,5 KB trước gzip.
- **`stateHash`**: mỗi 60 tick băm trạng thái chuẩn hoá (tick, tre, máu đình, chỉ số đợt, trạng thái RNG, mọi thực
  thể sống theo thứ tự cố định: id/loại/toạ độ/máu/ô from-to/cd) bằng **FNV-1a 32** (hoặc xxHash32), gộp dồn
  `H = mix(H, h_tick)` → bộ nhớ O(1) (khớp `operations.md` §1). Mỗi **600 tick** ghi một checkpoint u32 vào replay:
  10 phút = 60 checkpoint = 240 byte; 60 phút = 1,4 KB.
- **Dùng checkpoint để định vị lệch**: khi server tính ra điểm khác, so checkpoint để biết tick lệch đầu tiên (tìm
  nhị phân trên 60 giá trị) → phân loại "lỗi tất định" (nhiều người chơi hợp lệ lệch ở cùng vùng mã/phiên bản) hay
  "sửa lệnh/sửa client". Hash **không phải** cơ chế bảo mật — server không tin hash client, chỉ tin kết quả tự tính.
- **Kiểm tính hợp lệ từng lệnh** khi chạy lại: lệnh không hợp lệ ở tick đó (không đủ tre, ô sai, chặn kín) → từ chối
  run (`invalid_command`).
- **Tương thích phiên bản:** server giữ gói `game-core` của `SIM_VERSION` hiện tại và **2 bản trước** (khớp chính
  sách client cũ ở ADR-0011); replay của `SIM_VERSION` cũ hơn → `needs_review`, không chấm.

**Độ phức tạp.** Ghi O(1)/lệnh; chạy lại O(ticks × chi phí tick); hash O(E) mỗi 60 tick (không đáng kể). Bộ nhớ khi
xác minh O(trạng thái) — đọc lệnh tuần tự, không giữ lịch sử.

**Ngưỡng/kiểm chứng.** Replay ghi rồi phát lại → cùng điểm và cùng `final_hash` (test mỗi PR); kích thước p99 ≤ 16 KB
gzip (trần nhận 64 KB, `operations.md` §1).

**Giai đoạn.** A1b (ghi/phát lại cục bộ, dùng cho test và bot); A2 dùng để nộp lên server.

### 3.7 Sinh đợt quái theo ngân sách (Vô tận)

**Hiện trạng.** Chưa có. Màn chiến dịch dùng bảng đợt cố định (`data/levels.ts`), quái chia cửa xoay vòng
(`game.ts:startWave (220–239)`).

**Thuật toán đích.**
1. **Giá trị đe doạ mỗi loại quái** `c_k`, khởi điểm theo công thức rồi hiệu chỉnh bằng bot:
   `c_k = hp × (1 + giáp/10) / 30 × √(speed/1,6) × hệ số đặc biệt` (bay ×1,5 vì bỏ qua luỹ; miễn bỏng ×1,1).
   Giá trị đầu **[GĐ]**: Chuột 1,0 · Rắn con 0,6 · Ma trơi 1,9 · Thằn lằn 6,2 · Cọp 5,5 · Thuồng luồng con ~57.
2. **Ngân sách đợt** tăng đơn điệu, siêu tuyến tính nhẹ: `B(w) = 8 + 3w + 0,08w²` **[GĐ]** → đợt 1 ≈ 11, đợt 10 ≈ 46,
   đợt 25 ≈ 133, đợt 40 ≈ 256. Hệ số hiệu chỉnh để bot "Giỏi" sống trung vị 25–40 đợt (`engineering/testing.md` §3).
3. **Chọn thành phần**: RNG luồng `spawn` dẫn xuất từ `(seed, w)` — **truy cập ngẫu nhiên theo đợt**, sinh đợt `w`
   không cần mô phỏng các đợt trước (server, bot, công cụ xem trước đều dùng được). Bốc mẫu có trọng số trong các
   loại đã mở khoá theo đợt (Ma trơi từ đợt 3, Cọp từ đợt 5… **[GĐ]**), trọng số dịch dần sang quái đắt khi `w` tăng;
   trần tỉ lệ mỗi loại (ví dụ bay ≤ 40%) để không có đợt "một màu" phá game. Lấp đầy tới khi phần còn lại < giá rẻ nhất.
4. **Trần số lượng → tăng máu**: nếu số quái đợt vượt `N_max = 120` **[GĐ]** (gắn với ngân sách hiệu năng §2 và pool
   §3.4), dừng thêm quái và nhân máu cả đợt với `f = B(w) / Σc` — đợt cao "đặc" hơn thay vì đông hơn.
5. **Boss mỗi 10 đợt**: chiếm 40% ngân sách đợt đó, máu nhân `1 + 0,25 × (w/10 − 1)` **[GĐ]**.
6. **Nhịp xuất**: khoảng cách sinh theo bảng `SPAWN_GAP` (tick) giảm dần theo đợt tới sàn; chia cửa theo vòng có trọng
   số tất định; khi số quái sống chạm trần pool → hàng đợi chờ (tất định, §3.4).
7. **Biến thể Lệnh làng** là hàm biến đổi trên kết quả (ví dụ "chỉ quái đất", "máu ×1,3, thưởng ×1,5") — không đổi
   thuật toán gốc.
8. **Trần đợt 200** (dừng mô phỏng/kết thúc chế độ) — chặn chiến thuật sống mãi.

**Độ phức tạp.** O(số quái của đợt) thời gian và bộ nhớ mỗi đợt; không phụ thuộc số đợt đã qua.

**Ngưỡng/kiểm chứng.** Test: `B(w)` đơn điệu; cùng `(seed, w)` → cùng đợt (cả client và server); không đợt nào > `N_max`
quái; bot "Giỏi" trung vị 25–40 đợt, 0 chiến thuật tới đợt 200. Theo dõi sau phát hành: phân bố đợt thua (`endless_end`).

**Giai đoạn.** Làm cùng tính năng Vô tận, **trên lõi đã tất định (sau A1b)** để kỷ lục Vô tận lên BXH được sau này
mà không phải làm lại.

### 3.8 Bot headless cân bằng độ khó

**Hiện trạng.** v1.0 dùng script Node tạm với `Math.random`, lấy tỉ lệ trung bình (`engineering/testing.md` §0) —
không lặp lại được theo seed, Fx vẫn chạy (tốn 25–40% CPU).

**Thuật toán đích.**
- Ba bot như `engineering/testing.md` §3, chạy trên `game-core` headless (không Fx), seed cố định → kết quả lặp lại
  được, so sánh được giữa hai đêm.
  - **Ngây thơ**: tháp rẻ nhất ở ô xây có điểm phủ cao nhất, nâng khi dư.
  - **Khá**: điểm phủ = Σ ô đường trong tầm có trọng số theo thứ tự trên đường đi (dùng lại danh sách ô phủ §3.3);
    luỹ: thử từng ô đường hợp lệ, chọn ô **tăng độ dài đường nhiều nhất** (mỗi thử = 1 lần tính field ~25 µs → 100 ô
    ≈ 2,5 ms); Gõ mõ khi số quái trong tầm ≥ ngưỡng.
  - **Giỏi**: tìm kiếm tiến hoá (1+λ) / leo đồi khởi động lại trên "kế hoạch xây" (chuỗi hành động theo đợt), đột
    biến: dời ô, đổi loại tháp, hoán thứ tự; ≥ 200 lần đánh giá/màn. Tăng tốc bằng **snapshot/restore** trạng thái
    (SoA → chép `TypedArray`) để các ứng viên chung tiền tố không mô phỏng lại từ đầu.
- **Song song**: `worker_threads` theo số nhân CPU; mỗi tác vụ = (màn, độ khó, bot, seed).
- **Thống kê**: tỉ lệ thắng kèm **khoảng tin cậy Wilson 95%** (200 seed → ±7 điểm % ở mức 50%); chỉ cảnh báo khi khoảng
  tin cậy nằm ngoài khung mục tiêu, hoặc đổi > 10 điểm % **và** kiểm định hai tỉ lệ có ý nghĩa — tránh báo động giả.

**Độ phức tạp/chi phí** (từ §1: ~6 µs/tick ở tải chiến dịch nhẹ trên M4, runner CI chậm hơn ~2× [GĐ]): một trận
chiến dịch ~6 phút = 21.600 tick ≈ 0,13 s (M4). Ma trận đầy đủ 16 màn × 3 độ khó × 200 seed × 2 bot (Ngây thơ, Khá)
≈ 19.200 trận ≈ 45 phút một nhân → **~6–12 phút trên 8 nhân** [GĐ]. Bot "Giỏi" đắt gấp ~200× → chạy **hằng tuần**
hoặc với 20 seed/màn hằng đêm.

**Ngưỡng.** Báo cáo đêm > 30 phút → giảm seed bot Ngây thơ, hoặc thêm runner; cảnh báo cân bằng theo khung ở
`engineering/testing.md` §3.

**Giai đoạn.** A1b (cần lõi tất định + headless). Trước đó dùng script tạm của v1.0.

### 3.9 Bảng xếp hạng: Redis sorted set

**Hiện trạng.** Chưa có. Quyết định nền: ADR-0007.

**Thuật toán đích.**
- Khoá theo kỳ: `lb:lenhlang:<YYYY-MM-DD>` (EXPIRE 8 ngày), `lb:endless:<YYYY-Www>` (EXPIRE 5 tuần),
  `lb:endless:all` (không hạn — dựng lại được từ Postgres).
- **Điểm ghép để phá hoà** (ai đạt trước xếp trên): `score = điểm × 2^20 + (2^20 − 1 − giây_kể_từ_đầu_kỳ)`. Một tuần =
  604.800 s < 2^20; điểm ≤ 2^32 → tổng < 2^52, nằm trong phần nguyên chính xác của double mà Redis dùng.
- Nộp điểm: `ZADD key GT score member` (chỉ tăng). Hạng của tôi: `ZREVRANK`; quanh tôi: `ZREVRANGE r−5 r+5`; top 100:
  `ZREVRANGE 0 99 WITHSCORES` qua cache edge 15–30 s; phần trăm: `ZCARD`.
- **Gỡ điểm gian lận**: `GT` không hạ điểm được → khi xác minh thất bại chạy một script Lua: đọc điểm tốt nhất **đã
  hợp lệ** của người chơi từ Postgres (`best_scores`), `ZADD key XX` đúng giá trị đó, hoặc `ZREM` nếu không có. Thứ tự
  áp dụng theo `run_id` (uuidv7) để không ghi đè điểm mới hơn nộp trong lúc chờ.
- Ngưỡng p99 của board (dùng cho §3.11): `ZREVRANGE ⌊0,01 × ZCARD⌋` lấy 1 phần tử, cache 5 phút.

**Độ phức tạp.** Ghi/xếp hạng O(log n); top-k O(log n + k). Bộ nhớ ~80–100 byte/phần tử [KC] → 1 triệu người/board
≈ 100 MB; khớp ước tính Redis ở `scalability.md` (S2 < 250 MB).

**Ngưỡng.** Theo ADR-0007 (bộ nhớ > 70% gói; chi phí). Thêm: p95 `ZREVRANK` > 20 ms đo từ Worker → xem vùng Redis.

**Giai đoạn.** A2.

### 3.10 Seed Lệnh làng bằng HMAC

**Hiện trạng.** Chưa có. Đề xuất nền: ADR-0008 mục 5, câu hỏi C7 (`README.md`).

**Thuật toán đích.**
- `seed = 64 bit đầu của HMAC-SHA256(K[kid], "ttlt/lenh-lang/" + date_key + "/" + rule_version)`, `date_key` theo giờ
  Việt Nam (UTC+7, reset 00:00 ICT). Tính bằng WebCrypto trong Worker; `K` là secret của Worker, **không bao giờ**
  nằm trong client; `kid` để xoay khoá (lộ khoá → đổi `kid`, các ngày sau dùng khoá mới).
- Cron 23:55 tính trước cho ngày mai, chọn bản đồ + 2 luật biến thể từ kho bằng RNG luồng `rule` của seed, **lưu
  thành dòng `daily_challenges`** (seed, map_id, modifiers, `sim_version` tối thiểu). Lưu kết quả thay vì để client tự
  suy ra từ seed → đổi kho nội dung sau này không làm đổi thử thách của các ngày đã qua.
- Công bố đúng 00:00 ICT; cache edge hết hạn đúng lúc reset. Không công bố trước.
- Nhận run có `period_key` = hôm qua tới 00:15 nếu tick kết thúc khớp thời điểm bắt đầu trước reset.
- Lý do chọn HMAC thay vì số ngẫu nhiên lưu DB: tính lại được bất kỳ lúc nào (cron chạy lại cho cùng kết quả —
  idempotent), kiểm toán được, không đoán trước được nếu không có khoá.
- Chơi offline: bản "luyện tập" dùng `seed = FNV-1a(date_key)` công khai, **không xếp hạng** (khác seed xếp hạng).

**Độ phức tạp.** O(1) mỗi ngày. **Giai đoạn.** A2 (chờ C7).

### 3.11 Xác minh replay chọn lọc trên server

**Hiện trạng.** Chưa có. Nền: ADR-0008, `overview.md` §4.3, `operations.md` §1.

**Thuật toán đích.**
- **Chọn run phải xác minh** (sau `ZADD`, trong consumer `runs`):
  1. Lọt **top 100** board (`ZREVRANK < 100`) → luôn xác minh, hàng `verify-hi`.
  2. **Bất thường** → `verify-hi`: điểm > p99 board (§3.9); điểm/phút trận > p99,9 của board; nhảy > 1,5× kỷ lục cá
     nhân; tài khoản < 24 h tuổi có điểm > p95; số lệnh/giây hoặc tick không khớp thời gian thực (kiểm rẻ trong request).
  3. **Mẫu ngẫu nhiên 5%** còn lại → `verify-lo` (tỉ lệ là remote config; về 0 khi quá tải — runbook R4/R8).
  4. Board đang bị tấn công → 100% (runbook R6).
- **Hai hàng đợi ưu tiên**: `verify-hi` luôn chạy; `verify-lo` chỉ chạy khi `verify-hi` rỗng và tuổi message < 10 phút,
  quá thì bỏ (mẫu ngẫu nhiên mất được).
- **Chạy lại**: tải replay R2 → giải nén có trần 256 KB → `game-core` headless đúng `SIM_VERSION` → so điểm + checkpoint
  (§3.6). Trần `maxTicks(mode)` và trần thực thể; vượt → `needs_review`.
- **Kết quả**: khớp → `verified`; lệch → `rejected` + gỡ khỏi BXH (§3.9) + tick lệch đầu tiên vào log; lỗi hạ tầng →
  retry 3 lần rồi DLQ.

**Chi phí ước tính** [GĐ][KC]: ~7% run xếp hạng được xác minh (top 100 + ~1% bất thường + 5% mẫu). S2: ~150k run/ngày →
~10k lần/ngày × ~1,5 s CPU ≈ 450 triệu CPU-ms/tháng → ~8–9 USD/tháng theo giá ~0,02 USD/triệu CPU-ms sau phần miễn phí
[KC] — ~2–4% chi phí S2. S3: ~90 USD/tháng. Thông lượng: 5 consumer song song × ~1,5 s → ~12k lần/giờ, đủ cho đỉnh
reset Lệnh làng ở S2.

**Ngưỡng.** ADR-0008 (tỉ lệ từ chối > 5%; CPU xác minh > 30% chi phí Workers) và **ADR-0012** (CPU/replay → giữ TS hay
port phần nóng sang Rust/WASM).

**Giai đoạn.** A2. **Bước đo bắt buộc** trước khi mở A2: ADR-0012.

## 4. Thứ tự nâng cấp (trong bản nâng cấp hệ thống sau v1.0)

| Ưu tiên | Việc | Giai đoạn | Lợi ích đo được |
|---|---|---|---|
| 1 | RNG mulberry32 có seed, tách luồng; Fx dùng RNG riêng; bỏ `Math.random` khỏi logic (§3.5 bước 4–5) | A1b (sớm nhất) | Cùng seed + lệnh → cùng kết quả 100% (hiện 0%); bot cân bằng lặp lại được → đọc được thay đổi ±7 điểm % giữa hai đêm |
| 2 | Tick nguyên + fixed-point + bỏ `hypot/atan2` khỏi logic + thứ tự duyệt cố định + event bus thay `fx.*` (§3.5) | A1b | 0 lệch `stateHash` Node/Chromium/WebKit trên 50 seed × 36.000 tick; CPU tick headless giảm 25–40% (phần Fx đo ở §1) |
| 3 | Replay + `stateHash` checkpoint + runner headless (§3.6) và **đo ADR-0012** | A1b → trước A2 | Replay 10 phút ≤ 2,5 KB trước gzip; số đo CPU/replay trên Worker để chốt TS hay WASM |
| 4 | Pool SoA + nén ổn định + handle `id` + ring buffer + trần thực thể (§3.4) | A1b (trước Vô tận dài) | ~0 cấp phát/tick (hiện ~100 GC nhỏ/10 phút ở 200 quái); heap phẳng sau 60 phút; bộ nhớ sim có trần cứng (chống OOM) |
| 5 | Cache buff trống ngay; lưới ô + danh sách ô phủ khi chạm ngưỡng (§3.3) | A1b / theo ngưỡng | Bỏ O(tháp²)/tick; mục tiêu tick 500 quái + 80 tháp ≤ 1,3 ms trên Android P0 (ước tính hiện 1,4–2,1 ms) |
| 6 | Sinh đợt Vô tận theo ngân sách (§3.7) | cùng tính năng Vô tận | Số quái/đợt ≤ 120; cùng seed → cùng đợt; bot Giỏi trung vị 25–40 đợt |
| 7 | Bot 3 mức song song + Wilson CI (§3.8) | A1b | Ma trận đầy đủ ≤ 12 phút/đêm trên 8 nhân [GĐ] |
| 8 | BXH ZSET, seed HMAC, xác minh chọn lọc (§3.9–3.11) | A2 | `ZREVRANK` O(log n); chi phí xác minh ~2–4% hạ tầng S2 |
| 9 | Flow field số nguyên + gộp field; BFS đa nguồn (§3.1–3.2) | A1b (phần số nguyên) | Bỏ epsilon; tính lại cục bộ chỉ khi > 0,2 ms/bản đồ lớn |

## 5. Checklist phi chức năng (phần thuật toán)

| Nhóm | Trả lời |
|---|---|
| Bộ nhớ / OOM | Pool có trần (§3.4); hàng đợi sinh chờ khi pool đầy; replay đọc tuần tự, hash gộp dồn O(1); Worker xác minh ≤ 64 MB |
| CPU | Ngân sách tick §2; trần `maxTicks`; xác minh ngoài request, có hàng ưu tiên; ngưỡng port ADR-0012 |
| Database | BXH không chạm Postgres khi đọc (Redis + edge cache); gỡ điểm gian lận đọc 1 dòng `best_scores` |
| Disk | Không có disk tự quản; replay R2 có lifecycle (`operations.md` §2) |
| Bảo mật / gian lận | Server tự tính điểm; hash không phải bảo mật; seed HMAC với khoá server; lệnh không hợp lệ → từ chối |
| Client | Tick ≤ 1,3 ms Android P0; ~0 cấp phát/tick; Fx tách khỏi sim |
| Phát hành | Mỗi đổi luật → `SIM_VERSION` + chạy lại bot; server giữ 3 bản sim; test tất định chéo engine hằng đêm |
| Giám sát | Tỉ lệ lệch xác minh, tick lệch đầu tiên, CPU ms/lần xác minh (p50/p95), tuổi message `verify-hi` |

## 6. Câu hỏi mở cho chủ nhân
Đánh số tiếp bảng câu hỏi ở `README.md` (C1–C7 đã có).

| # | Câu hỏi | Khuyến nghị |
|---|---|---|
| C8 | Ngưỡng ~50 ms CPU/lần xác minh replay 10 phút **không khả thi** theo số đo (§1, ADR-0012): cần ≤ 1,4 µs/tick, mã MVP ở tải nhẹ đã ~5,5 µs/tick trên M4, WASM thường chỉ nhanh hơn 1,5–3× [GĐ]. Đồng ý thay bằng ngưỡng theo trần CPU/chi phí Worker (xanh ≤ 1.500 ms, đỏ > 5.000 ms p95)? | Đồng ý |
| C9 | Đổi `SIM_VERSION` ở A1b sẽ làm thay đổi nhẹ cảm giác chơi (tốc bắn làm tròn theo tick, lệch vị trí quái theo seed, rắn con sinh ra bắt đầu đi từ tick sau). Chấp nhận để bot + playtest nhanh chỉnh lại? | Chấp nhận — làm trước khi có kỷ lục xếp hạng nào |
