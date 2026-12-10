# Quản lý release: Thủ Thành Làng Tre

Ngày lập: 11/12/2026 · Lập bởi: orion · Trạng thái: **đề xuất, chờ chủ nhân duyệt**. Riêng v1.0: ngày đã duyệt 10/12/2026
trong `business/roadmap.md`; trọng tâm đổi theo chỉ đạo chủ nhân ngày 11/12/2026, chi tiết hạng mục chờ duyệt (R9).
**[GĐ]** = giả định · **[KC]** = số liệu/chính sách bên ngoài cần kiểm chứng. Đường dẫn tính từ gốc thư mục sản phẩm
(`data/products/thu-thanh-lang-tre/`); riêng thư mục theo dõi IT ghi đủ `data/it/thu-thanh-lang-tre/…`.

**Dùng trang này thế nào:** nhìn bảng §2 để biết đang ở đâu → mở file của version cần xem → khi đổi gì thì sửa file
version + dòng tương ứng ở §2 + ghi một dòng nhật ký (§7.2). Mẫu cho version mới: `releases/_template.md`.

Nguồn: `business/roadmap.md` (v1.0 + backlog "Sau ra mắt"), `business/prd.md` §5–§6, `business/go-live.md`,
`architecture/README.md` (giai đoạn A0–A4), `architecture/algorithms.md` (andromeda đang viết), `architecture/repository-structure.md`
§4–§5, `architecture/platforms/mobile.md`, `engineering/testing.md`.

> **11/12/2026: sắp lại thứ tự.** Theo chỉ đạo chủ nhân, v1.0 dồn vào luật chơi, bối cảnh, hình ảnh, quái, cảnh quan để lên
> production sớm nhất. Bản **ngay sau** v1.0 là **v1.1 "Bản Rường cột"**, bản nâng cấp hệ thống. Các version còn Planned
> dịch lên 1 số: Giếng làng v1.1 → v1.2, Cây đa v1.2 → v1.3, Núi rừng v1.3 → v1.4, Sông nước v1.4 → v1.5, Đình làng v1.5 → v1.6,
> Hội làng v1.6 → v1.7; v2.0 giữ nguyên. Không xoá nội dung nào. File cũ còn lại dạng "đã chuyển" (§7.2).
> **KT-C1 = Có (chốt 11/12/2026):** repo `github.com/longkuroko/bamboo-village`, `main` @ `88ec15c`, tag `mvp-demo`.

---

## 1. Quy ước đánh số

### 1.1 Version business (cái người chơi thấy)
SemVer `X.Y.Z` cho **sản phẩm**, do orion đặt, chủ nhân duyệt.

| Phần | Tăng khi | Ví dụ |
|---|---|---|
| **MAJOR** `X` | Mốc lớn: nền tảng mới (app mobile), hoặc thay đổi buộc chuyển đổi lớn tài khoản/save | v2.0 = có app iOS/Android |
| **MINOR** `Y` | Nội dung/tính năng mới: vùng, chế độ chơi, ngôn ngữ, kênh phát hành mới (cổng game), tính năng online. **Hoặc "MINOR kỹ thuật"**: thay đổi lớn cấu trúc code/lõi game (monorepo, lõi tất định, `SIM_VERSION`) dù người chơi thấy ít | v1.1 = nâng cấp hệ thống; v1.2 = Vô tận; v1.4 = vùng 2 |
| **PATCH** `Z` | Sửa lỗi, cân bằng số liệu, chỉnh chữ/thoại, "chỉnh hình" (màu, vị trí, mật độ trang trí); **không** thêm nội dung/tính năng, **không** làm hỏng save | v1.0.1 = vá lỗi soft launch |

Quy tắc phụ:
- Mỗi version MINOR/MAJOR có **tên mã** "Bản <địa danh/đồ vật làng quê>". Tên mã dùng khi nói chuyện và làm marketing;
  số dùng trong theo dõi, màn "Thông tin" (`__APP_VERSION__`) và ghi chú phát hành.
- Mỗi MINOR/MAJOR một file `releases/vX.Y-<ten-ma-khong-dau>.md`. PATCH **không** có file riêng: ghi vào bảng
  "Bản vá" trong file MINOR tương ứng.
- Số của version còn **Planned** chỉ là giữ chỗ, được đánh số lại tự do (đã làm ngày 11/12/2026). Từ **Scoped** trở đi (đã có
  thư mục `data/it/thu-thanh-lang-tre/vX.Y/`) thì không đánh số lại, không dùng lại số của version đã Cancelled.
