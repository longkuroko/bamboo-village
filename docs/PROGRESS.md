# Tiến độ phát triển — Thủ Thành Làng Tre (v1.0 Release Candidate — Feature Freeze)

> Tài liệu sống ghi lại mọi thứ **đã làm**, **đang làm**, **kế hoạch ra mắt v1.0 (3 ngày)** và **backlog sau v1.0**. Cập nhật sau mỗi mốc công việc.

## Quyết định đã chốt (14/12/2026 — Feature Freeze v1.0)
- **Đóng băng tính năng v1.0 (Feature Freeze):** Toàn bộ nội dung hiện có trong game được chốt làm **v1.0** (Vùng 1 Đồng bằng Màn 1–4 + Vùng 2 Núi rừng Màn 5–8 = **8 màn**, 6 công trình cấp 1–3, 2 bẫy, 2 kỹ năng, 13 Boss 3 tầng theo lịch không lặp, cốt truyện + 3 tranh Đông Hồ, tài khoản/lưu tiến trình).
- **Mục tiêu ra mắt:** **Release trong 3 ngày tới (dự kiến 17/12/2026).**
- **Nguyên tắc code trong 3 ngày này:** **CHỈ fix bug, cân bằng/ổn định và kiểm thử phát hành** — **KHÔNG** thêm business mới, tính năng mới hay màn chơi mới.
- **Lộ trình sau v1.0 (v1.1+):** Phase 4 (Vùng 3 Sông nước), Phase 5 (Vùng 4 Đình làng cổ), Phase 6 (Vô tận, Lệnh làng, Chợ Tết khoá, Sổ tay, Thành tựu) chuyển sang backlog sau khi release v1.0.
- **Các quy tắc đã chốt và giữ nguyên cho v1.0:**
  - **Tài nguyên:** 2 tài nguyên đang dùng trong v1.0 (**Tre**, **Lúa**; Đá gộp vào Tre, Tháp cấp 3 nâng bằng Tre).
  - **Nền tảng:** tập trung **Web**.
  - **Giao diện Chọn màn:** giữ **dạng thẻ lưới + Tab Vùng** (`FEATURES.mapSelectPainting = false`).
  - **Thứ tự xuất hiện Boss:** mọi Boss (`isBoss`) luôn xuất hiện **cuối đợt** (đi sau toàn bộ quái thường 2.5 giây).

---

## Tổng quan 6 Phase

| Phase | Nội dung chính | Trạng thái |
|---|---|---|
| **Mốc 0** | Tích hợp 13 ảnh Đông Hồ mới (9 ảnh Vùng 1 + 4 ảnh Vùng 2–3) vào `public/art/` & `src/data/art.ts` | ✅ Xong |
| **Phase 1** | Nền móng kỹ thuật: RNG có seed, chuẩn hoá dữ liệu, Object Pool + Spatial Grid, Save v3, Lazy-load ảnh | ⏳ Sắp làm |
| **Phase 2** | Trọn vẹn Vùng 1: Hoạt ảnh/SFX Gọi trâu ✅ · Boss 2 pha & ấn đỏ ✅ · Lợn lòi ✅ · Cốt truyện 3 tranh + thoại + Lời làng ✅ · Bản đồ chọn màn + ảnh 4 tháp ✅ · Cảnh động H5/H6/H9 còn lại ⏳ | 🔄 Đang làm (≈ 85%) |
| **Phase 3** | Vùng 2 Núi rừng (Màn 5–8): 4 màn núi + cảnh + thoại ✅ · Tháp cấp 3 (Tre) ✅ · Gấu ngựa, Ong vò vẽ, Boss Cọp Ba Móng ✅ · Ruộng/Lúa/Sửa đình ✅ · Điếm canh + 3 Dân quân ✅ · Save 8 màn & Tab Vùng ✅ | ✅ Xong |
| **Phase 4** | *(Nhánh `feature/v1.1-dev`)* Vùng 3 Sông nước (Màn 9–12): 4 màn sông + cảnh + thoại Bà Nhàn ✅ · Mưa rào (`R`) ✅ · Lưới đánh cá (`0`) ✅ · Tôm binh lội nước & Boss Cá Trê Tinh 2 pha ✅ · Cây Phúc Làng (Hương khói, 3 nhánh × 5 nút) & Save 12 màn ✅ | ✅ Xong (`feature/v1.1-dev`) |
| **Phase 5** | *(Sau v1.0 — v1.1+)* Vùng 4 Đình làng cổ (Màn 13–16): Ruộng ngập nước, Cua tướng, lũ dâng, Boss cuối 3 pha | ⏸️ Tạm hoãn (sau v1.0) |
| **Phase 6** | *(Sau v1.0 — v1.1+)* Endgame & Sự kiện: Vô tận x3, Lệnh làng, Chợ Tết (4 màn, khoá), Sổ tay, Thành tựu | ⏸️ Tạm hoãn (sau v1.0) |
| **Release v1.0** | **Feature Freeze 3 ngày (14–17/12/2026):** chỉ fix bug, kiểm thử 8 màn × 3 độ khó, ổn định UI/save/audio & phát hành | 🔄 Đang thực hiện |

