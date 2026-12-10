# Kiến trúc: Thủ Thành Làng Tre

Ngày: 2026-12-10 · Lập bởi: andromeda (Solution Architect) · Trạng thái: **đề xuất, chờ chủ nhân duyệt**
**[KC]** = giá/giới hạn dịch vụ bên thứ ba cần kiểm chứng lại trước khi chốt · **[GĐ]** = giả định.

Tài liệu này là **mảng kiến trúc**, tách khỏi version business. Kiến trúc chia theo **giai đoạn A0–A4**; mỗi
giai đoạn ghi rõ phải sẵn sàng **trước** tính năng business nào. `orion` dùng bảng ở cuối trang để xếp version.
Thay thế các phần kỹ thuật tương ứng trong `engineering/tech.md` (§2 cấu trúc dự án, §3 backend/D1) — xem ADR-0001, ADR-0006.

## Kiến trúc mục tiêu trong 1 trang

```
        Người chơi: trình duyệt (domain, itch, cổng game)        App iOS / Android (Capacitor)
                    │                                                    │
                    ▼                                                    ▼
   ┌───────── CLIENT (TypeScript, dùng chung ~95% mã) ──────────────────────────────────┐
   │ apps/web (shell web/cổng)            apps/mobile (shell Capacitor: IAP, ads, push)  │
   │      └──────── packages/client: Canvas 2D renderer · UI HTML/CSS · Web Audio ───────┘
   │                packages/game-core: sim TẤT ĐỊNH (tick 60/s, RNG có seed, replay)    │
   │                packages/content: màn/quái/tháp/thoại/i18n (JSON + schema)           │
   │      Chơi được 100% offline. Mọi tính năng online đều "tắt êm" khi mất mạng.       │
   └──────────────────────────────┬──────────────────────────────────────────────────────┘
                                  │ HTTPS /v1 (JSON, zod contract)   ← từ giai đoạn A2
   ┌──────────────────────────────▼───────── BACKEND (serverless, managed) ─────────────┐
   │ Cloudflare Workers (Hono): API stateless, rate limit, xác thực JWT                  │
   │   ├─ Edge cache: cấu hình ngày, top-100 BXH (15–30 s), remote config               │
   │   ├─ Upstash Redis: BXH (sorted set), rate limit, idempotency                       │
   │   ├─ Neon Postgres (Singapore) qua Hyperdrive: nguồn sự thật — người chơi, save,   │
   │   │     run (phân vùng theo tháng, TTL 90 ngày), điểm tốt nhất, quyền lợi mua hàng  │
   │   ├─ Cloudflare Queues → Worker nền: ghi run theo lô, XÁC MINH REPLAY bằng game-core│
   │   ├─ R2 (object storage, lifecycle xoá tự động): replay, sao lưu DB, log, analytics thô│
   │   └─ Workers Analytics Engine: sự kiện analytics — KHÔNG BAO GIỜ ghi vào Postgres   │
   │ Sentry (lỗi web/mobile/API) · uptime check · cảnh báo chi phí                       │
   └─────────────────────────────────────────────────────────────────────────────────────┘
```

Nguyên tắc chốt:
1. **Một lõi game, nhiều vỏ.** `game-core` thuần TS, tất định, chạy giống hệt trên trình duyệt, WebView mobile
   và Worker (để xác minh replay). Web và mobile chỉ khác lớp vỏ + adapter nền tảng.
2. **Offline trước, online là phần cộng thêm.** Không tính năng nào chặn việc chơi khi backend lỗi.
3. **Không tự vận hành máy chủ.** Không VM, không Kubernetes, không disk tự quản → rủi ro đầy disk/OOM chuyển
   thành giới hạn có cấu hình (giới hạn kích thước request, TTL, lifecycle, CPU limit).
4. **Ghi dồn đi qua hàng đợi, đọc nóng đi qua cache.** Postgres chỉ nhận ghi đã gom lô và đọc không cache được.
5. **Mỗi bảng/bucket đều có chính sách xoá.** Không có dữ liệu tăng vô hạn.

