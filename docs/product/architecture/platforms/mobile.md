# Nền tảng: Mobile (iOS, Android) — giai đoạn A3

Ngày: 2026-12-10 · Lập bởi: andromeda · Trạng thái: **đề xuất** · **[KC]** cần kiểm chứng · **[GĐ]** giả định
Quyết định framework: **Capacitor** (ADR-0004). Điều kiện bắt đầu: xong A1a + A1b. Cần A2 chỉ khi app có BXH,
đồng bộ, hoặc mua hàng dùng chéo web.

## 1. Phần dùng chung vs riêng mobile
| Dùng chung (100%) | Riêng mobile (`apps/mobile`) |
|---|---|
| `game-core`, `content`, `client`, `api-client`, interface `platform` | Dự án `ios/` + `android/` do Capacitor sinh, `capacitor.config.ts`, adapter native: `SaveAdapter` (Preferences + bản sao trong secure storage), `IapAdapter` (RevenueCat), `AdsAdapter` (AdMob + UMP + ATT), `AuthAdapter` (Sign in with Apple/Google), `HapticsAdapter`, push (FCM/APNs, tuỳ chọn), xử lý nút Back Android, safe area/notch, khoá hướng màn hình |

## 2. Hiệu năng
- Chặn DPR ≤ 2, chế độ tiết kiệm pin 30 FPS (sim vẫn 60 tick/s, chỉ giảm khung vẽ).
- Benchmark bắt buộc trước khi nộp store: Vô tận 200 quái 10 phút trên 1 máy Android tầm thấp (RAM 3–4 GB) và
  iPhone cũ nhất hỗ trợ; mục tiêu ≥ 45 FPS p5, bộ nhớ ổn định. Không đạt → bật renderer PixiJS/WebGL (ADR-0002).
- Asset **đóng gói trong app** (chơi offline lần đầu mở); không tải mã từ xa.

## 3. Store và tuân thủ [KC — đối chiếu hướng dẫn hiện hành]
| Hạng mục | Việc phải làm |
|---|---|
| Apple 4.2 (tính năng tối thiểu) | Game đầy đủ, offline, có tính năng native (haptics, Game Center tuỳ chọn) — không phải bọc website |
| Apple 2.5.2 / cập nhật OTA | Không dùng live update tải JS ở bản đầu; xét Capgo/Appflow sau, chỉ cho sửa lỗi |
| Apple 4.8 | Có Google Sign-In thì phải có Sign in with Apple |
| Xoá tài khoản trong app | Nút "Xoá dữ liệu của tôi" (runbook R10) |
| Nhãn quyền riêng tư / Data safety | Khai: ID ẩn danh, sự kiện chơi, dữ liệu quảng cáo (nếu bật AdMob) |
| Trẻ em | Không vào "Kids category"; không dữ liệu cá nhân; quảng cáo không cá nhân hoá cho người dưới tuổi [KC] |
| Google Play target API | Nâng `targetSdk` theo hạn hằng năm [KC] |
| Phát hành tại khu vực VN | Store có thể yêu cầu giấy phép trò chơi của VN [KC — NĐ 147/2024] → câu hỏi C6; phương án: phát hành ngoài khu vực VN trước |

## 4. Kiếm tiền
- IAP qua RevenueCat: chỉ skin/gói vùng (không bán sức mạnh). Không có A2: quyền lợi lấy từ SDK RevenueCat. Có A2:
  webhook → `entitlements` → dùng chéo web khi đăng nhập cùng tài khoản.
- Quảng cáo thưởng AdMob: chỉ ngoài chế độ xếp hạng; giới hạn tần suất; consent (UMP) trước khi tải quảng cáo.

## 5. Phát hành và cập nhật
| Bước | Cách |
|---|---|
| Build | `pnpm turbo build --filter=mobile` → `npx cap sync` → Fastlane `beta` (TestFlight / Play internal testing) |
| Phiên bản | `mobile-vX.Y.Z`; build number tăng tự động trong CI; cả iOS + Android cùng X.Y.Z |
| Kênh thử | TestFlight + Play internal → closed testing (Play yêu cầu số người thử cho tài khoản cá nhân mới [KC]) |
| Phát hành | Phased release iOS 7 ngày / staged rollout Android 10→50→100% |
| Hotfix | Nhánh `hotfix/mobile-X.Y` từ tag; remote config tắt tính năng lỗi trong lúc chờ duyệt |

## 6. Tương thích phiên bản client ↔ API (quan trọng nhất ở mobile)
- Người chơi có thể giữ bản cũ hàng tháng → API `/v1` chỉ **thêm**, không đổi nghĩa/xoá trường; thay đổi phá vỡ →
  `/v2`, giữ `/v1` ≥ 6 tháng hoặc tới khi < 1% lưu lượng.
- `GET /v1/config` → `{ min_supported_version: {ios, android}, latest_version, flags }`:
  - dưới `min_supported` → màn "Cần cập nhật" có nút mở store; vẫn chơi offline chiến dịch;
  - dưới `latest` → nhắc nhẹ 1 lần/ngày.
- `sim_version`: server nhận bản hiện hành + bản trước trong 7 ngày (mobile: 14 ngày vì duyệt store chậm) [GĐ].
- Save có `schemaVersion`; client mới đọc được save cũ (migrate), server lưu nguyên `jsonb` + `schema_version` —
  client cũ gặp save mới hơn thì **không ghi đè** (409 + nhắc cập nhật).