---

## Đã hoàn thành

### Nền tảng có sẵn trước ngày 14/12/2026
- Nền tảng game 2D Canvas + Vite + TypeScript + Web Audio + font đóng gói (`Alfa Slab One`, `Sarabun`).
- Vùng 1 Đồng bằng 4 màn, 3 độ khó (Dễ / Thường / Ác mộng), Save v2 + migrate v1 → v2.
- 4 tháp (cấp 1–2), 2 bẫy (Cọc nhọn, Hố chông), Luỹ tre + phản hồi uốn đường (`+N/−N` ô, 2 chạm).
- 6 quái + Boss Thuồng luồng con (1 pha) + Rắn độc luồn luỹ + thẻ giới thiệu quái.
- Logic kỹ năng Gõ mõ & Gọi trâu, cảnh quan 4 màn (H1), hiệu ứng trận (H2), một phần vật động (H5), màn kết trận có số liệu & mẹo (H11), gợi ý hạ độ khó (H16).
- Hệ thống tài khoản (email/username) & đồng bộ tiến trình (Hono + PostgreSQL + Docker Compose).

### Hoàn thành ngày 14/12/2026 (đã kiểm xanh 335/335 test + build + check:art + sim smoke)
- [x] **Tích hợp 13 ảnh Đông Hồ mới (`Mốc 0`):**
  - Đưa 12 ảnh `.webp` đạt chuẩn Bảng G vào `public/art/` và đăng ký tại `src/data/art.ts`: `story-03-sen-trau-mong`, `enemy-snake`, `enemy-boar`, `enemy-bear`, `enemy-wasp`, `enemy-boss-tiger`, `enemy-shrimp`, `tower-archer`, `tower-catapult`, `tower-drum`, `tower-forge`, `map-dong-bang`.
  - Xuất riêng `cover-itch-v1.png` (630×500, 211.1 KB) cho trang itch.io (ngoài `public/`).
  - Kiểm dung lượng: `public/art/` = **1261.1 KB / 1945.6 KB**, `dist/` = **1810.0 KB / 3072.0 KB**, `npm run check:art` xanh.
- [x] **Hoạt ảnh & SFX đàn trâu Gọi trâu (`V1-SKL-07`):**
  - Thêm hàm `drawBuffaloCharging` trong `src/game/scenery/mong-buffalo.ts` (4 con trâu lao qua vùng trong 0.85 s, dẫn đầu là trâu Mộng buộc khăn đỏ phất phới).
  - Thêm hiệu ứng `Stampede` trong `src/game/fx.ts` + render tại `src/game/render.ts` + gọi trong `src/game/skills.ts` (tôn trọng "Giảm hiệu ứng").
  - Tổng hợp SFX `'trau'` (tiếng tù và + tiếng chân trâu rầm rập) bằng Web Audio trong `src/core/audio.ts` và nối tại `src/ui/game-screen.ts`.
- [x] **Boss Thuồng luồng con 2 pha & ấn đỏ giới thiệu (`V1-ENM-06, 07` — H7):**
  - Cờ `FEATURES.bossPhase2` (`src/data/features.ts`), thông số `BOSS_PHASE2` (`src/data/enemies.ts`).
  - Dưới ≤ 50% máu: chuyển pha 2 đúng 1 lần, tốc ×1.3, đẻ Rắn con nhanh gấp đôi (6 s → 3 s), thân đổi sắc giận dữ + hơi nước bốc lên, phát banner thông báo; Gọi trâu vẫn chỉ làm chậm.
  - Màn giới thiệu boss kiểu ấn đỏ son ≤ 1.5 s (`boss-seal`) không tạm dừng trận (`src/ui/game-screen.ts`, `src/styles.css`).
  - Nút debug **"Ép boss pha 2"** trong `src/ui/debug-panel.ts`.