## Mục lục
| File | Nội dung |
|---|---|
| [overview.md](overview.md) | Sơ đồ khối, thành phần, mô hình dữ liệu, 7 luồng dữ liệu chính |
| [tech-stack.md](tech-stack.md) | Công nghệ theo lớp + lý do + phương án thay thế; đánh giá lại D1; so sánh framework mobile |
| [scalability.md](scalability.md) | Giai đoạn tải S0–S3 (1k→1M DAU): req/s, ghi/s, dung lượng, chi phí, ngưỡng; 4 điểm nóng |
| [operations.md](operations.md) | Chống OOM / đầy disk / quá tải DB; giám sát, cảnh báo, sao lưu, runbook; môi trường |
| [platforms/web.md](platforms/web.md) | Riêng của web/cổng game, phát hành, cập nhật |
| [platforms/mobile.md](platforms/mobile.md) | Riêng của iOS/Android, store, IAP/ads, buộc cập nhật |
| [repository-structure.md](repository-structure.md) | Monorepo, quy tắc phụ thuộc, đặt tên, branch/tag, **lộ trình chuyển từ MVP** |
| [adr/README.md](adr/README.md) | 11 quyết định kiến trúc (ADR-0001 … 0011) |

## Giai đoạn kiến trúc ↔ version business cần nó

Giai đoạn A0–A3 kích hoạt **theo tính năng** (business muốn bật gì); A4 kích hoạt **theo tải đo được**.
Cột "theo roadmap hiện tại" chỉ là gợi ý từ `business/roadmap.md`; orion lập version chính thức.

| Giai đoạn | Nội dung kiến trúc | Phải xong **trước** tính năng business | Công sức [GĐ] | Theo roadmap hiện tại |
|---|---|---|---|---|
| **A0 — Web tĩnh** | Vite + Canvas tĩnh trên Cloudflare Pages + itch.io; save localStorage; analytics không cookie (CF Web Analytics + bộ đếm sự kiện) | v1.0 (đang có) | 0 (+ việc rẻ ở dưới) | v1.0, v1.0.x |
| **A1a — Monorepo + nền nội dung** | pnpm/Turborepo; `content` (JSON + schema + **i18n**); `PlatformAdapter`/`SaveAdapter`; interface `Renderer` | Tiếng Anh, nộp cổng game (SDK CrazyGames/Poki), PWA | 1–1,5 tuần | Ngay sau 7/1, trước **v1.1** |
| **A1b — Lõi tất định** | Tách `game-core` (không DOM, RNG có seed, cấm hàm siêu việt), event bus thay gọi `Fx`, ghi/chạy lại **replay**, `SIM_VERSION`, test tất định chéo engine | Mọi chế độ **có xếp hạng** (Vô tận online, Lệnh làng), mọi thứ cần A2/A3 | 1,5–2 tuần | Trước **Vô tận** (v1.1) nếu muốn kỷ lục Vô tận sau này lên BXH; muộn nhất trước A2 |
| **A2 — Backend lõi** | Workers API `/v1` + Neon Postgres + Upstash Redis + Queues + R2 + Analytics Engine; tài khoản ẩn danh; xác minh replay; remote config/feature flag; Sentry | **BXH**, **Lệnh làng**, **đồng bộ tiến trình / mã chuyển máy**, Cây Phúc Làng đồng bộ, retention D1/D7 trên domain, quyền lợi mua hàng dùng chéo nền tảng | 3–4 tuần | **v2.0** (roadmap mục 8) — hoặc sớm hơn nếu kéo BXH lên |
| **A3 — Mobile** | `apps/mobile` Capacitor; adapter IAP (RevenueCat) + ads (AdMob) + lưu an toàn; liên kết tài khoản Apple/Google; buộc cập nhật; CI ký & đẩy store | **Phát hành app iOS/Android**, IAP trên mobile | 3–5 tuần + thời gian duyệt store | Sau A1 (bắt buộc). Cần A2 **chỉ khi** app có BXH/đồng bộ/mua dùng chéo web |
| **A4 — Mở rộng tải** | Read replica, nâng gói Redis/Postgres, kho analytics riêng, tách xác minh replay sang job batch, đẩy thông báo rải đều | Không gắn tính năng — bật khi chạm ngưỡng trong `scalability.md` | theo từng bước | Khi DAU > ~70k hoặc chạm ngưỡng |

