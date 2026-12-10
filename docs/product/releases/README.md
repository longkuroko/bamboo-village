# Quản lý release: Thủ Thành Làng Tre

Ngày lập: 11/12/2026 · Lập bởi: orion · Trạng thái: **đề xuất, chờ chủ nhân duyệt** (riêng v1.0: phạm vi + ngày đã duyệt
ngày 10/12/2026 trong `business/roadmap.md`)
**[GĐ]** = giả định · **[KC]** = số liệu/chính sách bên ngoài cần kiểm chứng. Đường dẫn tính từ gốc thư mục sản phẩm
(`data/products/thu-thanh-lang-tre/`); riêng thư mục theo dõi IT ghi đủ `data/it/thu-thanh-lang-tre/…`.

**Dùng trang này thế nào:** nhìn bảng §2 để biết đang ở đâu → mở file của version cần xem → khi đổi gì, sửa file
version + dòng tương ứng ở §2 + ghi một dòng nhật ký (§7.2). Mẫu cho version mới: `releases/_template.md`.

Nguồn: `business/roadmap.md` (v1.0 + backlog "Sau ra mắt (v1.1+)"), `business/prd.md` §5–§6, `business/go-live.md`,
`architecture/README.md` (giai đoạn A0–A4), `architecture/repository-structure.md` §4–§5, `architecture/platforms/mobile.md`,
`engineering/testing.md`.

---

## 1. Quy ước đánh số

### 1.1 Version business (cái người chơi thấy)
SemVer `X.Y.Z` cho **sản phẩm**, đặt bởi orion, chủ nhân duyệt.

| Phần | Tăng khi | Ví dụ |
|---|---|---|
| **MAJOR** `X` | Mốc lớn: nền tảng mới (app mobile), hoặc thay đổi buộc chuyển đổi lớn tài khoản/save | v2.0 = có app iOS/Android |
| **MINOR** `Y` | Nội dung/tính năng mới: vùng, chế độ chơi, ngôn ngữ, kênh phát hành mới (cổng game), tính năng online | v1.1 = Vô tận; v1.3 = vùng 2 |
| **PATCH** `Z` | Sửa lỗi, cân bằng số liệu, chỉnh chữ/thoại; **không** thêm nội dung/tính năng, **không** làm hỏng save | v1.0.1 = vá lỗi soft launch |

Quy tắc phụ:
- Mỗi version MINOR/MAJOR có **tên mã** "Bản <địa danh/đồ vật làng quê>". Tên mã dùng khi nói chuyện và làm marketing;
  số dùng trong theo dõi, màn "Thông tin" (`__APP_VERSION__`) và ghi chú phát hành.
- Mỗi MINOR/MAJOR một file `releases/vX.Y-<ten-ma-khong-dau>.md`. PATCH **không** có file riêng: ghi vào bảng
  "Bản vá" trong file MINOR tương ứng.
- Số của version còn **Planned** chỉ là giữ chỗ — đánh số lại tự do. Từ **Scoped** trở đi (đã có thư mục
  `data/it/thu-thanh-lang-tre/vX.Y/`) không đánh số lại, không dùng lại số của version đã Cancelled.
- Bản ứng viên nội bộ: hậu tố `-rc.N` (vd `v1.1.0-rc.1`), chỉ phát trên link riêng tư. Nhãn "Beta" khi soft launch là
  nhãn hiển thị trong game, không phải số riêng.
- Ngoại lệ đã biết: hạng mục **thuộc phạm vi đã duyệt của chính version đó** nhưng bị cắt để giữ ngày (vd Ác mộng
  theo điểm cắt C3 của v1.0) được trả lại trong PATCH. Mọi thứ mới khác là MINOR.

### 1.2 Tag kỹ thuật theo thành phần (theo `architecture/repository-structure.md` §4)
| Thành phần | Dạng | Bắt đầu có từ | Ghi chú |
|---|---|---|---|
| Web (domain, itch.io, cổng game — mọi đích build) | `web-vX.Y.Z` | v1.0 | Thường **trùng số** version business |
| Backend (api + workers + migration) | `api-vX.Y.Z` | version đầu tiên có A2 (dự kiến v1.6) | Số riêng, bắt đầu `api-v1.0.0`; URL `/v1` độc lập với số này |
| Mobile (iOS + Android chung số) | `mobile-vX.Y.Z` + build number | v2.0 | Số riêng, bắt đầu `mobile-v1.0.0`; là số hiển thị trên store (xem R8) |
| Luật game | `SIM_VERSION` (số nguyên) | khi A1b vào bản phát hành | Tăng khi đổi luật/số liệu ảnh hưởng điểm → BXH sang kỳ mới |
| Save | `schemaVersion` (số nguyên) | v1.0 (`save:v2`) | Mỗi bước tăng có hàm migrate thuần |