- [x] **Quái mới Lợn lòi (`V1-ENM-08..10` — H8):**
  - Chỉ số Bảng L (`ENEMIES.boar`, `BOAR`) trong `src/data/enemies.ts`, `SPAWN_GAP.boar` trong `src/data/config.ts`, cờ `FEATURES.boarEnabled`.
  - Đợt Màn 3 (đợt 5: +3) & Màn 4 (đợt 4: +3, đợt 6: +4) hỗ trợ độc lập 4 tổ hợp cờ trong `src/data/levels.ts`.
  - Cơ chế trong `src/game/enemy-movement.ts` & `knockback.ts`: đi trọn ≥ 3 ô thẳng → lao tốc ×1.8 + bụi + vệt tốc độ; rẽ góc → mất đà & khựng 0.3 s; đang lao chạm luỹ → húc −60 máu đúng 1 lần rồi mất đà; bị Gọi trâu đẩy → mất đà.
  - Sprite riêng `drawBoar` (`src/game/enemy-sprites.ts`), motion (`enemy-motion.ts`), thẻ giới thiệu dùng ảnh `enemy-boar-v1.webp` (`enemy-intros.ts`, `save.ts`), mẹo màn thua (`result-tips.ts`), mục Cách chơi (`how-to-play.ts`), nút debug **"Sinh 5 Lợn lòi"** + **"Sinh 10 Rắn độc"**.
  - Bộ test mới `tests/boss-phase2-boar.test.ts` (7 test) + cập nhật golden master Màn 4 Normal (`tests/golden-game.test.ts`).
- [x] **Hệ thống Cốt truyện, 3 Tranh Đông Hồ, Thoại & Lời làng (`V1-STORY-01..09, 11, 12`, `V1-SKL-08`):**
  - Tạo `src/data/story.ts`: bảng tên tập trung `NAMES` + `resolveStoryText` (đổi 1 chỗ ăn toàn game), 3 Tranh Đông Hồ kèm lục bát (`intro`, `painting3`, `ending`), thoại 4 màn + thoại kết vùng + màn "Còn tiếp: Núi rừng", thoại trong trận (`trauIntro`, `bossPhase2`), 10 câu **"Lời làng"** + `LoiLangPicker` không lặp liền trước (tổng chữ ≤ 600 từ).
  - Tạo `src/ui/story-overlay.ts`: màn Tranh Đông Hồ (có cờ cắt C2 `storyPaintings` + dự phòng khi lỗi ảnh), hộp thoại nhân vật có chân dung SVG khung tròn đỏ son (Mộc, Cụ Từ, Bé Sen, Bác Thạch), màn "Còn tiếp", và `BattleCallout` trong trận.
  - Nối luồng vào `src/main.ts`, `src/ui/game-screen.ts`, `src/ui/result-overlay.ts`, `src/core/save.ts` (`painting3` trong `STORY_KEYS`): lần đầu Màn 1 = Tranh 1 → Thoại Màn 1 → Hướng dẫn; lần đầu Màn 3 = Tranh 3 → Thoại Màn 3 → Đợt 1 thoại Bé Sen + làm nổi nút Gọi trâu; thắng Màn 4 lần đầu = nút "Tiếp" → Thoại kết → Tranh 2 → "Còn tiếp"; Lời làng ở Tạm dừng và màn Thua.
- [x] **Màn Chọn màn dạng Tranh bản đồ (`V1-VIS-08` — H14) & Chân dung 4 tháp:**
  - Tạo `src/ui/level-map.ts`: hiển thị `map-dong-bang-v1.webp` kèm đường nối nét đứt mực + 4 điểm ấn đỏ tương tác (sao theo độ khó, khoá mờ, chuyển qua lại Dạng bản đồ / Dạng thẻ, tự dự phòng về thẻ nếu ảnh lỗi), cờ `FEATURES.mapSelectPainting`.
  - Gắn chân dung Đông Hồ 4 tháp (`tower-archer`, `tower-catapult`, `tower-drum`, `tower-forge`) vào bảng thông tin công trình trong `src/ui/game-screen.ts`.
  - Bộ test mới `tests/story-and-map.test.ts` (7 test). Tổng kiểm thử xanh: **37/37 file · 342/342 test**, `dist/` = **1831.1 KB / 3072.0 KB**, `check:art` xanh.