- **MINOR kỹ thuật** đi đủ vòng đời + RC như mọi MINOR, không được "lén" vào PATCH vì rủi ro hồi quy lớn. Phải có ít nhất
  một thay đổi người chơi cảm nhận được (mượt hơn, "Có gì mới", cân bằng) để ghi chú phát hành có nội dung.
- Bản ứng viên nội bộ: hậu tố `-rc.N` (vd `v1.1.0-rc.1`), chỉ phát trên link riêng tư. Bản chơi thử công khai trước phát
  hành: `-beta.N` (vd `v1.0.0-beta.1`). Nhãn "Beta" khi soft launch là nhãn hiển thị trong game, không phải số riêng.
- Ngoại lệ đã biết: hạng mục **thuộc phạm vi Must đã duyệt của chính version đó** nhưng bị cắt để giữ ngày (vd Ác mộng theo
  C3, Rắn độc theo C1 của v1.0) được trả lại trong PATCH. Mọi thứ mới khác, kể cả Should bị cắt, là MINOR.

### 1.2 Tag kỹ thuật theo thành phần (theo `architecture/repository-structure.md` §4)
| Thành phần | Dạng | Bắt đầu có từ | Ghi chú |
|---|---|---|---|
| Web (domain, itch.io, cổng game: mọi đích build) | `web-vX.Y.Z` | v1.0 (tag git thật, KT-C1 = Có) | Thường **trùng số** version business. Tag gốc MVP: `mvp-demo` |
| Backend (api + workers + migration) | `api-vX.Y.Z` | version đầu tiên có A2 (dự kiến **v1.7**) | Số riêng, bắt đầu `api-v1.0.0`; URL `/v1` độc lập với số này |
| Mobile (iOS + Android chung số) | `mobile-vX.Y.Z` + build number | v2.0 | Số riêng, bắt đầu `mobile-v1.0.0`; là số hiển thị trên store (xem R8) |
| Luật game | `SIM_VERSION` (số nguyên) | **v1.1** (A1b) | Tăng khi đổi luật/số liệu ảnh hưởng điểm → BXH sang kỳ mới |
| Save | `version` / `schemaVersion` (số nguyên) | v1.0 (`save:v2`, `version: 2`); khung `schemaVersion` + chuỗi migrate từ v1.1 | Mỗi bước tăng có hàm migrate thuần |

### 1.3 Quy tắc ánh xạ business ↔ thành phần
- Mỗi file version có mục **"Manifest thành phần"** liệt kê tag `web-v…`, `api-v…`, `mobile-v…`, `SIM_VERSION`, save của bản
  đó. Khi có monorepo (từ v1.1), file `docs/releases/vX.Y.md` trong repo code chép lại đúng manifest này (file ở đây là nguồn
  kế hoạch; file trong repo là nguồn sự thật về cái đã build).
- Bản sửa chỉ ở backend mà người chơi **không thấy khác** → chỉ tăng `api-v…`, ghi vào mục "Bản vá kỹ thuật" của version
  hiện hành, **không** tăng version business. Người chơi thấy khác (sửa lỗi, đổi luật) → tăng PATCH business.
- Bản vá chỉ cho mobile (vd lỗi riêng iOS) → business PATCH (vd v2.0.1) ↔ `mobile-v1.0.1`; `web-v…` giữ nguyên.
- **Git (KT-C1 = Có, 11/12/2026):** repo `github.com/longkuroko/bamboo-village`. Mỗi RC/phát hành/PATCH có tag; **rollback = deploy
  lại tag trước** (lịch sử triển khai Cloudflare Pages/itch là đường nhanh bổ sung **[KC]**). Phương án "tag tạm bằng `dist` nén"
  không còn dùng.

### 1.4 Bảng ánh xạ dự kiến
| Business | Web | API | Mobile | `SIM_VERSION` | Save | Giai đoạn tải |
|---|---|---|---|---|---|---|
| v1.0 / v1.0.x | `web-v1.0.0` … `web-v1.0.x` (+ `web-v1.0.0-beta.1` nếu R10 = Có) | — | — | — | `version: 2` | S0 |
| v1.1 Rường cột | `web-v1.1.0` (từ monorepo) | — | — | **1** | 2 (chuẩn hoá `schemaVersion`) **[GĐ]** | S0 |
| v1.2 Giếng làng | `web-v1.2.0` | — | — | 1 (tăng nếu cân bằng ảnh hưởng điểm) | 3 **[GĐ]** (kỷ lục Vô tận + replay) | S0 |
| v1.3 Cây đa | `web-v1.3.0` (thêm đích build `crazygames`) | — | — | như v1.2 | 3 | S0 |
| v1.4 Núi rừng | `web-v1.4.0` | — | — | theo requirement | 4 **[GĐ]** | S0 |
| v1.5 Sông nước | `web-v1.5.0` | — | — | theo requirement | 5 **[GĐ]** (Phúc Làng) | S0 |
| v1.6 Đình làng | `web-v1.6.0` | — | — | theo requirement | theo requirement | S0 |
| v1.7 Hội làng | `web-v1.7.0` | `api-v1.0.0` | — | n (BXH kỳ đầu) | theo requirement | S1 |
| v2.0 Gánh hàng rong | `web-v2.0.0` | `api-v1.x` | `mobile-v1.0.0` | n | theo requirement | S1–S2 |

