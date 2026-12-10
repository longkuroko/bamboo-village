# Kỹ thuật: Thủ Thành Làng Tre v1.0

Ngày: 2026-12-10 · Lập bởi: orion · Trạng thái: **bản nháp, chờ chủ nhân duyệt**
**[GĐ]** = giả định; **[KC]** = số liệu/chính sách bên ngoài cần kiểm chứng lại trước khi chốt.

> **Cập nhật 10/12/2026: kế hoạch rút gọn 4 tuần, xem `business/roadmap.md`.** Bảng dưới **ghi đè** các mục tương ứng cho
> v1.0 gọn; phần còn lại của tài liệu là thiết kế đích cho v1.1+ (đánh dấu **[Dời v1.1+]**).

> **Cập nhật 11/12/2026:** kiến trúc dài hạn (web + mobile + backend) nay do andromeda quản lý ở `architecture/`.
> Từ v1.1 trở đi, `architecture/` là nguồn chính; file này chỉ còn giá trị cho phần "Kỹ thuật v1.0 gọn".
> §2 (npm workspaces) **bị thay bởi ADR-0001**, §3 (Cloudflare D1) **bị thay bởi ADR-0006** (Neon Postgres).

## Kỹ thuật v1.0 gọn (launch 7/1/2027)
| Hạng mục | v1.0 gọn | Thiết kế đầy đủ (mục) |
|---|---|---|
| Cấu trúc code | **Giữ nguyên cấu trúc MVP** (`src/data`, `src/game`, `src/ui`, `src/core`); không monorepo, không tách `sim`, chưa thay `Math.random` | §2 **[Dời v1.1+]**, làm trước backend |
| Dữ liệu màn | Thêm màn vào `src/data/levels.ts` như MVP; màn 3 mới chèn trước Gò đình | JSON + schema §2 **[Dời v1.1+]** |
| Độ khó | Bảng hệ số toàn cục (máu, tre đầu, có thể tốc quái) nhân lên `hpMul`/`startBamboo` sẵn có; lưu sao theo màn × độ khó | `difficulty.json` §2 |
| Lưu trữ | Key `save:v2`, chuyển từ v1: sao màn 3 cũ → màn 4, mở khoá màn 3 mới nếu đã qua màn 2; save hỏng → mặc định | §2 (phần SaveAdapter dời) |
| Kỹ năng/quái mới | Gọi trâu: dùng lại khung hồi chiêu của Gõ mõ; đẩy lùi quái đất theo đường đi ngược, không đẩy qua luỹ, boss chỉ bị chậm. Rắn độc (Should): chi phí ô luỹ ≈ ô Đường trong tìm đường | — |
| Cốt truyện | Thoại + lời đề viết trong **một file dữ liệu riêng** (vd `src/data/story.ts`) để dịch sau; 2 tranh tĩnh vẽ bằng Canvas/SVG trên nền giấy, tải cùng bản build | Tranh thuê §5 **[Dời v1.1+]** |
| Backend, BXH, chống gian lận, đồng bộ | **Không có** | §3, §4 **[Dời v1.1+]** |
| Analytics/lỗi | Cloudflare Web Analytics (thống kê trang, không cookie **[KC]**) + dịch vụ đếm sự kiện không cookie (vd GoatCounter, miễn phí cho dự án phi thương mại **[KC]**) cho `tutorial_step`, `level_start/end/quit`, `skill_use`, `js_error` (gộp theo thông điệp lỗi). Không ID lâu dài, không dữ liệu cá nhân | §7 **[Dời v1.1+]** |
| Hosting | Cloudflare Pages (gói miễn phí, static) cho domain + `butler push` lên itch.io; cùng một bản build (`base './'` đã có) | §10 |
| Âm thanh | Phương án A (tổng hợp); thêm SFX Gọi trâu (tiếng tù và/trâu), Rắn độc | §6 phương án B **[Dời v1.1+]** |
| i18n / tiếng Anh | **Không làm.** Chữ hiện viết cứng trong `ui/game-screen.ts`, `main.ts`, `tutorial.ts`, `data/*` → tách chuỗi ~2–3 ngày, để v1.1 | §9 **[Dời v1.1+]** |
| PWA, SDK cổng, quảng cáo | Không làm | §8 **[Dời v1.1+]** |
| Test/CI | Thêm Vitest (logic mới, chuyển save) + script mô phỏng headless chạy bằng Node cho cân bằng; GitHub Actions: typecheck + build + Vitest; Pages tự deploy mỗi nhánh | §10 |
| Ngân sách dung lượng | Giữ ~300–400 KB (không asset ngoài) | §10 |