- [x] **Vùng 2 — Núi rừng (Màn 5–8), Tháp Cấp 3 bằng Tre, 3 Quái/Boss mới, Save 8 màn & Tab Vùng:**
  - **Tháp Cấp 3 (nâng bằng Tre — gộp Đá vào Tre):** `src/data/towers.ts`, `src/game/types.ts`, `src/game/building.ts`, `src/game/render.ts` (`drawTier3Crest`), `src/ui/game-screen.ts` — cả 4 tháp nâng cấp `1 → 2 → 3` (`Nỏ liên châu` 110, `Pháo đá hộc` 170, `Trống hội` 140, `Lò ba ống bễ` 155).
  - **Tái cấu trúc Boss tổng quát (`isBoss` / `broodKind`) & 3 Quái/Boss Vùng 2:** tạo `src/game/mountain-sprites.ts` (`drawBear`, `drawWasp`, `drawBossTiger`); bỏ mọi kiểm tra cứng `kind === 'boss'` chuyển sang `def.isBoss` trong `game.ts`, `enemy-factory.ts`, `enemy-movement.ts`, `skills.ts`, `navigator.ts`, `game-screen.ts`, `scripts/sim.ts`; thêm **Gấu ngựa** (`bear`), **Ong vò vẽ** (`wasp`), **Boss Cọp Ba Móng** (`boss-tiger`, 2 pha + ấn đỏ) cùng thẻ giới thiệu (dùng 3 ảnh Đông Hồ đã tích hợp sẵn), mẹo màn thua, Cách chơi và nút debug.
  - **4 Màn Núi rừng (Màn 5–8), Cảnh núi & Thoại:** tạo `src/data/levels-mountain.ts` (**Màn 5 Lối mòn đỉnh dốc**, **Màn 6 Bản thợ đá**, **Màn 7 Suối cạn**, **Màn 8 Hang cọp**), `src/data/scenes-mountain.ts` + 3 trang trí núi mới `src/game/scenery/mountain-decor.ts` (`pineTree`, `mountainRock`, `stoneCairn`), bổ sung thoại Màn 5–8 + kết Vùng 2 trong `src/data/story.ts`.
  - **Save 8 màn tương thích ngược & Tab Vùng trên Chọn màn dạng thẻ:** mở rộng `LEVEL_COUNT = 8` trong `src/core/save.ts` (tự đệm save v2 cũ 4 màn lên 8 màn, thắng Màn 4 mở đồng thời Màn 5 & Ác mộng); thêm thanh Tab **Vùng 1 · Đồng bằng (Màn 1–4)** / **Vùng 2 · Núi rừng (Màn 5–8)** trên lưới 4 thẻ truyền thống trong `src/main.ts` & `src/styles.css`.
  - **Kiểm thử & cân bằng:** bộ test mới `tests/region2-mountain.test.ts` (13 test). Kiểm xanh toàn bộ: `tsc --noEmit` (0 lỗi), **38/38 file · 363/363 Vitest**, `vite build` (**1849.3 KB / 3072.0 KB**), `check:art` (**1261.1 KB / 1945.6 KB**), và `sim --smoke` (**8/8 màn 100% ✓ · 0 lệch khung**).
- [x] **Hoàn tất Phase 3 — Ruộng lúa + Lúa + Sửa đình & Điếm canh + 3 Dân quân cận chiến:**
  - **Ruộng lúa (`farm`) & Tài nguyên Lúa (`rice`) & Sửa đình (`repairShrine`):** cấu hình `RICE` (`src/data/config.ts`: 20 lúa khởi đầu ở Vùng 2+, 25 lúa sửa +3 máu đình, hồi chiêu 10 s, phím `E`) và tháp `farm` (`Ruộng lúa` → Cấp 3 `Ruộng bậc thang`, thu hoạch `+12/+20/+32 lúa` cuối mỗi đợt); hiển thị Lúa + nút Sửa đình trên HUD, SFX `'harvest'` & `'repair'`.
  - **Điếm canh (`barracks`) & 3 Dân quân cận chiến (`MilitiaSystem`):** module độc lập `src/game/militia.ts` (0 DOM) & sprite `src/game/village-sprites.ts`, gọi 3 dân quân cầm giáo tre chặn & đánh quái đất, triệt tiêu đà lao Lợn lòi, tự hồi sinh sau 9/8/7 s, nâng cấp 3 cấp `Điếm tuần đinh`.
