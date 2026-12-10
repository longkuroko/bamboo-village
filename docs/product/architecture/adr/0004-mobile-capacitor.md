# ADR-0004: Mobile bằng Capacitor
- Trạng thái: Đề xuất
- Ngày: 2026-12-10
- Áp dụng từ: A3 (bản mobile đầu tiên)

## Bối cảnh
Chủ nhân sẽ làm bản mobile. Game là Canvas 2D + HTML/CSS + TS; cần IAP/ads trên store; đội 1 người.

## Các phương án
Bảng đầy đủ ở `../tech-stack.md` §3. Tóm tắt:
| | **Capacitor** | React Native | Flutter | Native |
|---|---|---|---|---|
| Dùng lại sim + renderer + UI | 100% | sim có, UI/render viết lại | không | không |
| Công tới bản đầu [GĐ] | 3–5 tuần | 3–4 tháng | 4–6 tháng | 6+ tháng × 2 |
| Rủi ro | WebView Android yếu; store "web wrapper" | Hai UI song song | Hai bản sim → xác minh replay vỡ | Chi phí |

## Quyết định
Capacitor; asset đóng gói, offline-first; adapter native qua `packages/platform`; IAP RevenueCat, ads AdMob.

## Hệ quả
- Tốt: một codebase, một bản sim, phát hành mobile nhanh.
- Xấu: hiệu năng phụ thuộc WebView; một số plugin cộng đồng cần kiểm bảo trì [KC].
- Việc phải làm: benchmark (ADR-0002), checklist store ở `../platforms/mobile.md` §3.

## Khi nào xem lại
< 45 FPS trên máy tầm thấp **sau** khi đã có renderer WebGL; hoặc store từ chối vì "web wrapper" 2 lần.