### 1.3 Quy tắc ánh xạ business ↔ thành phần
- Mỗi file version có mục **"Manifest thành phần"** liệt kê tag `web-v…`, `api-v…`, `mobile-v…`, `SIM_VERSION`, save
  `schemaVersion` của bản đó. Khi có monorepo, file `docs/releases/vX.Y.md` trong repo code chép lại đúng manifest này
  (file ở đây là nguồn kế hoạch; file trong repo là nguồn sự thật về cái đã build).
- Bản sửa chỉ ở backend mà người chơi **không thấy khác** → chỉ tăng `api-v…`, ghi vào mục "Bản vá kỹ thuật" của version
  hiện hành, **không** tăng version business. Người chơi thấy khác (sửa lỗi, đổi luật) → tăng PATCH business.
- Bản vá chỉ cho mobile (vd lỗi riêng iOS) → business PATCH (vd v2.0.1) ↔ `mobile-v1.0.1`; `web-v…` giữ nguyên.
- **Khi chưa được commit/tag git (quyết định KT-C1 chưa chốt):** "tag" tạm = số `__APP_VERSION__` trong build + file
  `dist` nén lưu lại theo số version + lịch sử triển khai của Cloudflare Pages và itch.io (cả hai cho quay về bản cũ
  **[KC]**). Đủ để rollback tạm, không thay được git.

### 1.4 Bảng ánh xạ dự kiến
| Business | Web | API | Mobile | `SIM_VERSION` | Save `schemaVersion` | Giai đoạn tải |
|---|---|---|---|---|---|---|
| v1.0 / v1.0.x | `web-v1.0.0` … `web-v1.0.x` | — | — | — | 2 | S0 |
| v1.1 | `web-v1.1.0` | — | — | — (= 1 nếu KT-C5 = Có) | 3 **[GĐ]** (kỷ lục Vô tận) | S0 |
| v1.2 | `web-v1.2.0` (thêm đích build `crazygames`) | — | — | như v1.1 | 3 | S0 |
| v1.3 | `web-v1.3.0` | — | — | như v1.1 | 4 **[GĐ]** | S0 |
| v1.4 | `web-v1.4.0` | — | — | 1 nếu A1b xong trong cửa sổ này | 5 **[GĐ]** (Phúc Làng) | S0 |
| v1.5 | `web-v1.5.0` | — | — | theo requirement | theo requirement | S0 |
| v1.6 | `web-v1.6.0` | `api-v1.0.0` | — | n (BXH kỳ đầu) | theo requirement | S1 |
| v2.0 | `web-v2.0.0` | `api-v1.x` | `mobile-v1.0.0` | n | theo requirement | S1–S2 |

---

## 2. Bảng tổng các version

Trạng thái tổng: **Planned** (bước Planned) · **In progress** (Scoped, In development, RC) · **Released** (Released,
Hotfix) · **Cancelled**. Mức chắc chắn: **Đã duyệt** (chủ nhân đã duyệt phạm vi + ngày) · **Đề xuất** (orion đề xuất,
đủ chi tiết để duyệt) · **Ý tưởng** (hướng đi, sẽ chấm lại sau số liệu thật).

