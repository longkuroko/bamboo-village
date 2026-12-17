# Kế hoạch Cân bằng game & Refactor code (15/12/2026)

> Trạng thái: **bản đề xuất, chưa sửa source code.** Làm theo thứ tự: **Cân bằng (B0 → B3) trước, Refactor (R0 → R7) sau khi ra mắt v1.0.**
> Nhánh khảo sát: `feature/v1.1-dev` (có 31 file sửa và 7 file mới chưa commit).

---

## 0. Hiện trạng đã đo (15/12/2026)

| Kiểm tra | Kết quả |
|---|---|
| `tsc --noEmit` | 0 lỗi |
| Vitest | 45/45 file · 434/434 test xanh |
| `vite build` | xanh · JS 394 KB (gzip 127 KB) · `dist/` 1986 KB / 3072 KB |
| `check:art` | xanh · `public/art/` 1261 KB / 1946 KB |
| `sim --smoke` | **5/16 màn lệch khung** |
| `check:server` | chưa chạy |

`sim` ở độ khó Thường, bot Khá, 40 lượt mỗi màn (khung đạt: 90–100%):

| Màn | Thắng | Gãy chủ yếu ở | Boss theo lịch (đợt: loại, hpScale) |
|---|---|---|---|
| 2 Bến sông | 43% | đợt 7/7 (23 lần) | 3: wasp-scout 0.85 · silver-boar 0.85 · alpha-bear 0.72 |
| 4 Gò đình | **3%** | đợt 9/9 (37 lần) | 3: rat-king 1 · wasp-queen 1 · boss 1 |
| 8 Hang cọp | 33% | đợt 6 (19), đợt 9 (6) | 3: wasp-scout · wasp-queen · boss-tiger |
| 14 Chợ làng ngập | 65% | đợt 7 (10), đợt 5 (4) | 3: wasp-scout · wasp-queen · iron-tiger |
| 16 Đình làng cổ | 23% | đợt 4 (16), đợt 8 (8) | 3: water-snake · great-wisp · dragon |

Bot Ngây thơ ở Màn 2 thắng 5%, trong khi khung đòi từ 80%.

**Thử nghiệm đã làm và hoàn nguyên:** giảm `hpScale` Boss ở Màn 2, 4, 8, 16 xuống khoảng 0.6–0.9.
- Kết quả: Màn 2 từ 43% còn 35%, Màn 4 từ 3% lên 25%, Màn 8 từ 33% lên 53%, Màn 16 từ 23% lên 33%.
- **Kết luận:** riêng máu Boss không phải đòn bẩy chính. Vấn đề nằm ở **kinh tế (tre khởi đầu)** và **mật độ quân ở các đợt gãy**.

**Nguyên nhân gốc (giả thuyết, cần xác nhận ở B0):**
1. `bossScheduleEnabled` chèn đợt đệm (`scheduleExtraWaves`) và 3 Boss vào mọi màn. Các màn Vùng 1 được cân bằng trước khi có lịch Boss, nên tre khởi đầu và quân thường không được hạ tương ứng.
2. Hệ số toàn cục ở Thường đã tăng độ khó: `waveHpStep = 0.02` (đợt 9 +16% máu) và `speedMul = 1.02`.
3. **Thước đo lệch:** bot Khá (`scripts/sim.ts`) chỉ xây Nỏ, Máy bắn đá, Lò rèn, Trống và dùng Gõ mõ, Gọi trâu. Nó **không** dùng Điếm canh/Dân quân, Lưới, Mưa rào, Cây Phúc Làng. Các màn Vùng 2–4 vì vậy bị đo khó hơn thực tế, và chỉnh theo số này dễ làm game quá dễ.

---

## Phần A — Kế hoạch cân bằng

### B0. Sửa thước đo trước (chỉ đụng `scripts/`, không đổi gameplay)