## Tóm tắt khuyến nghị (thiết kế đầy đủ — phần lớn **[Dời v1.1+]**)
| Hạng mục | Khuyến nghị |
|---|---|
| Engine/khung | **Giữ Vite + TypeScript strict + Canvas 2D + HTML/CSS UI**, tái cấu trúc: tách `sim` (logic thuần, tất định) khỏi `client` (vẽ/UI) |
| Backend | **Cloudflare** (Pages + Workers + D1 + Queues), ~5 USD/tháng |
| Chống gian lận | Gửi **replay (danh sách lệnh)** thay vì điểm; Worker mô phỏng lại bằng chính code `sim` |
| Hình ảnh | Giữ vẽ bằng code cho tháp/quái/bản đồ; **thuê hoạ sĩ** cho 8–10 tranh tĩnh + key art/thumbnail |
| Âm thanh | Giữ SFX tổng hợp Web Audio; nhạc: nâng cấp tổng hợp ngũ cung theo vùng (mặc định) hoặc thuê nhạc sĩ (tuỳ chọn) |
| Analytics/lỗi | Tự thu sự kiện ẩn danh qua Worker → Workers Analytics Engine; báo lỗi tự viết, không bên thứ ba |
| PWA | Chỉ bản domain riêng; tắt trên bản cổng |
| Test/CI | Vitest + bot mô phỏng headless + Playwright; GitHub Actions; deploy Cloudflare Pages có preview mỗi PR |

## 1. Giữ stack hay chuyển engine?
| Phương án | Ưu | Nhược | Hợp với dự án? |
|---|---|---|---|
| **Giữ Canvas 2D tự viết (MVP)** | Đã chạy 60 FPS với 50 quái, build ~300 KB; code đã quen; vẽ bằng code hợp Canvas 2D; logic thuần TS dễ chạy headless/trên Worker | Tự lo scene/tween/particle; Canvas 2D có giới hạn khi có hàng trăm hạt hiệu ứng trên máy yếu | **Có** |
| Phaser 3/4 | Có sẵn scene, tween, input, loader, particle; cộng đồng lớn | Thêm ~1 MB (≈ 300+ KB gzip) **[KC]**; phải viết lại phần vẽ + vòng lặp; game loop của Phaser khó tách để mô phỏng tất định trên server | Không — chi phí viết lại > lợi ích |
| PixiJS v8 | Render WebGL/WebGPU rất nhanh, nhiều sprite/hạt | Chỉ là lớp render; hợp asset sprite hơn vẽ path; thêm ~200–450 KB **[KC]** | **Phương án dự phòng** cho lớp render |
| Godot/Unity web export | Editor mạnh | Bản web nặng (nhiều MB), khởi động chậm, chạy kém trên iOS Safari, mất code MVP | Không |

**Quyết định đề xuất:** giữ stack MVP. Trừu tượng hoá lớp render qua interface `Renderer` để nếu
benchmark Vô tận (200 quái + hiệu ứng) trên Android tầm thấp < 45 FPS thì thay riêng lớp vẽ bằng
PixiJS mà không đụng `sim`. Mốc kiểm: ~~cuối M1~~ → khi làm Vô tận ở v1.1 (v1.0 gọn không có Vô tận).

## 2. Kiến trúc & cấu trúc dự án **[Dời v1.1+] [Đã thay bởi ADR-0001]**
Monorepo npm workspaces (giữ npm như MVP):
```
thu-thanh-lang-tre/
  packages/sim/      logic thuần, tất định, KHÔNG DOM: lưới, tìm đường, thực thể, đợt, kinh tế,
                     kỹ năng, chấm điểm, replay, hash trạng thái
  packages/content/  JSON dữ liệu: màn, quái, tháp, bẫy, độ khó, cây Phúc Làng, thoại, chuỗi i18n
                     + schema (zod) + script kiểm tra
  packages/client/   app Vite: render Canvas 2D, UI HTML/CSS, audio, input, SaveAdapter,
                     PlatformAdapter (web | itch | crazygames | poki)
  packages/server/   Cloudflare Worker: API, migration D1, consumer Queue xác minh replay (import sim)
  packages/tools/    bot cân bằng, mô phỏng hàng loạt, sinh báo cáo, benchmark, xuất sprite PNG
```

### Nguyên tắc cho `sim`
- Bước cố định 60 tick/s (đã có), thời gian tính bằng **số tick nguyên**.
- **PRNG có seed** (vd mulberry32) trong `sim`. MVP đang dùng `Math.random()` trong `game.ts` (độ lệch vị
  trí quái, nhịp) → chuyển sang PRNG; ngẫu nhiên thuần trang trí (lá, tia lửa) để ở `client`.
