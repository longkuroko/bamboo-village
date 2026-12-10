# vX.Y "Bản <Tên mã>"

<!-- Cách dùng: chép file này thành releases/vX.Y-<ten-ma-khong-dau>.md, điền các mục, xoá các khối chú
     thích như khối này. Mục nào chưa rõ ghi "TODO: cần làm rõ". Quy ước chung: releases/README.md -->

| Trường | Giá trị |
|---|---|
| Version business | vX.Y (PATCH ghi ở mục "Bản vá") |
| Tên mã | Bản <…> |
| Trạng thái tổng | Planned / In progress / Released / Cancelled |
| Bước vòng đời | Planned / Scoped / In development / RC / Released / Hotfix / Cancelled |
| Mức chắc chắn | Đã duyệt / Đề xuất / Ý tưởng |
| Thời gian dự kiến | <ngày cụ thể nếu Đã duyệt; tuần/tháng nếu Đề xuất; tháng/quý nếu Ý tưởng> |
| Người đề xuất / người duyệt | orion / chủ nhân |
| Cập nhật lần cuối | YYYY-MM-DD |

## 1. Mục tiêu & chỉ số thành công
**Mục tiêu business (1 câu):** <…>
**Người chơi nhắm tới:** <nhóm nào trong `business/prd.md` §3>

| Chỉ số | Mục tiêu | Nguồn đo | Đo được ở bản này? |
|---|---|---|---|
| <vd tỉ lệ thử chế độ mới> | <số> **[GĐ]** | <sự kiện analytics / dashboard cổng / store> | Có / Không (vì sao) |

## 2. Phạm vi
Ưu tiên bằng RICE (`business/prd.md` §5), MoSCoW là quyết định cuối.

| Mức | Hạng mục | Mã PRD | Ghi chú |
|---|---|---|---|
| **Must** | <…> | <vd 4.3> | |
| **Should** | <…> | | Cắt đầu tiên nếu trễ |
| **Could** | <…> | | Chỉ làm nếu dư thời gian |
| **Won't (bản này)** | <…> | | Dời sang <version> |

## 3. Phụ thuộc kiến trúc
| Giai đoạn (`architecture/README.md`) | Bắt buộc / Khuyến nghị | Phải xong trước | Trạng thái | Ai xác nhận |
|---|---|---|---|---|
| <A0/A1a/A1b/A2/A3> | Bắt buộc | RC của bản này | Chưa / Đang làm / Xong | andromeda + draco |

Quyết định chủ nhân phải chốt trước (mã ở `releases/README.md` §6): <KT-C…, Q…, R…>

## 4. Nền tảng, kênh phát hành & manifest thành phần
| Nền tảng / kênh | Có ở bản này? | Ghi chú (tài khoản, duyệt, yêu cầu riêng) |
|---|---|---|
| Domain riêng (Cloudflare Pages) | | |
| itch.io | | |
| CrazyGames / cổng khác | | |
| App Store / Google Play | | |

**Manifest thành phần**
| Thành phần | Tag / số |
|---|---|
| Web | `web-vX.Y.0` |
| API | `api-v…` hoặc — |
| Mobile | `mobile-v…` hoặc — |
| `SIM_VERSION` | n hoặc — |
| Save `schemaVersion` | n (migrate từ n-1) |
| Giai đoạn tải (`architecture/scalability.md`) | S0/S1/… |

## 5. Mốc thời gian
| Mốc | Ngày / tuần | Hoàn thành khi |
|---|---|---|
| Scoped (duyệt phạm vi + requirement) | | `requirements.md` đã duyệt |
| Giai đoạn kiến trúc xong | | andromeda/draco xác nhận |
| Đóng tính năng | | Mọi Must chơi được trên preview |
| RC | | `qa-report.md` đạt tiêu chí mục 7 |
| Phát hành | | Chủ nhân bấm phát hành |
Giả định lịch: <giờ rảnh chủ nhân, lễ/Tết, thời gian duyệt bên ngoài> **[GĐ]**

## 6. Rủi ro & điểm cắt
| # | Rủi ro / khi nào kích hoạt | Cắt gì | Hệ quả |
|---|---|---|---|
| 1 | | | |
**Không bao giờ cắt:** <…>

## 7. Tiêu chí phát hành
Dựa trên `engineering/testing.md` (§0 cho v1.0; §9 cho v1.1+; §5 ma trận thiết bị; §6 hiệu năng; §8 mức lỗi).
- [ ] 0 lỗi P0/P1 mở.
- [ ] <tiêu chí riêng của bản này>
- [ ] Ghi chú phát hành (mục 10) đã duyệt; changelog `releases/README.md` §7.1 đã ghi.
- [ ] Chủ nhân đã chơi bản RC và đồng ý.

## 8. Quyết định liên quan
| Mã | Câu hỏi | Trạng thái |
|---|---|---|
| | | Chờ / Đã chốt (ngày) |

## 9. Theo dõi IT
Thư mục: `data/it/thu-thanh-lang-tre/vX.Y/` (tạo khi Scoped)
- Requirement: `data/it/thu-thanh-lang-tre/vX.Y/requirements.md` — <số AC, trạng thái>
- Tiến độ: `data/it/thu-thanh-lang-tre/vX.Y/status.md`
- QA: `data/it/thu-thanh-lang-tre/vX.Y/qa-report.md`

## 10. Ghi chú phát hành (cho người chơi)
<!-- Viết bằng giọng game, ngắn, không thuật ngữ kỹ thuật. Từ v1.2 có thêm bản tiếng Anh. Dùng cho itch devlog,
     trang cổng, mô tả store, màn "Có gì mới". -->
**Bản <Tên mã> (vX.Y)**
- <điểm mới 1>
- <điểm mới 2>
- Sửa lỗi và cân bằng: <…>

## Bản vá (PATCH)
| Version | Ngày | Nội dung | Mức lỗi | Tag |
|---|---|---|---|---|
| vX.Y.1 | | | P0/P1/cân bằng | `web-vX.Y.1` |

**Bản vá kỹ thuật** (không đổi version business): <vd `api-v1.0.3` — sửa index chậm, YYYY-MM-DD>

## Nhật ký thay đổi
- YYYY-MM-DD — <ai> — <thay đổi> — <lý do>