| # | Việc | Lý do |
|---|---|---|
| B0.1 | `sim --level` nhận danh sách (`2,4,8`) và sửa dòng hướng dẫn (`<1-4\|all>` đã cũ) | Chạy nhanh đúng các màn cần chỉnh |
| B0.2 | Bot Khá biết xây Điếm canh, đặt Lưới ở màn có, dùng Mưa rào ở màn có `skills.rain`, nâng Cấp 3 | Đo đúng sức người chơi khá ở Vùng 2–4 |
| B0.3 | Thêm cột chẩn đoán: máu đình mất theo từng đợt, Boss còn sống khi đình vỡ, tre dư cuối đợt | Biết màn gãy vì thiếu tre, vì quân thường hay vì Boss |
| B0.4 | Ghi **baseline** 50 lượt × 16 màn × 3 độ khó × 2 bot vào `docs/it/balance/baseline-2026-12-15.md` | Mốc so sánh cho mọi lần chỉnh |

Tiêu chí xong: `npm run check` vẫn xanh và golden master không đổi (vì chưa đổi `src/`).

> **✅ B0 xong (15/12/2026)**, kết quả ở [baseline-2026-12-15.md](../it/balance/baseline-2026-12-15.md). Những điểm khác so với dự kiến:
> - Bot Khá **đã** dùng Mưa rào và nâng Cấp 3 từ trước. B0.2 chỉ thêm Lưới/Ruộng ngập (bằng tre dư) và cờ `--barracks`, vì Điếm canh làm bot yếu đi.
> - Thêm `--seed` (mặc định 1): `sim` tất định mà không cần sửa `src/`. Sai số do nhiễu giữa các lần chạy không còn, nhưng mẫu nhỏ vẫn có thể lệch so với tỉ lệ thật.
> - **Phát hiện quan trọng cho B1:** đường cong độ khó bị ngược. Vùng 1 quá khó ở Thường (Màn 2: 40%, Màn 3: 70%, Màn 4: 10%), trong khi Vùng 2–4 quá dễ ở Ác mộng (bot Khá 84–100% ở 9 màn, khung 10–40%). Vì vậy B1 phải chỉnh theo từng màn. Không được đụng hệ số toàn cục của Thường trước.
> - **Chủ nhân quyết (15/12/2026):** giữ khung bot Ngây thơ ở Thường là **≥ 60% cho mọi màn từ Màn 3 trở đi**, gồm cả Vùng 2–4. Hệ quả: theo baseline, 11 màn đang ở mức 0–58% cho bot Ngây thơ (Màn 3–6, 8–16), nên B1/B2 phải làm các màn này dễ hơn cho người chơi chỉ xây Nỏ. Đồng thời không được làm Ác mộng dễ thêm, vì Ác mộng ở Vùng 2–4 vốn đã quá dễ.

### B1. Cân bằng màn v1.0 (Màn 1–8), ưu tiên cao vì hạn ra mắt 17/12

**Nhánh:** chỉnh trên nhánh release v1.0 (`main`), rồi merge sang `feature/v1.1-dev`.

**Thứ tự đòn bẩy:** mỗi lần chỉ đổi **1 đòn bẩy cho 1 màn**, chạy lại 50 lượt rồi ghi kết quả.

1. **Tre khởi đầu** (`startBamboo` trong `src/data/levels*.ts`). Ít rủi ro nhất và không đổi cảm giác đợt.
2. **Thành phần đợt gãy:** bớt quân thường ở đúng đợt có Boss, không bớt Boss.
3. **Máu Boss:** chuyển `computeBossHpScale` từ `if (levelId === …)` sang dữ liệu theo màn (xem R1), rồi mới chỉnh.
4. **Hệ số toàn cục Thường** (`waveHpStep`, `speedMul`): đổi cuối cùng, vì ảnh hưởng cả 16 màn.

**Giá trị khởi điểm đề xuất** (giả thuyết, phải xác nhận bằng `sim`):

| Màn | Đề xuất bước 1 | Nếu chưa đạt thì bước 2 |
|---|---|---|
| 2 | `startBamboo` 250 → 300 (Màn 3 có 300 tre và đạt 100%) | Đợt 7: `wisp 10 → 7`, `tiger 5 → 4` |
| 4 | `startBamboo` 350 → 400 | Boss cuối `hpScale` khoảng 0.85, bớt hộ tống đợt 9 (`rat 10 → 6`) |
| 8 | Bớt quân thường đợt 6 (đợt có Boss trung bình) | `startBamboo` +50 |
| 1, 3, 5, 6, 7 | Giữ nguyên, chỉ kiểm tra không bị dễ quá (3★ < 100% ở bot Khá) | — |