- Cấm `Math.sin/cos/atan2/pow/exp/random` trong `sim` (ESLint `no-restricted-properties`): các hàm này có
  thể khác kết quả giữa V8 và JavaScriptCore; `+ - * / sqrt` là IEEE chuẩn, tất định ở mọi trình duyệt.
  Quỹ đạo vòng cung của đạn đá chỉ là hình ảnh → tính ở client.
- Đầu vào duy nhất là **lệnh** gắn số tick: `Build`, `Upgrade`, `Sell`, `Skill`, `CallWave`, `SetRally`,
  `RepairDinh`. Replay = seed + phiên bản sim + danh sách lệnh (vài KB).
- Đầu ra cho client qua **event bus** (`Spawn`, `Hit`, `Death`, `Explode`…) — bỏ việc `game.ts` gọi `Fx`
  trực tiếp như MVP. Client nội suy vị trí giữa 2 tick để mượt.
- `stateHash()` (FNV-1a trên các trường chính) mỗi 60 tick → dùng cho test tất định và xác minh replay.

### Dữ liệu màn chơi (JSON, kiểm bằng schema)
```json
{
  "id": "r2-l3", "region": "nui-rung", "nameKey": "level.r2l3.name",
  "map": ["G###....", "..#....."], "legend": { "S": "slope", "Q": "quarry" },
  "start": { "tre": 250, "lua": 0, "da": 0 },
  "allowed": ["bow", "catapult", "drum", "forge", "spike", "pit", "wall", "post", "field"],
  "waves": [ { "groups": [ { "kind": "rat", "count": 12, "gate": 0 } ], "bonus": { "tre": 25 } } ],
  "dialogue": { "before": "d.r2l3.pre", "after": "d.r2l3.post", "boss": null },
  "tutorialHints": ["hint.post"]
}
```
Hệ số độ khó (máu, tốc, tài nguyên đầu) nằm ở `difficulty.json`, không nhân sẵn vào từng màn. Script
`content:check` kiểm: mọi cửa rừng có lối tới đình, mã quái/tháp tồn tại, khoá i18n đủ cho vi/en.

### Lưu trữ cục bộ
- Key mới `thu-thanh-lang-tre:save:v2`; tự **chuyển đổi** từ `v1` của MVP (sao 3 màn Đồng bằng, cài đặt).
- `SaveAdapter`: localStorage (mặc định) | Data module của CrazyGames **[KC]** | mã chuyển máy qua backend.
- Lưu giữa trận: Could (snapshot trạng thái `sim` sau mỗi đợt).

## 3. Backend: bảng xếp hạng, Lệnh làng, đồng bộ **[Dời v1.1+] [Đã thay bởi ADR-0006/0007]**
| Tiêu chí | **Cloudflare (Workers + D1)** | Supabase | Firebase |
|---|---|---|---|
| Chạy lại `sim` TS phía server | Có, V8 (cùng engine Chrome) | Edge Functions (Deno), giới hạn CPU ngắn **[KC]** | Cloud Functions (Node), cold start |
| Gói miễn phí | Tốt; gói trả phí 5 USD/tháng **[KC]** | Dự án free bị tạm dừng sau ~1 tuần không hoạt động **[KC]**; Pro 25 USD/tháng | Functions cần gói Blaze (trả theo dùng) |
| Hosting web cùng nơi | Pages (miễn phí) | Không | Hosting có |
| Hàng đợi xác minh bất đồng bộ | Queues | Tự làm | Pub/Sub, Cloud Tasks |
| Độ phức tạp | Thấp: SQL (D1) + 1 Worker | Thấp: Postgres + RLS | TB: NoSQL + rules |

**Chọn Cloudflare.** Lý do: chạy đúng code `sim` để xác minh replay, chi phí cố định thấp, không bị
tạm dừng, chung nhà với hosting và analytics.

**Chi phí ước tính [KC]:** Workers Paid 5 USD/tháng (đã gồm hạn mức lớn request, CPU, D1, Queues,
Analytics Engine — dư cho tới hàng chục nghìn người chơi/ngày) + tên miền ~0,3–1 triệu VND/năm. Tổng
≈ **1,8–2,5 triệu VND/năm**. Có thể bắt đầu bằng gói miễn phí tới khi bật xác minh replay (cần CPU lâu).

