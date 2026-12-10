# Architecture Decision Records

Quy tắc: mỗi quyết định lớn một file `NNNN-<slug>.md`; ADR đã **Chấp nhận** không sửa nội dung — tạo ADR mới
"Thay thế ADR-XXXX". Tất cả dưới đây đang **Đề xuất** (2026-12-10), chờ chủ nhân duyệt.

| ADR | Quyết định | Giai đoạn | Trạng thái |
|---|---|---|---|
| [0001](0001-monorepo-pnpm-turborepo.md) | Monorepo pnpm workspaces + Turborepo (thay npm workspaces ở `engineering/tech.md` §2) | A1a | Đề xuất |
| [0002](0002-client-render-canvas2d.md) | Giữ Canvas 2D tự viết sau interface `Renderer`; PixiJS dự phòng | A0/A1a | Đề xuất |
| [0003](0003-deterministic-game-core.md) | `game-core` TS tất định dùng chung client + server | A1b | Đề xuất |
| [0004](0004-mobile-capacitor.md) | Mobile bằng Capacitor | A3 | Đề xuất |
| [0005](0005-backend-cloudflare-workers.md) | Backend serverless Cloudflare Workers + Queues + R2 | A2 | Đề xuất |
| [0006](0006-primary-db-postgres.md) | DB chính Neon Postgres qua Hyperdrive (thay D1 ở `engineering/tech.md` §3) | A2 | Đề xuất |
| [0007](0007-leaderboard-redis-cache.md) | BXH bằng Redis sorted set + edge cache; Postgres là nguồn sự thật | A2 | Đề xuất |
| [0008](0008-anti-cheat-replay.md) | Chống gian lận bằng xác minh replay bất đồng bộ | A2 | Đề xuất |
| [0009](0009-analytics-pipeline.md) | Analytics qua Analytics Engine + R2, không vào DB chính | A0→A2 | Đề xuất |
| [0010](0010-auth-anonymous-linking.md) | Tài khoản ẩn danh + JWT, liên kết Apple/Google | A2/A3 | Đề xuất |
| [0011](0011-api-versioning-client-compat.md) | Versioning API `/v1` + buộc cập nhật qua remote config | A2/A3 | Đề xuất |
| [0012](0012-replay-verify-benchmark-wasm-gate.md) | Đo bắt buộc CPU xác minh replay trên Worker; ngưỡng giữ TS hay port phần nóng sang Rust/WASM (bổ sung ADR-0003/0008) | cuối A1b → A2 | Đề xuất (2026-12-11) |