| Version | Tên mã | Mục tiêu business (1 câu) | Nền tảng | Giai đoạn KT bắt buộc | Thời gian dự kiến | Trạng thái (bước) | Mức chắc chắn | File |
|---|---|---|---|---|---|---|---|---|
| **v1.0** (+ v1.0.x) | Bản Đồng bằng | Ra mắt một vùng trọn vẹn (4 màn, Gọi trâu, 3 độ khó) cho người chơi Việt, miễn phí | Web: itch.io + domain (`*.pages.dev`) | A0 | Soft launch 2/1/2027 · **Launch 7/1/2027** · vá tới khi có v1.1 | In progress (Scoped: requirement 77 AC chờ duyệt 12/12) | Đã duyệt | `releases/v1.0-dong-bang.md` |
| **v1.1** | Bản Giếng làng | Cho người đã phá đảo lý do quay lại dịp Tết bằng chế độ Vô tận offline | Web: itch.io + domain | A0 (A1b nếu KT-C5 = Có) | Cuối 1/2027 (mục tiêu ~28/1); muộn nhất ~18/2 sau Tết | Planned | Đề xuất | `releases/v1.1-gieng-lang.md` |
| **v1.2** | Bản Cây đa | Mở cửa cho người chơi quốc tế: tiếng Anh + lên CrazyGames để đo retention thật | Web: itch.io + domain + **CrazyGames** | **A1a** | Giữa 3/2027 (mục tiêu ~18/3); Basic Launch tuỳ thời gian duyệt **[KC]** | Planned | Đề xuất | `releases/v1.2-cay-da.md` |
| **v1.3** | Bản Núi rừng | Nội dung lớn đầu tiên: vùng 2 + Lúa/Ruộng + dân quân, tiếp mạch "Còn tiếp" | Web (mọi đích) | A1a | Q2/2027 (~5/2027) | Planned | Đề xuất | `releases/v1.3-nui-rung.md` |
| **v1.4** | Bản Sông nước | Vùng 3 + Cây Phúc Làng để giữ chân dài hạn | Web (mọi đích) | A1a (A1b làm song song, không chặn) | Q3/2027 (~7/2027) | Planned | Ý tưởng | `releases/v1.4-song-nuoc.md` |
| **v1.5** | Bản Đình làng | Kết truyện trọn vẹn: vùng 4 + boss cuối Thuồng luồng; sự kiện Trung thu | Web (mọi đích) | A1a | Q3/2027 (cuối 8 – đầu 9/2027) | Planned | Ý tưởng | `releases/v1.5-dinh-lang.md` |
| **v1.6** | Bản Hội làng | Lý do quay lại hằng ngày: BXH, Lệnh làng, chuyển máy | Web + backend | **A1b + A2** | Q4/2027 (~10–11/2027) | Planned | Ý tưởng | `releases/v1.6-hoi-lang.md` |
| **v2.0** | Bản Gánh hàng rong | Đưa game lên điện thoại (App Store, Google Play), chung tiến trình/BXH với web | iOS + Android (+ web) | **A3** (+ A2 vì có BXH/đồng bộ) | Q1/2028 (nhắm trước Tết Mậu Thân ~26/1/2028 **[KC]**) | Planned | Ý tưởng | `releases/v2.0-ganh-hang-rong.md` |

Ý tưởng chưa có version (xếp sau khi có số liệu): kiếm tiền (quảng cáo thưởng qua cổng, skin/gói vùng — chờ R3), Poki
(chờ R2), tranh/nhạc thuê (chờ R4), thành tựu, tuỳ chọn hỗ trợ đầy đủ, Zalo Mini App (vướng pháp lý, `business/go-live.md` §1).

### Sơ đồ nối kiến trúc ↔ version
```
Kiến trúc  A0 ───────────┬─ B1 (gom vào monorepo, không đổi mã) ─┬─ A1a/B2 (content+i18n+PlatformAdapter) ──────────────────────
                         │                                        │                  A1b/B3 (game-core tất định, song song v1.4) ─┐
                         │                                        │                                     A2/B4 (backend) ──────────┤
                         │                                        │                                              A3/B5 (mobile) ──┤
Business   v1.0 ─ v1.0.x ┴─ v1.1 Giếng làng ──────────────────────┴─ v1.2 Cây đa ─ v1.3 Núi rừng ─ v1.4 Sông nước ─ v1.5 Đình làng ─ v1.6 Hội làng ─ v2.0 Gánh hàng rong
           7/1/2027         ~28/1/2027                               ~18/3/2027     ~5/2027         ~7/2027          8–9/2027        Q4/2027          Q1/2028
```
Đọc: một version chỉ được vào **RC** khi giai đoạn kiến trúc nằm phía trên nó đã **Xong**.

---

## 3. Trạng thái giai đoạn kiến trúc (cổng chặn version)