**API (v1):**
| Endpoint | Việc |
|---|---|
| `POST /v1/player` | tạo ID ẩn danh + token bí mật (lưu localStorage), tên hiển thị tuỳ chọn |
| `GET /v1/daily/:date` | cấu hình Lệnh làng ngày (giờ VN, UTC+7); client cũng tự sinh được từ seed để chơi offline |
| `POST /v1/runs` | nộp replay Vô tận/Lệnh làng |
| `GET /v1/leaderboard?mode=&period=` | top 100 + hạng của mình |
| `POST /v1/transfer` / `GET /v1/transfer/:code` | mã chuyển máy (Could) |
| `POST /v1/events`, `POST /v1/errors` | analytics, báo lỗi |

D1: `players`, `runs(id, player_id, mode, period_key, seed, sim_version, score, wave, ticks, replay BLOB,
status: pending|verified|rejected)`, `daily(date, seed, config)`, `transfers`.

## 4. Chống gian lận điểm (mức cơ bản, đủ cho game web) **[Dời v1.1+]**
1. Client nộp **replay**, không nộp điểm tự tính. Điểm hiển thị trên BXH = điểm server tính lại.
2. Xác minh: run có điểm lọt top 100 → đưa vào Queue; consumer chạy lại `sim` với seed + lệnh, so điểm
   và `stateHash` cuối. Run không lọt top: lưu `pending`, kiểm ngẫu nhiên 5%.
3. Chỉ nhận `sim_version` hiện hành (giữ bản cũ 7 ngày sau mỗi cập nhật để run đang chơi dở hợp lệ).
4. Kiểm hợp lý trước khi chạy lại: số tick ≈ thời gian thực, ≤ N lệnh/giây, seed Lệnh làng đúng ngày.
5. Giới hạn tần suất theo player/IP (Workers rate limiting); tên hiển thị **ghép từ danh sách có sẵn**
   (vd "Trưởng làng Tre Xanh 27") — không gõ tự do, tránh từ tục và lộ thông tin trẻ em.
6. Cờ `shadow_ban` (người bị cờ vẫn thấy điểm mình, người khác không thấy).
7. Lệnh làng: cây Phúc Làng **tắt** (mọi người cùng xuất phát); Vô tận: bật (đã ghi trong replay) **[GĐ]**.
8. Quảng cáo hồi sinh/thêm tài nguyên **không dùng được** trong chế độ có xếp hạng.
Chi phí CPU: run Vô tận 30 phút ≈ 108.000 tick; ước lượng 5–30 s CPU **[GĐ]** → chỉ chạy trong Queue,
không chạy trong request. Đo thật ở M4.

## 5. Quy trình asset hình ảnh
| Loại | Cách làm | Lý do |
|---|---|---|
| Tháp, bẫy, quái, đình, địa hình | **Giữ vẽ bằng code** (Canvas path), bake ra atlas offscreen khi khởi động | Nhất quán Đông Hồ, 0 KB asset, DEV agent tự sửa được, đổi bảng màu theo vùng dễ |
| UI (khung, nút, biểu tượng) | HTML/CSS + SVG inline; cassiopeia làm mockup màn hình mới (bản đồ vùng, cây Phúc Làng, BXH) | Đã có hệ thống từ MVP |
| Tranh tĩnh cốt truyện (8–10), key art, thumbnail cổng | **[Dời v1.1+]** — v1.0 gọn: 2 tranh + thumbnail itch.io vẽ bằng code. Thiết kế đầy đủ: **Thuê 1 hoạ sĩ minh hoạ** quen phong cách khắc gỗ/Đông Hồ; xuất WebP ≤ 150 KB/tranh, tải lười theo vùng | Vẽ bằng code không đạt chất lượng tranh kể chuyện; thumbnail quyết định tỉ lệ bấm trên cổng |
| Hình cho video marketing | Script `tools/export-sprites` xuất PNG từ chính renderer | Phù hợp quy trình video đã duyệt (không dùng ảnh Figma) |

Ngân sách hoạ sĩ **[GĐ]**: 15–30 triệu VND cho 10 tranh + key art + 3 cỡ thumbnail; hợp đồng **chuyển
nhượng quyền tài sản** (dùng trong game và marketing). Không khuyến nghị ảnh AI cho key art: rủi ro
bản quyền, phản ứng cộng đồng, khó giữ phong cách. Phương án không thuê: tranh dạng "cắt giấy" vẽ bằng
code, chấp nhận kém hơn.

