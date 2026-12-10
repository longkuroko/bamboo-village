# ADR-0003: `game-core` TypeScript tất định, dùng chung client và server
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A1b (trước mọi chế độ xếp hạng và trước A2); bước chuẩn bị V1–V2 trong v1.0

## Bối cảnh
BXH và Lệnh làng cần server tính lại điểm từ replay (ADR-0008); mô phỏng cân bằng cần lặp lại theo seed; mobile
và web phải cho cùng kết quả. Hiện trạng MVP: `src/game` không đụng DOM, bước cố định 60 tick/s đã có
(`game-screen.ts`), nhưng `game.ts` gọi `Math.random()` ở 3 chỗ logic, dùng `Math.atan2`, và gọi `this.fx.*` trực tiếp.

## Các phương án
| | **TS thuần tất định** | Rust → WASM | Server-authoritative (chơi online) |
|---|---|---|---|
| Dùng lại mã MVP | Có | Không | Một phần |
| Chơi offline | Có | Có | Không |
| Tất định chéo engine | Đạt nếu cấm hàm siêu việt + RNG có seed | Rất mạnh | Không cần |
| Agent AI sửa nhanh | Dễ | Khó | TB |

## Quyết định
`packages/game-core`: tick nguyên, PRNG có seed, chỉ dùng `+ - * / sqrt` và số nguyên cho logic (góc tính bằng
vector, hướng nhìn là trạng thái hiển thị ở client), đầu vào duy nhất là lệnh gắn tick, đầu ra là snapshot +
sự kiện. `SIM_VERSION` tăng khi đổi luật. Replay = `{sim_version, seed, mode, board, commands[]}`.

## Hệ quả
- Tốt: xác minh replay, bot cân bằng, test hồi quy, BXH công bằng giữa nền tảng.
- Xấu: 1,5–2 tuần refactor; luật cấm hàm toán học hơi gò bó.
- Việc phải làm: ESLint cấm; test tất định Node ↔ Chromium ↔ WebKit 50 seed trong CI hằng đêm.

## Khi nào xem lại
Tỉ lệ run hợp lệ bị lệch khi xác minh > 0,1% do khác engine (không phải gian lận) → xem xét số cố định (fixed-point) hoặc WASM.