Nguồn: `architecture/README.md`. Cập nhật cột "Trạng thái" khi andromeda/hercules báo xong (Kuroko ghi).
Toàn bộ tài liệu kiến trúc đang ở trạng thái **Đề xuất** — chủ nhân cần duyệt ADR liên quan trước khi giai đoạn bắt đầu.

| Giai đoạn | Nội dung ngắn | Chặn version | Trạng thái (11/12/2026) | Quyết định phải chốt trước | Công **[GĐ]** | Cửa sổ dự kiến |
|---|---|---|---|---|---|---|
| A0 — Web tĩnh | Vite + Canvas trên Cloudflare Pages + itch; save localStorage; analytics không cookie | v1.0, v1.1 | Đang dùng (+ việc rẻ V1–V5, không bắt buộc) | — | ≤ 1 ngày (V1–V5) | Tới 30/12/2026 |
| A1a — Monorepo + nền nội dung (B1 + B2) | pnpm/Turborepo, `content` JSON + **i18n**, `PlatformAdapter`/`SaveAdapter`, interface `Renderer` | **v1.2** và mọi version sau | Chưa bắt đầu | KT-C1 (git), duyệt ADR-0001/0002 | 1–1,5 tuần | B1: 11–15/1/2027 · B2: 29/1 – 26/2/2027 (nghỉ Tết giữa chừng) |
| A1b — Lõi tất định (B3) | `game-core` không DOM, RNG có seed, replay, `SIM_VERSION`, test tất định chéo engine | **v1.6**, **v2.0** (và v1.1 nếu KT-C5 = Có) | Chưa bắt đầu | KT-C5, duyệt ADR-0003 | 1,5–2 tuần | Song song v1.4 (6–7/2027) — hoặc trước v1.1 nếu KT-C5 = Có |
| A2 — Backend lõi (B4) | Workers `/v1` + Neon Postgres + Upstash Redis + Queues + R2; tài khoản ẩn danh; xác minh replay | **v1.6**, v2.0 (vì có BXH/đồng bộ) | Chưa bắt đầu | KT-C2, KT-C4, KT-C6, KT-C7; duyệt ADR-0005–0011 | 3–4 tuần | 9–10/2027 |
| A3 — Mobile (B5) | `apps/mobile` Capacitor, IAP/ads adapter, liên kết Apple/Google, buộc cập nhật, CI ký app | **v2.0** | Chưa bắt đầu | KT-C3, KT-C6; tài khoản Apple/Google | 3–5 tuần + duyệt store | 11/2027 – 1/2028 |
| A4 — Mở rộng tải | Read replica, nâng gói, kho analytics riêng… | Không gắn version | — | KT-C4 (trần chi phí) | theo bước | Khi chạm ngưỡng `architecture/scalability.md` §2 |

Việc A4 không tạo version business: ghi vào "Bản vá kỹ thuật" của version đang chạy (`api-v…` tăng PATCH/MINOR).

---

## 4. Vòng đời một version

```
Planned ──► Scoped ──► In development ──► RC ──► Released ──► (Hotfix ⇄ Released)
   └──────────┴─────────────┴──────────────┴──► Cancelled   (chỉ trước khi Released)
```