---

## 2. Bảng tổng các version

Trạng thái tổng: **Planned** (bước Planned) · **In progress** (Scoped, In development, RC) · **Released** (Released,
Hotfix) · **Cancelled**. Mức chắc chắn: **Đã duyệt** (chủ nhân đã duyệt phạm vi + ngày) · **Đề xuất** (orion đề xuất,
đủ chi tiết để duyệt) · **Ý tưởng** (hướng đi, sẽ chấm lại sau số liệu thật).

| Version | Tên mã | Mục tiêu business (1 câu) | Nền tảng | Giai đoạn KT bắt buộc | Thời gian dự kiến | Trạng thái (bước) | Mức chắc chắn | File |
|---|---|---|---|---|---|---|---|---|
| **v1.0** (+ v1.0.x) | Bản Đồng bằng | Ra mắt sớm nhất một vùng trọn vẹn **đẹp, có hồn** (4 màn có cảnh riêng, Gọi trâu, Rắn độc, 3 độ khó) cho người chơi Việt, miễn phí | Web: itch.io + domain (`*.pages.dev`) | A0 | (Tuỳ chọn: bản chơi thử 24/12/2026) · Soft launch 2/1/2027 · **Launch 7/1/2027** · vá tới khi có v1.1 | In progress (Scoped: requirement đang sửa theo trọng tâm mới, duyệt lại 13/12) | Ngày: Đã duyệt · Hạng mục mới: Đề xuất (R9) | `releases/v1.0-dong-bang.md` |
| **v1.1** | Bản Rường cột | **Nâng cấp hệ thống**: monorepo, nội dung JSON + khung i18n, lõi tất định + RNG seed + replay, pool, lưới không gian, sinh đợt theo ngân sách, test/CI; người chơi không mất gì | Web: itch.io + domain | **A1a + A1b** (làm trong bản này) | Thứ Năm **11/3/2027** (nghỉ Tết giữa chừng) | Planned | Đề xuất | `releases/v1.1-ruong-cot.md` |
| **v1.2** | Bản Giếng làng | Cho người đã phá đảo lý do quay lại bằng Vô tận offline, kỷ lục có replay | Web: itch.io + domain | A1a + A1b (từ v1.1) | Thứ Năm **8/4/2027** | Planned | Đề xuất | `releases/v1.2-gieng-lang.md` |
| **v1.3** | Bản Cây đa | Mở cửa cho người chơi quốc tế: tiếng Anh + CrazyGames để đo retention thật | Web: itch.io + domain + **CrazyGames** | A1a (từ v1.1) | Thứ Năm **22/4/2027**; Basic Launch ~5/2027 **[KC]** | Planned | Đề xuất | `releases/v1.3-cay-da.md` |
| **v1.4** | Bản Núi rừng | Nội dung lớn đầu tiên: vùng 2 + Lúa/Ruộng + dân quân, tiếp mạch "Còn tiếp" | Web (mọi đích) | A1a + A1b | Q2/2027 (~cuối 6/2027) | Planned | Đề xuất | `releases/v1.4-nui-rung.md` |
| **v1.5** | Bản Sông nước | Vùng 3 + Cây Phúc Làng để giữ chân dài hạn | Web (mọi đích) | A1a + A1b | Q3/2027 (~đầu–giữa 8/2027) | Planned | Ý tưởng | `releases/v1.5-song-nuoc.md` |
| **v1.6** | Bản Đình làng | Kết truyện trọn vẹn: vùng 4 + boss cuối Thuồng luồng; sự kiện Trung thu | Web (mọi đích) | A1a + A1b | Q3/2027 (~9/9/2027, sát Trung thu, rủi ro cao) | Planned | Ý tưởng | `releases/v1.6-dinh-lang.md` |
| **v1.7** | Bản Hội làng | Lý do quay lại hằng ngày: BXH, Lệnh làng, chuyển máy | Web + backend | A1b (có) + **A2** | Q4/2027 (~11/2027) | Planned | Ý tưởng | `releases/v1.7-hoi-lang.md` |
| **v2.0** | Bản Gánh hàng rong | Đưa game lên điện thoại (App Store, Google Play), chung tiến trình/BXH với web | iOS + Android (+ web) | **A3** (+ A2 vì có BXH/đồng bộ) | Q1/2028 (nhắm trước Tết Mậu Thân ~26/1/2028 **[KC]**) | Planned | Ý tưởng | `releases/v2.0-ganh-hang-rong.md` |