- [x] **Hoàn tất Phase 4 — Vùng 3 "Sông nước" (Màn 9–12) & Cây Phúc Làng (nhánh `feature/v1.1-dev`):**
  - **4 Màn Sông nước (Màn 9–12), Cảnh quan & Cốt truyện Bà Nhàn:** tạo `src/data/levels-river.ts` (**Màn 9 Bãi bồi**, **Màn 10 Bến đò bà Nhàn**, **Màn 11 Bãi sậy**, **Màn 12 Cửa vực**), `src/data/scenes-river.ts` (4 bảng màu riêng, vật động sông nước), thêm nhân vật **Bà Nhàn** (`nhan`) + chân dung SVG Đông Hồ + thoại Màn 9–12 + kết Vùng 3 phát hiện Bá Lộc đánh cắp Ngọc Vực (`src/data/story.ts`, `src/ui/story-overlay.ts`).
  - **Tôm binh lội nước (`shrimp`) & Boss Cá Trê Tinh (`boss-catfish`, 2 pha):** mở rộng tìm đường lội nước `waterCost` / `waterSpeedMul` (`src/game/path.ts`, `navigator.ts`, `enemy-movement.ts`), dùng sẵn ảnh Đông Hồ `enemy-shrimp-v1.webp` cho thẻ giới thiệu; **Cá Trê Tinh** Pha 1 da trơn giảm 35% sát thương mũi tên/cọc nhọn, Pha 2 kỹ năng `mudDisableTower` quẫy bùn tạm tắt tháp tấn công 3 giây (`src/game/boss-abilities.ts`), mở rộng lịch 13+1 Boss không lặp cho Vùng 3.
  - **Kỹ năng Mưa rào (`SKILL_RAIN`, phím `R`) & Bẫy Lưới đánh cá (`NET`, phím `0`):** Mưa rào 7s làm chậm 40% quái đất toàn bản đồ, rút máu xuyên giáp mọi quái bay (Ma trơi, Ong) và dập Bỏng, kèm lớp vẽ mưa chéo Đông Hồ + SFX `'rain'`; Lưới đánh cá (3 lần bền) trói quái đất 2s (sát thương gấp bội lên Tôm binh, làm chậm Boss unstoppable).
  - **Hương khói & Cây Phúc Làng (3 nhánh × 5 nút = 15 phúc lành, đổi điểm miễn phí 100%):** tạo `src/data/blessings.ts` & hộp thoại `src/ui/blessing-modal.ts` (mở từ Menu chính & Chọn màn), tích Hương khói từ sao đạt được + thưởng chơi lại màn cũ, mở rộng `SaveStore` lên **12 màn** (`LEVEL_COUNT = 12`) tương thích ngược save 4/8 màn & đồng bộ `mergeSaves`, thêm Tab **Vùng 3 · Sông nước**.
  - **Kiểm thử & cân bằng:** bộ test mới `tests/region3-river.test.ts` (13 test). Kiểm xanh toàn bộ: `tsc --noEmit` (0 lỗi), **42/42 file · 405/405 Vitest**, `vite build` (**1924.5 KB / 3072.0 KB**), `check:art` (**1261.1 KB / 1945.6 KB**), và `sim --smoke` (**4/4 màn Vùng 3 đều đạt 100% ✓**).

---

## Kế hoạch 3 ngày tới — Release v1.0 (chỉ fix bug & QA, không thêm tính năng)