## 6. Âm thanh
- SFX: giữ tổng hợp Web Audio (0 KB). Thêm SFX cho mọi đơn vị/kỹ năng mới; bộ trộn có kênh nhạc/hiệu ứng riêng.
- Nhạc, 2 phương án (chủ nhân chọn):
  - **A (mặc định):** nâng cấp nhạc tổng hợp ngũ cung — mỗi vùng một mô-típ + nhịp boss; 0 KB, miễn phí.
  - **B:** thuê nhạc sĩ 6 bản lặp (menu, 4 vùng, boss) + 2 đoạn thắng/thua, nhạc cụ dân tộc (sáo trúc,
    đàn bầu, trống); AAC `.m4a` ~96 kbps, tổng ≤ 3 MB, tải lười. **[GĐ]** 10–20 triệu VND, hợp đồng chuyển quyền.
- Âm thanh chỉ khởi động sau tương tác đầu tiên (như MVP); tạm dừng khi ẩn tab/khi cổng chạy quảng cáo.

## 7. Analytics & báo lỗi **[Dời v1.1+]** (v1.0 gọn: xem bảng đầu file)
- Sự kiện (không thông tin cá nhân): `session_start`, `tutorial_step`, `level_start/end/quit`
  (màn, độ khó, kết quả, sao, đợt thua, máu còn, thời lượng), `skill_use`, `build_summary`,
  `tree_spend`, `ad_offer/ad_complete`, `endless_end`, `daily_end`.
- Ghi qua `POST /v1/events` (gom lô 30 s) → **Workers Analytics Engine**; truy vấn SQL; script
  `tools/report` xuất báo cáo tuần dạng markdown.
- Bản domain riêng: ID ẩn danh lưu cục bộ chỉ khi người chơi **đồng ý** (banner nhỏ), không đồng ý thì chỉ
  gửi sự kiện theo phiên. Bản cổng: retention lấy từ dashboard cổng, sự kiện game theo phiên **[GĐ]**.
- Báo lỗi: `window.onerror` + `unhandledrejection` → `POST /v1/errors` (gộp theo hash stack, kèm phiên
  bản, trình duyệt); cảnh báo qua email/webhook khi > 20 lỗi/giờ cùng loại. Thay bằng Sentry (gói free)
  chỉ khi cần giao diện tra cứu tốt hơn.

## 8. PWA / offline **[Dời v1.1+]**
- Bản domain: `vite-plugin-pwa` (precache ≤ 8 MB, manifest, icon). Chơi offline: chiến dịch, Vô tận, Lệnh
  làng (tự sinh từ ngày); run xếp hạng xếp hàng gửi khi có mạng (hạn 24 h).
- Bản cổng: tắt service worker và nút cài đặt; không link ra ngoài (yêu cầu thường gặp của cổng **[KC]**).
- Build theo nền tảng: `VITE_PLATFORM=web|itch|crazygames|poki` → chọn PlatformAdapter (SDK, quảng cáo, save).

## 9. Đa ngôn ngữ **[Dời v1.1+]**
Chuỗi trong `content/i18n/{vi,en}.json`, hàm `t(key, params)`; tiếng Việt là bản gốc. Ngân sách chữ
toàn chiến dịch ≤ 3.000 từ để dịch và duyệt nổi. Font Be Vietnam Pro + Playfair Display (đã đóng gói,
SIL OFL) đủ cho cả hai thứ tiếng.

## 10. CI/CD & quy trình
| Bước | Công cụ | Khi nào |
|---|---|---|
| Kho mã | GitHub private; commit baseline MVP, tag `mvp-demo` (MVP **chưa commit**) | tuần 1 v1.0 gọn (trước 16/12) |
| Kiểm tra PR | typecheck, ESLint, Vitest, `content:check`, giới hạn dung lượng, bot smoke (20 seed) | mỗi PR |
| Hàng đêm | mô phỏng cân bằng đầy đủ, Playwright 3 engine, kiểm tất định chéo engine | 02:00 |
| Preview | Cloudflare Pages preview URL mỗi PR → chủ nhân bấm link chơi thử | mỗi PR |
| Staging | nhánh `main` → `beta.<domain>` + Worker môi trường staging | tự động |
| Production | tag `v*` → Pages production, `wrangler deploy` + migration D1, `butler push` lên itch.io; zip cho CrazyGames/Poki tải tay | thủ công (chủ nhân bấm duyệt) |
v1.0 gọn chỉ dùng: kho mã, kiểm tra PR (typecheck + build + Vitest + mô phỏng smoke), preview Pages, production =
Pages + `butler push`. Hàng đêm/Playwright/staging Worker/D1 **[Dời v1.1+]**.
- Phiên bản SemVer; `sim_version` riêng, tăng khi đổi luật/số liệu ảnh hưởng điểm.
- Ngân sách dung lượng: JS ≤ 600 KB gzip, tổng tải ban đầu ≤ 3 MB, tổng gói ≤ 8 MB (gồm tranh, nhạc B).