**Vì sao đánh số như vậy:** bản hệ thống chen ngay sau v1.0 nên nhận số **v1.1**, các bản sau dịch lên 1 số. Cách này giữ
nguyên thứ tự tương đối cũ (Vô tận → tiếng Anh/cổng → vùng 2 → 3 → 4 → online → mobile), ít gây nhầm nhất. Vô tận vẫn đứng
trước Cây đa: nó làm nhanh nhờ bộ sinh đợt có sẵn từ v1.1, và giúp game "dày" hơn khi vào Basic Launch CrazyGames. Bản hệ
thống là MINOR (không phải v1.0.x) vì đổi cấu trúc lớn, cần đủ vòng đời + RC (§1.1).

**Được gì / mất gì so với thứ tự cũ:** (+) KT-C5 tự giải: kỷ lục Vô tận có replay, lên BXH được sau này; Cây đa, vùng 2–4 làm
trên nền nội dung JSON + lõi tất định, nhanh và an toàn hơn; không còn A1b chạy song song vùng 3; phương án mobile sớm (R6) chỉ
còn thiếu A3. (−) **Lỡ nhịp nội dung dịp Tết** (Vô tận ~28/1 → ~8/4/2027, R11). Cây đa/CrazyGames lùi ~5 tuần (18/3 → 22/4).
Vùng 2 lùi ~5 tuần. Đình làng sát Trung thu hơn.

Ý tưởng chưa có version (xếp sau khi có số liệu): kiếm tiền (quảng cáo thưởng qua cổng, skin/gói vùng, chờ R3), Poki
(chờ R2), tranh/nhạc thuê (chờ R4), thành tựu, tuỳ chọn hỗ trợ đầy đủ, Zalo Mini App (vướng pháp lý, `business/go-live.md` §1).

### Sơ đồ nối kiến trúc ↔ version
```
Kiến trúc  A0 (+git) ─────┬─ A1a/B1+B2 + A1b/B3 + pool/lưới/sinh đợt + CI (v1.1 Rường cột) ─┬─────────────────────────────────────────────── A2/B4 ─┬─ A3/B5 ─┐
                          │                                                                 │                                                    │         │
Business   v1.0 ─ v1.0.x ─┴──────────────── v1.1 Rường cột ─────────────────────────────────┴─ v1.2 Giếng làng ─ v1.3 Cây đa ─ v1.4 Núi rừng ─ v1.5 Sông nước ─ v1.6 Đình làng ─ v1.7 Hội làng ─ v2.0 Gánh hàng rong
           2/1 + 7/1/2027                    11/3/2027                                          8/4/2027           22/4/2027      ~6/2027         ~8/2027          ~9/2027          ~11/2027        Q1/2028
```
Đọc: một version chỉ được vào **RC** khi giai đoạn kiến trúc nằm phía trên nó đã **Xong**. Riêng v1.1 làm chính giai đoạn
A1a + A1b, nên RC của v1.1 = A1a + A1b xong.

---

## 3. Trạng thái giai đoạn kiến trúc (cổng chặn version)

Nguồn: `architecture/README.md`. Cập nhật cột "Trạng thái" khi andromeda/hercules báo xong (Kuroko ghi).
Toàn bộ tài liệu kiến trúc đang ở trạng thái **Đề xuất**: chủ nhân cần duyệt ADR liên quan trước khi giai đoạn bắt đầu.
*(Cột "Cửa sổ dự kiến" dưới đây là theo thứ tự version mới; `architecture/README.md` do andromeda cập nhật riêng.)*