- [ ] **Ngày 1 (14–15/12) — Quét bug cốt lõi & cân bằng 8 màn:**
  - Chạy kiểm thử mô phỏng (`sim`) toàn bộ 8 màn, đặc biệt kiểm tra lại tỷ lệ thắng **Màn 3** (lần trước đạt 80% sau khi thêm lịch 13 Boss) và **Thằn lằn đá** (nếu cảm giác quá trâu).
  - Kiểm tra thứ tự xuất hiện Boss cuối đợt, kỹ năng của 13 Boss (`boss-abilities.ts`), pha 2 Boss, Lợn lòi, Dân quân, Ruộng lúa & Sửa đình.
- [ ] **Ngày 2 (15–16/12) — Kiểm thử trải nghiệm chơi thực tế (UI/UX, Save, Audio):**
  - Chơi thử từ đầu (save trắng) qua Màn 1 → 8: Cốt truyện, 3 Tranh Đông Hồ, thoại, Tab Vùng, mở khoá màn & độ khó Ác mộng, migrate save cũ.
  - Kiểm tra responsive/co giãn màn hình, phím tắt (`E`, `Space`, số chọn tháp), âm thanh Web Audio, và không có lỗi console khi chơi không có `?debug=1`.
- [ ] **Ngày 3 (16–17/12) — Đóng gói & Phát hành v1.0:**
  - Chạy full gate: `tsc --noEmit`, `vitest run`, `vite build`, `check:art`, `sim --smoke`.
  - Xác nhận bản build production (`vite preview`), cấu hình deploy/hosting (web tĩnh hoặc kèm backend tài khoản) và release v1.0.

## Backlog sau v1.0 (v1.1+ — tạm đóng băng, không code trong 3 ngày tới)

- [x] **Phase 4 (Vùng 3 — Sông nước, Màn 9–12):** đã hoàn thành trên nhánh `feature/v1.1-dev` *(lưu ý cân bằng buổi sau: cân nhắc bỏ `+1 Hương khói` khi chơi lại màn cũ để tránh farm Màn 1 mở full Cây Phúc Làng sớm)*.
- [x] **Phase 5 (Vùng 4 — Đình làng cổ, Màn 13–16):** đã hoàn thành trên nhánh `feature/v1.1-dev` (Ruộng ngập nước, Cua tướng, lũ dâng, Boss cuối Thuồng luồng 3 pha, kết truyện chính, Save 16 màn).
- [ ] **Phase 6 (Endgame & Sự kiện):** Vô tận ("Canh thâu") x3, Lệnh làng offline, Gói **Chợ Tết (4 màn, khoá)** (đã lưu bản nháp ý tưởng tại [tet-event-plan.md](product/design/tet-event-plan.md), tạm hoãn code để tập trung mạch game chính), Sổ tay làng, Thành tựu.
- [ ] **Màn Ẩn Cuối — *Đêm Hội Ngọc Vực* (Easter Egg 15 đợt):** Mở bằng **Mảnh Ngọc Vực (3 sao)**, bố cục Đình ở giữa 4 hướng, **Chu kỳ 3 Pha Trăng** (Trăng Thường / Trăng Tròn / Huyết Nguyệt) & **"Sự trợ giúp của thần linh" (Tứ Linh Long–Lân–Quy–Phụng)** mở qua nhiệm vụ trong trận — chi tiết tại [secret-final-level.md](product/design/secret-final-level.md).
- [ ] **Nốt Phase 1–2:** RNG có seed + replay cơ bản, cảnh động & âm nền Vùng 1 (`H5`, `H6`, `H9`), Save v3.

---

## Chờ đủ thông tin / tài nguyên để làm tiếp (Blocked / Pending Info)