| Bước | Nghĩa | Điều kiện để **vào** bước này | Ai duyệt | Trạng thái tổng |
|---|---|---|---|---|
| **Planned** | Có file version, mục tiêu + Must sơ bộ | File tạo từ `_template.md`, có dòng ở bảng §2 | orion đề xuất | Planned |
| **Scoped** | Phạm vi chốt, có requirement | (1) File version đủ Must/Should/Won't, chỉ số, tiêu chí phát hành; (2) andromeda xác nhận giai đoạn kiến trúc bắt buộc + cửa sổ làm (§3); (3) các quyết định chặn ở §6 đã chốt hoặc có phương án tạm; (4) pegasus viết `data/it/thu-thanh-lang-tre/vX.Y/requirements.md` | **Chủ nhân** duyệt phạm vi + requirement (Kuroko trình) | In progress |
| **In development** | hercules đang làm | Requirement đã duyệt; giai đoạn kiến trúc bắt buộc đã xong **hoặc** đã xếp lịch xong trước ngày đóng tính năng; Kuroko mở `status.md` | Kuroko | In progress |
| **RC** | Đóng tính năng, chỉ sửa lỗi + chỉnh số | (1) Mọi Must xong, Should chưa xong đã cắt theo bảng điểm cắt; (2) giai đoạn kiến trúc bắt buộc **Xong** (§3); (3) draco ghi `qa-report.md`: đạt tiêu chí phát hành của version (dựa trên `engineering/testing.md` — §0 cho v1.0, §9 cho v1.1+, §5 ma trận thiết bị, §6 hiệu năng, §8 mức lỗi; mobile thêm `architecture/platforms/mobile.md` §2–§3) | Kuroko xác nhận qa-report; **chủ nhân** chơi bản RC | In progress |
| **Released** | Công khai cho người chơi | 0 lỗi P0/P1 mở; mọi ô "Tiêu chí phát hành" trong file version đã tích; ghi chú phát hành sẵn sàng | **Chủ nhân** đồng ý và tự bấm phát hành (agent không deploy/publish) | Released |
| **Hotfix** | Đang vá bản đã phát hành | Có lỗi P0 (vá ≤ 48 h) hoặc gom P1/cân bằng (PATCH ≤ 1 lần/tuần) | Kuroko mở hotfix; **chủ nhân** bấm phát hành | Released |
| **Cancelled** | Không làm nữa | Lý do ghi trong file; các Must đã chuyển sang version khác hoặc về ý tưởng | **Chủ nhân** | Cancelled |

### Chính sách vá chung (áp cho mọi version)
- **P0** (không vào game, mất save, crash, kẹt tiến trình, gian lận BXH dễ dàng): hotfix ≤ 48 h. **P1**: gom vào PATCH kế
  tiếp (≤ 1 tuần). **P2–P3**: vào MINOR sau (`engineering/testing.md` §8).
- Web: chỉ vá **bản mới nhất** (người chơi web luôn nhận bản mới nhất). Mobile: vá trên nhánh `hotfix/mobile-X.Y`; trong
  lúc chờ store duyệt, tắt tính năng lỗi bằng remote config (từ khi có A2).
- Mỗi PATCH: draco chạy smoke test (luồng chính + lỗi vừa sửa + 1 thiết bị P0 liên quan) + chuyển save nếu có.
- Ngày phát hành mặc định **thứ Năm** (còn thứ Sáu để vá trước cuối tuần) **[GĐ]**. Không phát hành ngày lễ lớn
  (31/12–1/1, kỳ nghỉ Tết Nguyên đán) trừ P0.
- Cân bằng ảnh hưởng điểm sau khi có A1b → tăng `SIM_VERSION` → BXH sang kỳ mới (`business/go-live.md` §5).

---

## 5. Cách chủ nhân thêm / đổi / huỷ một version

Chủ nhân có thể tự sửa file, hoặc chỉ cần nói với Kuroko (vd "dời Rắn độc từ v1.1 sang v1.3", "huỷ v1.4") — Kuroko giao
orion cập nhật đúng các file dưới đây.

**Thêm version**
1. Chép `releases/_template.md` thành `releases/vX.Y-<ten-ma-khong-dau>.md`; điền tối thiểu mục 1 (mục tiêu), 2 (Must),
   3 (phụ thuộc kiến trúc), 5 (thời gian). Trạng thái = Planned, mức chắc chắn = Ý tưởng.
2. Thêm 1 dòng vào bảng §2 (giữ thứ tự số) và 1 dòng vào bảng ánh xạ §1.4.
3. Đối chiếu §3: nếu cần giai đoạn kiến trúc chưa có trong bảng → nhờ Kuroko gọi andromeda.
4. Ghi nhật ký §7.2.

**Chuyển sang Scoped (bắt đầu làm thật)**
- Kuroko giao pegasus tạo `data/it/thu-thanh-lang-tre/vX.Y/requirements.md`, mở `status.md` (hercules) và `qa-report.md`
  (draco); thêm dòng vào `data/it/thu-thanh-lang-tre/README.md`. Điền đường dẫn vào mục 9 của file version.

**Đổi phạm vi / ngày**
1. Sửa mục 2 (phạm vi) hoặc mục 5 (thời gian) của file version; thêm 1 dòng "Nhật ký thay đổi" cuối file.
2. Sửa cột thời gian/trạng thái ở bảng §2. Chuyển hạng mục giữa hai version → sửa **cả hai** file.
3. Version đã Scoped → báo Kuroko để pegasus cập nhật `requirements.md` (AC mới/bỏ).
4. **Riêng v1.0:** phạm vi + ngày gốc nằm ở `business/roadmap.md` (đã duyệt) — đổi ở đó trước, file release chỉ tóm lại.