| Giai đoạn | Nội dung ngắn | Chặn version | Trạng thái (11/12/2026) | Quyết định phải chốt trước | Công **[GĐ]** | Cửa sổ dự kiến |
|---|---|---|---|---|---|---|
| A0: Web tĩnh | Vite + Canvas trên Cloudflare Pages + itch; save localStorage; analytics không cookie | v1.0 | Đang dùng; **có git** (KT-C1 = Có). Việc rẻ V1–V5: V5 xong, V2 giữ dạng quy ước, V1/V3/V4 đầy đủ dời v1.1 (`releases/v1.0-dong-bang.md` §2.2) | — | 0 | Tới 7/1/2027 |
| A1a: Monorepo + nền nội dung (B1 + B2) | pnpm/Turborepo, `content` JSON + **i18n**, `PlatformAdapter`/`SaveAdapter`, interface `Renderer` | **v1.1** (làm trong bản) và mọi version sau | Chưa bắt đầu. **Không còn bị chặn bởi git** | Duyệt ADR-0001/0002 | 1–1,5 tuần | B1: 11–15/1/2027 · B2: 18–29/1/2027 |
| A1b: Lõi tất định (B3) | `game-core` không DOM, RNG có seed, replay, `SIM_VERSION`, test tất định chéo engine | **v1.1** (làm trong bản); điều kiện cho v1.2 (kỷ lục có replay), v1.7, v2.0 | Chưa bắt đầu | Duyệt ADR-0003 | 1,5–2 tuần | 1–3/2 + 15–26/2/2027 (nghỉ Tết ~4–14/2) |
| Gói thuật toán kèm A1b | Object pool, lưới không gian cho chọn mục tiêu, sinh đợt quái theo ngân sách | **v1.1** (làm trong bản); bộ sinh đợt là điều kiện cho v1.2 | Tài liệu `architecture/algorithms.md` đang viết (andromeda) | andromeda xong tài liệu trước 8/1/2027 | ~1 tuần **[GĐ]** | 15–26/2/2027 |
| A2: Backend lõi (B4) | Workers `/v1` + Neon Postgres + Upstash Redis + Queues + R2; tài khoản ẩn danh; xác minh replay | **v1.7**, v2.0 (vì có BXH/đồng bộ) | Chưa bắt đầu | KT-C2, KT-C4, KT-C6, KT-C7; duyệt ADR-0005–0011 | 3–4 tuần | 9–10/2027 |
| A3: Mobile (B5) | `apps/mobile` Capacitor, IAP/ads adapter, liên kết Apple/Google, buộc cập nhật, CI ký app | **v2.0** | Chưa bắt đầu | KT-C3, KT-C6; tài khoản Apple/Google | 3–5 tuần + duyệt store | 11/2027 – 1/2028 |
| A4: Mở rộng tải | Read replica, nâng gói, kho analytics riêng… | Không gắn version | — | KT-C4 (trần chi phí) | theo bước | Khi chạm ngưỡng `architecture/scalability.md` §2 |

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
| **RC** | Đóng tính năng, chỉ sửa lỗi + chỉnh số/chỉnh hình | (1) Mọi Must xong, Should chưa xong đã cắt theo bảng điểm cắt; (2) giai đoạn kiến trúc bắt buộc **Xong** (§3); (3) draco ghi `qa-report.md`: đạt tiêu chí phát hành của version (dựa trên `engineering/testing.md`: §0 cho v1.0, §9 cho v1.1+, §5 ma trận thiết bị, §6 hiệu năng, §8 mức lỗi; mobile thêm `architecture/platforms/mobile.md` §2–§3); (4) tag `web-vX.Y.Z-rc.N` | Kuroko xác nhận qa-report; **chủ nhân** chơi bản RC | In progress |
| **Released** | Công khai cho người chơi | 0 lỗi P0/P1 mở; mọi ô "Tiêu chí phát hành" trong file version đã tích; ghi chú phát hành sẵn sàng; tag `web-vX.Y.Z` | **Chủ nhân** đồng ý và tự bấm phát hành (agent không deploy/publish) | Released |
| **Hotfix** | Đang vá bản đã phát hành | Có lỗi P0 (vá ≤ 48 h) hoặc gom P1/cân bằng (PATCH ≤ 1 lần/tuần) | Kuroko mở hotfix; **chủ nhân** bấm phát hành | Released |
| **Cancelled** | Không làm nữa | Lý do ghi trong file; các Must đã chuyển sang version khác hoặc về ý tưởng | **Chủ nhân** | Cancelled |

### Chính sách vá chung (áp cho mọi version)
- **P0** (không vào game, mất save, crash, kẹt tiến trình, gian lận BXH dễ dàng): hotfix ≤ 48 h. **P1**: gom vào PATCH kế
  tiếp (≤ 1 tuần). **P2–P3**: vào MINOR sau (`engineering/testing.md` §8).
- Web: chỉ vá **bản mới nhất** (người chơi web luôn nhận bản mới nhất). Mobile: vá trên nhánh `hotfix/mobile-X.Y`; trong
  lúc chờ store duyệt, tắt tính năng lỗi bằng remote config (từ khi có A2).