| Hạng mục | Đang chờ gì | Khi có đủ sẽ làm gì tiếp |
|---|---|---|
| **17 ảnh Vùng 2–4 còn lại** | Chờ quota tạo ảnh reset (**~15:35 ngày 14/12/2026**): Boss Cá Trê Tinh, Cua tướng, Boss cuối Thuồng luồng; 4 công trình/bẫy (Ruộng, Điếm canh, Lưới, Ruộng ngập); 3 bản đồ vùng (V2–V4); 7 tranh truyện (Tranh 4–10) | Tạo xem trước → chủ nhân duyệt → nén `.webp` vào `public/art/` + cập nhật `src/data/art.ts` (và nới trần/lazy-load theo vùng) |
| **7 ảnh Gói Chợ Tết** | Chờ hoàn thiện mạch game chính, duyệt bản nháp [tet-event-plan.md](product/design/tet-event-plan.md) + quota tạo ảnh | Tạo 7 ảnh Chợ Tết (bản đồ, 2 tranh, 3 quái Tết, Boss Lão Niên) → đưa vào `public/art/events/tet/` (lazy-load khi mở sự kiện) |
| **Trang `/privacy` & màn Thông tin** | Chờ chủ nhân cung cấp **email liên hệ** (`CREDITS.contactEmail`) và cấu hình analytics (nếu bật) | Điền email vào `src/data/credits.ts`, tạo `public/privacy/index.html` và module `src/core/analytics.ts` |
| **Chốt tên riêng / giọng kể (Q3)** | Hiện dùng bộ tên trong `story.md` (Trúc Nguyệt, Mộc, Cụ Từ, Bé Sen, Mộng, Anh Lực, Bác Thạch, Bà Nhàn, Bá Lộc) | Toàn bộ sẽ gom vào 1 bảng `id → tên` trong `src/data/story.ts` để đổi một chỗ ăn toàn game |
| **Chỉnh nhỏ Boss Cọp Ba Móng** | Bàn chân giơ cao hiện có 4 móng (bàn chân dưới có 3 móng) — chờ chủ nhân quyết có cần sửa không + quota hồi | Chỉnh đúng 3 móng trên bàn chân giơ cao rồi xuất `enemy-boss-tiger-v2.webp` nếu cần |

---