Điều kiện ngoài kỹ thuật (chặn A2/A3, chủ nhân quyết): giấy phép trò chơi tại VN khi có máy chủ/BXH/thanh toán
và khi phát hành app trong store khu vực VN **[KC — NĐ 147/2024]**; xem câu hỏi ở cuối.

## Việc kiến trúc trong v1.0 (trước 7/1/2027) — chỉ việc rẻ, không đổi cấu trúc
Tổng ≤ 1 ngày công của hercules, **không bắt buộc**; nếu tuần 2–3 căng thì dời hết sang A1b mà không mất gì.
| # | Việc | Công | Lợi ích |
|---|---|---|---|
| V1 | Thêm `src/game/rng.ts` (mulberry32) và thay 3 chỗ `Math.random()` **trong logic** `game.ts` (dòng ~298 `beatT`, ~437–439 lệch vị trí quái, ~458). Giữ `Math.random` ở `fx.ts`, `audio.ts` và các dòng chỉ sinh hiệu ứng | 1–2 h | Mô phỏng cân bằng headless lặp lại được theo seed (draco/test dùng ngay) |
| V2 | Quy ước: **không thêm DOM/`window` vào `src/game/`**; logic Gọi trâu, Rắn độc, độ khó viết trong `src/game`, chữ thoại trong `src/data/story.ts` (đã có kế hoạch) | 0 | Giữ đường tách `game-core` rẻ |
| V3 | Save `save:v2` có trường `schemaVersion` + hàm `migrate(vN→vN+1)` thuần (đã có kế hoạch chuyển v1→v2) | trong việc sẵn có | Đồng bộ đám mây sau này dùng lại hàm migrate |
| V4 | Mọi sự kiện analytics kèm `app_version` + `platform`; build tiêm `__APP_VERSION__` (hiện ở màn "Thông tin") | 30 phút | Phân tích theo phiên bản, chuẩn bị buộc cập nhật |
| V5 | Commit baseline vào git trước khi phát hành (chủ nhân đang giữ quyết định chưa commit) | 10 phút | Có điểm rollback cho bản phát hành — xem câu hỏi C1 |
Không làm trong v1.0: monorepo, tách package, i18n, event bus, backend, đổi `Math.atan2`.

## Câu hỏi chủ nhân cần quyết
| # | Câu hỏi | Khuyến nghị | Hạn |
|---|---|---|---|
| C1 | Cho phép commit + tag code trước soft launch 2/1? (hiện MVP chưa có commit nào) | Có — không có git thì không rollback được bản lỗi | 30/12 |
| C2 | Duyệt đổi DB chính từ **D1 → Neon Postgres + Upstash Redis** (ADR-0006/0007) | Duyệt | trước khi lập kế hoạch A2 |
| C3 | Duyệt **Capacitor** cho mobile (ADR-0004) | Duyệt | trước A3 |
| C4 | Trần chi phí hạ tầng/tháng cho A2 (để đặt cảnh báo + giới hạn chi) | 50 USD/tháng ở S1, xét lại khi DAU > 10k | trước A2 |
| C5 | Có làm A1b sớm (trước Vô tận v1.1) để kỷ lục Vô tận sau này lên BXH được không? | Có nếu BXH Vô tận nằm trong 6 tháng tới; nếu không, làm ngay trước A2 | khi orion lập v1.1 |
| C6 | Pháp lý VN: có tham vấn về giấy phép (G1/thông báo) trước khi bật BXH online và trước khi phát hành app tại store khu vực VN? Phương án tạm: app phát hành ngoài khu vực VN trước | Tham vấn trước A2/A3 | trước A2 |
| C7 | Lệnh làng: seed do server công bố lúc reset (chống tính trước; cần mạng 1 lần/ngày) hay sinh từ ngày (chơi offline hoàn toàn, dễ bị tính trước)? | Server công bố; offline vẫn chơi bản "luyện tập" không xếp hạng | trước A2 |