- Mỗi PATCH: draco chạy smoke test (luồng chính + lỗi vừa sửa + 1 thiết bị P0 liên quan) + chuyển save nếu có; đặt tag git.
- Ngày phát hành mặc định **thứ Năm** (còn thứ Sáu để vá trước cuối tuần) **[GĐ]**. Không phát hành ngày lễ lớn
  (31/12–1/1, kỳ nghỉ Tết Nguyên đán, 30/4–1/5, 2/9) trừ P0.
- Cân bằng ảnh hưởng điểm (từ v1.1 có `SIM_VERSION`) → tăng `SIM_VERSION` → khi có BXH (v1.7) thì BXH sang kỳ mới
  (`business/go-live.md` §5).

---

## 5. Cách chủ nhân thêm / đổi / huỷ một version

Chủ nhân có thể tự sửa file, hoặc chỉ cần nói với Kuroko (vd "dời Lợn lòi từ v1.2 sang v1.4", "huỷ v1.5"). Kuroko giao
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
3. Version đã Scoped → báo Kuroko để pegasus cập nhật `requirements.md` (AC mới/bỏ). Với v1.0, file version có mục
   "Thay đổi cho requirement" để pegasus làm theo.
4. **Riêng v1.0:** phạm vi + ngày gốc nằm ở `business/roadmap.md` (đã duyệt): đổi ở đó trước, file release chỉ tóm lại.

**Đánh số lại (chỉ version còn Planned)**
1. Tạo file mới `releases/vX.Y-<ten-ma>.md` với nội dung cũ, sửa số + mọi tham chiếu chéo, ghi nhật ký trong file.
2. File cũ đổi thành 3 dòng "đã chuyển" trỏ sang file mới; xoá khi không còn ai dẫn link cũ.
3. Sửa §1.1 (ví dụ), §1.2, §1.4, §2, sơ đồ, §3, §6 và ghi §7.2.

**Huỷ version**
1. Đổi trạng thái thành **Cancelled** (không xoá file), ghi lý do và nơi chuyển các Must trong mục "Nhật ký thay đổi".
2. Cập nhật bảng §2. Nếu đã có thư mục IT: ghi "Cancelled" vào `status.md` của version đó.
3. Version chỉ mới Planned → được đánh số lại các version sau; đã Scoped → giữ số, không dùng lại.

**Mẫu dòng nhật ký:** `- YYYY-MM-DD — <ai> — <thay đổi> — <lý do>`

---

## 6. Quyết định chưa chốt và version bị ảnh hưởng

Ký hiệu: **KT-C1…C7** = câu hỏi kiến trúc (`architecture/README.md`); **Q3–Q5** = câu hỏi `business/roadmap.md`
(Q1, Q2 đã chốt 10/12/2026); **R1–R12** = câu hỏi của kế hoạch release này. Lưu ý: "C1–C10" trong roadmap v1.0 là
**điểm cắt**, không phải câu hỏi kiến trúc.