## Nhật ký làm việc (Worklog)
- **2026-12-14 (lô 1):** Chốt replan v1.0 All-in-One (Web) + lập kế hoạch chi tiết Chợ Tết dạng khoá; tạo 13 ảnh Đông Hồ xem trước (chạm quota tạo ảnh lúc ~11:05, reset ~15:35); nén & tích hợp 12 ảnh `.webp` vào `public/art/` + xuất `cover-itch-v1.png`; hoàn thiện hoạt ảnh & SFX đàn trâu **Gọi trâu** (`V1-SKL-07`); cài đặt **Boss Thuồng luồng con 2 pha + ấn đỏ** (`V1-ENM-06, 07`) và **quái mới Lợn lòi** (`V1-ENM-08..10`); kiểm xanh `typecheck`, `335/335` Vitest, `vite build` (1.81 MB), `check:art` (1.26 MB), và `sim --smoke` (0 lệch khung).
- **2026-12-14 (lô 2):** Hoàn thành **Hệ thống Cốt truyện, 3 Tranh Đông Hồ, Thoại 4 màn & trong trận, Lời làng** (`src/data/story.ts`, `src/ui/story-overlay.ts`), **Màn Chọn màn dạng Tranh bản đồ Đồng bằng** (`src/ui/level-map.ts`) và gắn **chân dung 4 tháp Đông Hồ** vào bảng thông tin công trình; kiểm xanh `tsc --noEmit` (0 lỗi), **37/37 file · 342/342 Vitest**, `vite build` (1831.1 KB), `check:art` (1261.1 KB), và `sim --smoke` (0 lệch khung).
- **2026-12-14 (lô 2b):** Theo góp ý chủ nhân, đặt `FEATURES.mapSelectPainting = false` để trả màn Chọn màn về dạng lưới thẻ như cũ (ghi vào quyết định đã chốt); sẵn sàng bắt đầu code **4 màn MỚI của Vùng 2 — Núi rừng (Màn 5–8)**.
- **2026-12-14 (lô 3):** Hoàn thành lô lớn **Vùng 2 — Núi rừng (Màn 5–8)**: **Tháp Cấp 3 nâng bằng Tre** (`Nỏ liên châu`, `Pháo đá hộc`, `Trống hội`, `Lò ba ống bễ`), refactor hệ thống Boss tổng quát (`isBoss` / `broodKind`), thêm **Gấu ngựa**, **Ong vò vẽ** & **Boss Cọp Ba Móng** (sprite canvas + chân dung Đông Hồ + 2 pha + ấn đỏ), 4 bản đồ núi + 3 vật trang trí núi (`pineTree`, `mountainRock`, `stoneCairn`) + thoại Màn 5–8, mở rộng Save v2 lên 8 màn (tương thích ngược save 4 màn) và thêm **Tab Vùng** trên màn Chọn màn dạng thẻ truyền thống; kiểm xanh `tsc --noEmit`, **38/38 file · 363/363 Vitest**, `vite build` (1849.3 KB), `check:art` (1261.1 KB), `sim --smoke` (**8/8 màn 100% ✓ · 0 lệch khung**).
- **2026-12-14 (lô 4):** Hoàn tất toàn bộ **Phase 3 (Vùng 2 — Núi rừng)** bằng **Ruộng lúa + Tài nguyên Lúa + Sửa đình** (phím `E`, thu hoạch cuối đợt, nâng cấp 3 cấp `Ruộng bậc thang`) và **Điếm canh + 3 Dân quân cận chiến** (`src/game/militia.ts`, `src/game/village-sprites.ts`, chặn & đánh quái đất, tự hồi sinh, nâng cấp 3 cấp `Điếm tuần đinh`); kiểm xanh `tsc --noEmit`, **39/39 file · 369/369 Vitest**, `vite build` (**1863.6 KB / 3072.0 KB**), `check:art` (**1261.1 KB / 1945.6 KB**), và `sim --smoke` (**8/8 màn 100% ✓ · 0 lệch khung**).
- **2026-12-14 (lô 4b):** Sửa cơ chế xuất Boss ở [src/game/wave-spawner.ts](../src/game/wave-spawner.ts) & [src/data/levels.ts](../src/data/levels.ts) để **mọi Boss luôn xuất hiện cuối đợt (đi sau toàn bộ quái thường 2.5 giây)** thay vì đi cùng đầu đợt; kiểm xanh `tsc --noEmit`, **41/41 file · 384/384 Vitest**, `vite build`.
- **2026-12-14 (chốt v1.0 Feature Freeze):** Chốt toàn bộ trạng thái hiện tại là **v1.0 RC**, lên lịch release trong 3 ngày (14–17/12/2026). Đóng băng tính năng mới/màn mới (đẩy Phase 4–6 sang v1.1+); từ nay đến release chỉ tập trung fix bug, cân bằng & QA phát hành.
- **2026-12-14 (lô 5 — nhánh `feature/v1.1-dev`):** Thiết kế chi tiết Màn Ẩn Cuối 15 đợt ([secret-final-level.md](product/design/secret-final-level.md)) kèm 9 ảnh phác thảo Đông Hồ (Tứ Linh, Bản đồ Đêm Hội Ngọc Vực, Tranh *Tứ Linh Chầu Đình*, 3 Boss độc quyền); đồng thời hoàn thành toàn bộ **Phase 4 — Vùng 3 "Sông nước" (Màn 9–12)**: 4 bản đồ sông nước + cảnh quan + thoại **Bà Nhàn**, **Tôm binh** lội nước, **Boss Cá Trê Tinh** (da trơn Pha 1 & quẫy bùn tắt tháp Pha 2), kỹ năng **Mưa rào** (phím `R`), bẫy **Lưới đánh cá** (phím `0`), **Hương khói & Cây Phúc Làng** (3 nhánh × 5 nút, đổi điểm miễn phí 100%), Save 12 màn tương thích ngược & Tab Vùng 3; kiểm xanh `tsc --noEmit` (0 lỗi), **42/42 file · 405/405 Vitest**, `vite build` (1924.5 KB / 3072.0 KB), `check:art` (1261.1 KB / 1945.6 KB), và `sim --smoke` (**100% ✓ trên cả 4 màn Vùng 3**).
- **2026-12-15 (lô 6 — nhánh `feature/v1.1-dev`):** Merge `main` (giữ tắt `riceRepair`, thay 3 nút Cây Phúc Làng sang Tre/Dân quân/Kỹ năng, cố định ngân sách Cây Phúc Làng `20` điểm); hoàn thiện **Ấn Ngọc Vực 16 vết nứt** (3 sao từ Thường trở lên, tự cất kho nếu bỏ qua nút nhận, hiệu ứng 2 nhịp + 16 thông điệp); hoàn thành **Phase 5 — Vùng 4 "Đình làng cổ" (Màn 13–16)**: 4 màn + cảnh quan + thoại kết truyện hoà giải, **Cua tướng** hào quang giáp, **Ruộng ngập nước**, **Boss cuối Thuồng luồng 3 pha** + Lũ dâng, Save 16 màn & Tab Vùng 4.