**Tiêu chí đạt B1** (50 lượt):
- Thường: bot Khá ≥ 90%; bot Ngây thơ ≥ 90% (Màn 1), ≥ 80% (Màn 2), ≥ 60% (Màn 3–8).
- Dễ: bot Khá ≥ 98%, bot Ngây thơ ≥ 85%.
- Ác mộng: bot Khá 10–40%. Không được biến Ác mộng thành dễ khi tăng tre.
- Sau khi chỉnh, cập nhật golden master `tests/golden-game.test.ts` có chủ đích và ghi lý do trong commit.

> **✅ B1 xong (15/12/2026) trên `feature/v1.1-dev`, cho cả 16 màn** (B1 và phần số liệu của B2 được làm gộp), chi tiết ở [b1-2026-12-15.md](../it/balance/b1-2026-12-15.md).
> - Số ô lệch khung giảm từ 46 xuống 4; `sim --smoke` không còn ô lệch.
> - Đòn bẩy dùng: `hpMul` và `startBamboo` theo màn, cộng trường mới `nightmareHpMul` (chỉ áp ở Ác mộng). Không đổi hệ số toàn cục.
> - Còn lại: bot Ngây thơ thắng Ác mộng 8–18% ở Màn 2, 8, 14, 16 (khung ≤ 5%). Riêng máu không sửa được, cần đổi thành phần đợt (B2).

### B2. Cân bằng Màn 9–16 (nhánh `feature/v1.1-dev`, sau khi xong B0.2)

- Đo lại bằng bot đã biết dùng Mưa rào, Lưới, Dân quân. Có thể Màn 14 và 16 tự đạt mà không cần chỉnh.
- Màn còn gãy: Màn 16 đợt 4 (Boss yếu xuất hiện sớm), Màn 14 đợt 7. Áp cùng thứ tự đòn bẩy như B1.
- Kiểm tra thêm **Cây Phúc Làng**: chạy `sim` có và không có phúc lành, để phúc lành là phần thưởng chứ không phải điều kiện bắt buộc để thắng.
- Mục treo từ `PROGRESS.md`: cân nhắc bỏ `+1 Hương khói` khi chơi lại màn cũ (chống farm Màn 1).

### B3. Xác nhận & chốt

1. `npm run check` xanh (gồm `check:server`).
2. Chơi tay Màn 1 → 8 ở Thường từ save trắng. Ghi cảm nhận các đợt gãy cũ (2/7, 4/9, 8/6).
3. Cập nhật `docs/PROGRESS.md`: bảng `sim` mới, số test, các giá trị đã đổi.
4. Commit nhỏ theo màn, ví dụ `fix(V1-BAL-02): Màn 2 tăng tre khởi đầu 250 → 300`.

**Rủi ro:**
- Mẫu nhỏ thì nhiễu: ở mức ~90%, 50 lượt sai số khoảng ±8%. Màn sát ngưỡng thì chạy 100 lượt.
- Tăng tre ở Thường cũng làm tăng tre ở Ác mộng (`bambooMul = 1.0`), nên phải đo lại Ác mộng mỗi lần.
- Golden master thay đổi ở mọi lần chỉnh. Không được cập nhật hàng loạt mà không xem diff.

---

## Phần B — Kế hoạch refactor (sau khi ra mắt v1.0, không làm trong giai đoạn đóng băng)

**Nguyên tắc chung:**
- Mỗi bước giữ nguyên hành vi: golden master và `sim --smoke` phải ra **y hệt** trước và sau, trừ R5.
- Mỗi bước là 1 PR riêng, review được trong khoảng 30 phút.
- Không trộn refactor với chỉnh cân bằng trong cùng commit.