| # | Câu hỏi | Khuyến nghị | Hạn | Version bị ảnh hưởng | Nếu chưa chốt |
|---|---|---|---|---|---|
| **KT-C1** | Cho commit + tag git | — | — | — | **Đã chốt Có 11/12/2026**: repo `bamboo-village`, `main` @ `88ec15c`, tag `mvp-demo`. v1.0 dùng tag `web-v1.0.0`; v1.1 (A1a) không còn bị chặn |
| **Q4** | Lịch rảnh của chủ nhân quanh 13/12–7/1 (thêm: duyệt hướng hình ảnh màn 1 ngày 16/12) | Xác nhận | 12/12/2026 | v1.0; mọi lịch sau dựa trên **[GĐ]** 6–10 giờ/tuần | Lịch v1.0 có thể trượt trong tuần |
| **R9** | Duyệt trọng tâm mới v1.0: Rắn độc lên Must, H1–H4 Must, H5–H11 Should, H12–H16 Could, cắt hệ thống theo `releases/v1.0-dong-bang.md` §2.2 | Duyệt | **CN 13/12/2026** | v1.0 (requirement), v1.1 (nhận phần hệ thống), v1.2 (nhận Should bị cắt) | hercules chỉ làm được các nhóm AC không đổi |
| **R12** | Nối Cloudflare Pages với GitHub để preview tự động theo nhánh (chủ nhân tự nối; production vẫn do chủ nhân bấm) | Có: bớt việc tay của chủ nhân mỗi lần DEV báo xong | 14/12/2026 | v1.0 và mọi bản sau | Chủ nhân tự chạy `deploy:preview` mỗi lần |
| **Q3** | Duyệt tên làng/nhân vật, giọng kể (`business/story.md`) | Duyệt như đề xuất | 16/12/2026 | v1.0 (thoại), v1.3 (dịch tên), v1.4–v1.6 (nội dung truyện) | Đổi tên sau v1.3 → phải dịch/sửa lại cả vi/en |
| **R10** | Mở **bản chơi thử** màn 1–2 trên production ngày 24/12/2026 (`web-v1.0.0-beta.1`) | Có nếu 20/12 đạt đủ 5 điều kiện (`releases/v1.0-dong-bang.md` §5.1) | CN 20/12/2026 | v1.0 | Giữ kế hoạch 2/1, không mất gì |
| **Q5** | Có soft launch 2/1 không | Có | 23/12/2026 | v1.0, v1.0.x (v1.0.1 có thể ra trước 7/1) | Áp C7: ra thẳng 7/1 nhãn Beta |
| **R1** | Thứ tự: Vô tận (v1.2) trước, tiếng Anh + CrazyGames (v1.3) sau? | Có: Vô tận làm nhanh nhờ bộ sinh đợt của v1.1, và làm game "dày" hơn khi vào Basic Launch | 6/1/2027 (họp go/no-go) | v1.2, v1.3 | Giữ thứ tự đề xuất |
| **R11** | Chấp nhận lỡ nhịp nội dung dịp Tết (Vô tận ~28/1 → ~8/4/2027) để làm bản hệ thống trước, đúng chỉ đạo 11/12? Video Tết "Giữ đình đêm giao thừa" quảng bá v1.0 | Chấp nhận | 6/1/2027 | v1.1, v1.2, chiến dịch Tết (`business/go-live.md` §4) | Giữ thứ tự mới |
| **KT-C5** | Làm A1b trước Vô tận để kỷ lục lên BXH được? | **Tự giải** theo thứ tự mới (A1b ở v1.1, trước Vô tận v1.2) | Khi duyệt thứ tự version | v1.2, v1.7 | — |
| **R2** | Chỉ CrazyGames, hay nộp cả Poki (có thể phải độc quyền web **[KC]**) | Chỉ CrazyGames ở v1.3; xét Poki sau khi có số liệu Basic Launch | Trước Scoped v1.3 (~9/4/2027) | v1.3 và kênh của mọi version sau | Chỉ CrazyGames |
| **R3** | Kiếm tiền: quảng cáo thưởng qua SDK cổng, skin Trung thu, IAP mobile; cần tham vấn pháp lý trước (gộp Q6 cũ) | Tham vấn trong Q2/2027; chưa bật ở v1.3 | Trước Scoped v1.4 (~đầu 5/2027) | v1.3.x/v1.4 (quảng cáo cổng), v1.6 (skin), v2.0 (IAP/ads) | Không kiếm tiền tới khi có ý kiến pháp lý |
| **R4** | Ngân sách thuê hoạ sĩ/nhạc sĩ (Q4 cũ) | Quyết sau số liệu CrazyGames (~5/2027) | Trước Scoped v1.4 | v1.4–v1.6 (tranh vùng), v2.0 (ảnh store) | Tiếp tục vẽ bằng code |
| **KT-C2** | Đổi DB chính D1 → Neon Postgres + Upstash Redis | Duyệt | Trước Scoped v1.7 | v1.7, v2.0 | A2 không lập kế hoạch được |
| **KT-C4** | Trần chi phí hạ tầng/tháng | 50 USD/tháng ở S1 | Trước Scoped v1.7 | v1.7, v2.0, A4 | Không đặt cảnh báo chi được → không bật backend |
| **KT-C6** | Tham vấn pháp lý VN (giấy phép game, NĐ 147/2024 **[KC]**) trước BXH online và app ở store khu vực VN | Tham vấn trước A2/A3 | Trước Scoped v1.7 | **v1.7**, **v2.0**, R3 | v1.7: BXH chỉ bật ngoài bản hướng người Việt **[GĐ]**; v2.0: phát hành ngoài khu vực VN trước |
| **KT-C7** | Seed Lệnh làng: server công bố hay sinh từ ngày | Server công bố; offline có bản luyện tập | Trước Scoped v1.7 | v1.7 | Lệnh làng không vào requirement được |
| **R5** | Thứ tự v1.6 (kết truyện) và v1.7 (online): có cần Lệnh làng chủ đề Trung thu (~15/9/2027 **[KC]**) không? | Kết truyện trước; sự kiện Trung thu dạng màn offline trong v1.6 | ~6/2027 | v1.6, v1.7 | Giữ thứ tự |
| **R7** | Cây Phúc Làng có tính vào điểm BXH không (Q8 cũ) | Không: BXH chơi với cây "chuẩn" cố định | Trước Scoped v1.7 | v1.5 (thiết kế save), v1.7 | Theo khuyến nghị |
| **KT-C3** | Duyệt Capacitor cho mobile (ADR-0004) | Duyệt | Trước Scoped v2.0 (~10/2027) | v2.0 | A3 không bắt đầu được |
| **R6** | Thời điểm mobile: Q1/2028 có BXH/đồng bộ (sau v1.7), hay kéo sớm ~Q3/2027 bản offline (A1a + A1b đã có từ v1.1, chỉ còn A3, không A2)? | Giữ Q1/2028, trừ khi số liệu v1.3–v1.4 cho thấy > 60% người chơi dùng điện thoại **[GĐ]** | Xem lại 6/2027 | v2.0 (và đẩy lùi v1.5–v1.7 nếu kéo sớm) | Giữ Q1/2028 |
| **R8** | Số version trên store: `mobile-v1.0.0` (theo `repository-structure.md`) hay `2.0.0` cho khớp tên business | `1.0.0`: marketing dùng tên mã "Bản Gánh hàng rong", không dùng số | Trước Scoped v2.0 | v2.0 | `1.0.0` |

