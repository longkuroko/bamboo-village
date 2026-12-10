# Nền tảng: Web (domain riêng, itch.io, cổng game)

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng

## 1. Phần dùng chung vs riêng web
| Dùng chung (packages) | Riêng web (`apps/web`) |
|---|---|
| `game-core`, `content`, `client` (renderer, UI, audio), `platform` (interface), `api-client` | Điểm vào Vite, `index.html`, PWA (service worker, manifest), adapter theo đích build, trang `/privacy`, Open Graph |

## 2. Đích build
| `VITE_PLATFORM` | Save | Analytics | Ads | Mạng/BXH | Ghi chú |
|---|---|---|---|---|---|
| `web` (domain) | localStorage → cloud sync (A2) | AE qua `/v1/events` (A0: bộ đếm không cookie) | Không | Có (A2) | PWA bật; banner đồng ý nếu có ID lâu dài |
| `itch` | localStorage | như `web` | Không | Có (A2) | iframe; không PWA |
| `crazygames` / `poki` | SDK cổng (data module) [KC] | sự kiện SDK + `/v1/events` theo phiên | SDK cổng | Tuỳ chính sách cổng về link/gọi ra ngoài [KC] | Tắt PWA, tắt link ngoài, tải đầu nhỏ |
Một bản mã, nhiều bản build; adapter chọn lúc build (tree-shaking bỏ SDK không dùng).

## 3. Phát hành và cập nhật
- Asset có hash: `Cache-Control: public, max-age=31536000, immutable`; `index.html`: `no-cache`.
- Pages: preview mỗi nhánh, prod theo tag `web-vX.Y.Z`; rollback = chọn deployment cũ (runbook R1).
- itch: `butler push dist <user>/thu-thanh-lang-tre:html5 --userversion X.Y.Z`. Cổng: tải zip thủ công.
- PWA (domain, từ A1a): service worker `prompt` mode — có bản mới thì hiện "Có bản mới, tải lại?" ở màn chính,
  **không** tự tải lại giữa trận.
- Ngân sách: JS ≤ 600 KB gzip, tải đầu ≤ 3 MB, tới menu p75 ≤ 3 s trên 4G (theo `engineering/tech.md` §10).

## 4. Tương thích client ↔ API
- Web gần như luôn là bản mới nhất, nhưng tab mở lâu/PWA/iframe cổng có thể chạy bản cũ nhiều ngày.
- Mỗi request gửi `X-Client: web|itch|crazygames|poki`, `X-Client-Version`, `X-Sim-Version`.
- `GET /v1/config` trả `min_supported_version.web`; client cũ hơn → hiện "Cần tải lại để chơi online" (vẫn chơi
  offline được). Run có `sim_version` hết hạn (> 7 ngày sau bản mới) → 409, client báo "bản cũ, điểm không xếp hạng".
- Chi tiết: ADR-0011.

## 5. Rủi ro riêng web
| Rủi ro | Giảm thiểu |
|---|---|
| Safari xoá localStorage của site không truy cập 7 ngày (ITP) [KC] | Sau A2 khuyến khích bật đồng bộ/mã chuyển máy; PWA cài vào màn hình chính ít bị xoá hơn [KC] |
| Cổng yêu cầu độc quyền web (Poki) [KC] | Quyết định business; kỹ thuật chỉ là cờ build |
| Bot gọi API trực tiếp | Turnstile khi tạo tài khoản, rate limit, verify replay |