| # | Việc | Phạm vi | Lợi ích | Rủi ro |
|---|---|---|---|---|
| **R0** | Commit 38 file đang dở trên `feature/v1.1-dev` theo nhóm logic (Vùng 4, Ấn Ngọc Vực, Cây Phúc Làng, test) | git | Có điểm quay lại an toàn trước khi refactor | Thấp |
| **R1** | Bỏ các nhánh `if (level.id === N)` (22 chỗ) sang dữ liệu: `bossHpScale` theo màn trong `LevelDef`; truyện kết vùng (Màn 4/8/12/16) thành `endingStoryKey` trong `REGIONS`; gợi ý đợt 1 (Màn 3 Gọi trâu, Màn 9 Mưa rào) thành trường `introHint` | `boss-scheduler.ts`, `main.ts`, `game-screen.ts`, `levels.ts` | Thêm màn hay vùng mới chỉ cần sửa dữ liệu; cân bằng máu Boss nằm cạnh dữ liệu màn | Thấp |
| **R2** | Tách `src/ui/game-screen.ts` (1507 dòng) thành: `HudView` (`updateHud`), `InfoPanel` (`renderInfo`, `positionInfo`, tooltip), `InputController` (`bindInput`, `key`, `tap`, `tryPlace`), `BattlePresenter` (`onGameEvent`, banner, `showResult`). `GameScreen` chỉ giữ vòng đời và vòng lặp khung | `src/ui/` | Mỗi file < 400 dòng, dễ test logic HUD | Trung bình (nhiều trạng thái DOM dùng chung) |
| **R3** | Tách `src/game/render.ts` (1390 dòng): `drawParticles` (~215 dòng), projectiles, enemies, overlay (placement, selection, paths) thành module riêng; `Renderer` chỉ điều phối các lớp vẽ | `src/game/` | Dễ thêm hiệu ứng vùng mới | Thấp (vẽ không ảnh hưởng mô phỏng) |
| **R4** | Tách `App` trong `src/main.ts` (764 dòng): màn Chọn màn (`buildLevels`, `renderRegionBar`, `renderLevelCards`) và `AccountController` (`setupAccount` …) | `src/main.ts`, `src/ui/` | `main.ts` chỉ còn điều hướng màn hình | Thấp |
| **R5** | Mô phỏng tất định: thay 26 lời gọi `Math.random()` trong logic (`boss-abilities`, `building`, `combat`, `enemy-factory`, `enemy-movement`) bằng RNG có seed truyền qua `BattleContext`; giữ `Math.random` cho `fx` và `render` (chỉ hình ảnh) | `src/game/` | Đúng ADR-0003 và Phase 1; `sim` lặp lại được, bớt nhiễu khi cân bằng | **Cao:** đổi golden master và kết quả `sim`, nên cần chạy lại baseline B0.4 sau khi làm |
| **R6** | Rà 76 chỗ `kind === '…'` trong `src/game/`: chỗ nào là "thuộc tính của loại quái/tháp" thì chuyển thành cờ trong `ENEMIES`/`TOWERS` (như đã làm với `isBoss`, `broodKind`) | `src/game/`, `src/data/` | Thêm quái mới không phải sửa nhiều file | Trung bình |
| **R7** | Dọn công cụ: chia `src/styles.css` (3739 dòng) theo màn hình; cân nhắc `isolate: false` cho Vitest (nhanh hơn khoảng 0.7 s); cập nhật `CLAUDE.md` và `README.md` theo cấu trúc mới | config, CSS | Bảo trì dễ hơn | Thấp |

**Thứ tự đề xuất:**
- **R0 → R1** (R1 giúp ích cho B2).
- **R3 → R4 → R2** (dễ trước, khó sau).
- **R6**.
- **R5** làm riêng ngay trước Phase 6 (Vô tận/Lệnh làng cần replay), kèm đo lại cân bằng.

**Tiêu chí xong mỗi bước R:**
- `npm run check` xanh.
- Golden master không đổi (trừ R5).
- Không file nào trong `src/` vượt 600 dòng sau R2–R4.

---

## Lịch gợi ý

| Thời điểm | Việc |
|---|---|
| 15–16/12 | B0 (công cụ đo) → B1 (Màn 1–8) |
| 16–17/12 | B3 cho v1.0 → ra mắt v1.0 |
| Sau ra mắt | R0 → R1 → B2 (Màn 9–16) → R3, R4, R2, R6 → R5 trước Phase 6 |