---

## 7. Lịch sử

### 7.1 Changelog phát hành (ghi khi một version/PATCH được phát hành)
| Ngày | Version | Tên mã | Tag thành phần | Tóm tắt 1 dòng |
|---|---|---|---|---|
| 11/12/2026 | (MVP, không phát hành công khai) | — | `mvp-demo` (`88ec15c`) | Commit + tag baseline MVP lên `github.com/longkuroko/bamboo-village` (KT-C1 = Có) |
| — | — | — | — | Dòng phát hành đầu dự kiến: 24/12/2026 `web-v1.0.0-beta.1` (nếu R10 = Có), hoặc 2/1/2027 v1.0.0 (Beta) `web-v1.0.0` |

### 7.2 Nhật ký kế hoạch
- 2026-12-11 — orion — Lập kế hoạch release v1.0 → v2.0 (8 version), quy ước đánh số, vòng đời, bảng nối kiến trúc,
  theo yêu cầu chủ nhân: business có version riêng, kiến trúc có giai đoạn riêng, có bản mobile sau này.
- 2026-12-11 — orion — Ghi chú: v1.1 dự kiến cuối 1/2027 như roadmap, nhưng tiếng Anh + cổng game tách thành v1.2 (giữa
  3/2027) vì nay cần A1a trước (kiến trúc ra đời sau roadmap); roadmap ước "CrazyGames ~2/2027" lùi ~1 tháng.
- 2026-12-11 — orion — **Đổi trọng tâm v1.0** theo chỉ đạo chủ nhân (luật chơi, bối cảnh, hình ảnh, quái, cảnh quan; production
  sớm nhất). Rắn độc lên Must; thêm H1–H16; cắt phần hệ thống; đề xuất bản chơi thử 24/12 (R10). Ngày 2/1 và 7/1 giữ nguyên.
- 2026-12-11 — orion — **Sắp lại thứ tự version**: thêm **v1.1 "Bản Rường cột"** (nâng cấp hệ thống: A1a + A1b + pool + lưới không
  gian + sinh đợt theo ngân sách + test/CI + analytics đầy đủ; thuật toán tham chiếu `architecture/algorithms.md`). Dịch:
  Giếng làng v1.1 → v1.2, Cây đa v1.2 → v1.3, Núi rừng v1.3 → v1.4, Sông nước v1.4 → v1.5, Đình làng v1.5 → v1.6, Hội làng
  v1.6 → v1.7. Thêm quy tắc "MINOR kỹ thuật" và quy trình đánh số lại (§1.1, §5). Thêm R9–R12; KT-C5 tự giải.
  File mới: `v1.1-ruong-cot.md`, `v1.2-gieng-lang.md`, `v1.3-cay-da.md`, `v1.4-nui-rung.md`, `v1.5-song-nuoc.md`,
  `v1.6-dinh-lang.md`, `v1.7-hoi-lang.md`. File cũ thành bản "đã chuyển", **xoá được**: `v1.1-gieng-lang.md`, `v1.2-cay-da.md`,
  `v1.3-nui-rung.md`, `v1.4-song-nuoc.md`, `v1.5-dinh-lang.md`, `v1.6-hoi-lang.md` (orion không có công cụ xoá file).
- 2026-12-11 — orion — Ghi **KT-C1 = Có** (chủ nhân chốt 11/12): repo `github.com/longkuroko/bamboo-village`, `main` @ `88ec15c`,
  tag `mvp-demo`. Bỏ phương án rollback tạm (`dist` nén) cho v1.0, dùng tag `web-v1.0.0`; gỡ điều kiện chặn git cho v1.1/A1a.