**Huỷ version**
1. Đổi trạng thái thành **Cancelled** (không xoá file), ghi lý do và nơi chuyển các Must trong mục "Nhật ký thay đổi".
2. Cập nhật bảng §2. Nếu đã có thư mục IT: ghi "Cancelled" vào `status.md` của version đó.
3. Version chỉ mới Planned → được đánh số lại các version sau; đã Scoped → giữ số, không dùng lại.

**Mẫu dòng nhật ký:** `- YYYY-MM-DD — <ai> — <thay đổi> — <lý do>`

---

## 6. Quyết định chưa chốt và version bị ảnh hưởng

Ký hiệu: **KT-C1…C7** = câu hỏi kiến trúc (`architecture/README.md`); **Q3–Q5** = câu hỏi `business/roadmap.md`
(Q1, Q2 đã chốt 10/12/2026); **R1–R8** = câu hỏi mới của kế hoạch release này. Lưu ý: "điểm cắt C1–C8" trong roadmap v1.0
là chuyện khác, file v1.0 ghi là "cắt C1…C8".

| # | Câu hỏi | Khuyến nghị | Hạn | Version bị ảnh hưởng | Nếu chưa chốt |
|---|---|---|---|---|---|
| **Q4** | Lịch rảnh của chủ nhân quanh 24/12–7/1 | Xác nhận | 12/12/2026 | v1.0; mọi lịch sau dựa trên **[GĐ]** 6–10 giờ/tuần | Lịch v1.0 có thể trượt trong tuần |
| **Q3** | Duyệt tên làng/nhân vật, giọng kể (`business/story.md`) | Duyệt như đề xuất | 16/12/2026 | v1.0 (thoại), v1.2 (dịch tên), v1.3–v1.5 (nội dung truyện) | Đổi tên sau v1.2 → phải dịch/sửa lại cả vi/en |
| **Q5** | Có soft launch 2/1 không | Có | 23/12/2026 | v1.0, v1.0.x (v1.0.1 có thể ra trước 7/1) | Áp cắt C7: ra thẳng 7/1 nhãn Beta |
| **KT-C1** | Cho commit + tag git trước soft launch | Có | 30/12/2026 | **v1.0** (rollback, tag `web-v1.0.0`), v1.0.x, **v1.2** (A1a cần git/CI) và mọi version sau | v1.0 dùng rollback tạm (§1.3); **v1.2 không bắt đầu được** |
| **R1** | Thứ tự: Vô tận (v1.1, dịp Tết) trước, tiếng Anh + CrazyGames (v1.2) sau? | Có — Vô tận không cần kiến trúc mới, hợp dịp Tết với người chơi Việt; A1a cần thời gian | 6/1/2027 (họp go/no-go) | v1.1, v1.2 | Giữ thứ tự đề xuất |
| **KT-C5** | Làm A1b sớm (trước Vô tận) để kỷ lục Vô tận lên BXH được? | **Không** — BXH dự kiến ở v1.6 (Q4/2027), xa hơn 6 tháng; A1b làm song song v1.4. Kỷ lục v1.1 giữ là "kỷ lục cục bộ" | Khi Scoped v1.1 (~8/1/2027) | v1.1 (Có → trượt ~3–4 tuần, ra sau Tết), v1.6 | Theo khuyến nghị |
| **R2** | Chỉ CrazyGames, hay nộp cả Poki (có thể phải độc quyền web **[KC]**) | Chỉ CrazyGames ở v1.2; xét Poki sau khi có số liệu Basic Launch | Trước Scoped v1.2 (~29/1/2027) | v1.2 và kênh của mọi version sau | Chỉ CrazyGames |
| **R3** | Kiếm tiền: quảng cáo thưởng qua SDK cổng, skin Trung thu, IAP mobile — cần tham vấn pháp lý trước (gộp Q6 cũ) | Tham vấn trong Q2/2027; chưa bật ở v1.2 | Trước Scoped v1.3 (~3/2027) | v1.2.x/v1.3 (quảng cáo cổng), v1.5 (skin), v2.0 (IAP/ads) | Không kiếm tiền tới khi có ý kiến pháp lý |
| **R4** | Ngân sách thuê hoạ sĩ/nhạc sĩ (Q4 cũ) | Quyết sau số liệu CrazyGames (4/2027) | Trước Scoped v1.3 | v1.3–v1.5 (tranh vùng), v2.0 (ảnh store) | Tiếp tục vẽ bằng code |
| **KT-C2** | Đổi DB chính D1 → Neon Postgres + Upstash Redis | Duyệt | Trước Scoped v1.6 | v1.6, v2.0 | A2 không lập kế hoạch được |
| **KT-C4** | Trần chi phí hạ tầng/tháng | 50 USD/tháng ở S1 | Trước Scoped v1.6 | v1.6, v2.0, A4 | Không đặt cảnh báo chi được → không bật backend |
| **KT-C6** | Tham vấn pháp lý VN (giấy phép game, NĐ 147/2024 **[KC]**) trước BXH online và app ở store khu vực VN | Tham vấn trước A2/A3 | Trước Scoped v1.6 | **v1.6**, **v2.0**, R3 | v1.6: BXH chỉ bật ngoài bản hướng người Việt **[GĐ]**; v2.0: phát hành ngoài khu vực VN trước |
| **KT-C7** | Seed Lệnh làng: server công bố hay sinh từ ngày | Server công bố; offline có bản luyện tập | Trước Scoped v1.6 | v1.6 | Lệnh làng không vào requirement được |
| **R5** | Thứ tự v1.5 (kết truyện) và v1.6 (online): có cần Lệnh làng chủ đề Trung thu (~15/9/2027 **[KC]**) không? | Kết truyện trước; sự kiện Trung thu dạng màn offline trong v1.5 | ~6/2027 | v1.5, v1.6 | Giữ thứ tự |
| **R7** | Cây Phúc Làng có tính vào điểm BXH không (Q8 cũ) | Không — BXH chơi với cây "chuẩn" cố định | Trước Scoped v1.6 | v1.4 (thiết kế save), v1.6 | Theo khuyến nghị |
| **KT-C3** | Duyệt Capacitor cho mobile (ADR-0004) | Duyệt | Trước Scoped v2.0 (~10/2027) | v2.0 | A3 không bắt đầu được |
| **R6** | Thời điểm mobile: Q1/2028 có BXH/đồng bộ (sau v1.6), hay kéo sớm ~Q3/2027 bản offline (chỉ cần A1a + A1b + A3, không A2)? | Giữ Q1/2028, trừ khi số liệu v1.2–v1.3 cho thấy > 60% người chơi dùng điện thoại **[GĐ]** | Xem lại 6/2027 | v2.0 (và đẩy lùi v1.4–v1.6 nếu kéo sớm) | Giữ Q1/2028 |
| **R8** | Số version trên store: `mobile-v1.0.0` (theo `repository-structure.md`) hay `2.0.0` cho khớp tên business | `1.0.0` — marketing dùng tên mã "Bản Gánh hàng rong", không dùng số | Trước Scoped v2.0 | v2.0 | `1.0.0` |

---

## 7. Lịch sử

### 7.1 Changelog phát hành (ghi khi một version/PATCH được phát hành)
| Ngày | Version | Tên mã | Tag thành phần | Tóm tắt 1 dòng |
|---|---|---|---|---|
| — | — | — | — | Chưa có version nào phát hành. Dòng đầu dự kiến: 2/1/2027, v1.0.0 (Beta), `web-v1.0.0` |

### 7.2 Nhật ký kế hoạch
- 2026-12-11 — orion — Lập kế hoạch release v1.0 → v2.0 (8 version), quy ước đánh số, vòng đời, bảng nối kiến trúc —
  theo yêu cầu chủ nhân: business có version riêng, kiến trúc có giai đoạn riêng, có bản mobile sau này.
- 2026-12-11 — orion — Ghi chú: v1.1 dự kiến cuối 1/2027 như roadmap, nhưng tiếng Anh + cổng game tách thành v1.2 (giữa
  3/2027) vì nay cần A1a trước (kiến trúc ra đời sau roadmap); roadmap ước "CrazyGames ~2/2027" lùi ~1 tháng.
