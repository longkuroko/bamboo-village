# Phát hành — checklist (bản nháp T1)

Mọi bước đánh dấu **Chủ nhân** do chủ nhân tự làm trên máy mình. Agent không đăng nhập, không chạy lệnh deploy,
không xem token. Token/mật khẩu không bao giờ ghi vào repo hay `.env.local`.

## 0. Lần đầu (Chủ nhân)
1. Tạo tài khoản Cloudflare (gói miễn phí).
2. `npm install`, rồi sao chép `.env.example` → `.env.local`, điền:
   - `CF_PAGES_PROJECT` = tên project Pages muốn dùng (vd `thu-thanh-lang-tre`; link sẽ là `<tên>.pages.dev`).
   - `SITE_URL` = `https://<tên>.pages.dev/` (để trống cũng build được, chỉ thiếu canonical/og:url).
3. `npx wrangler login` — mở trình duyệt đăng nhập Cloudflare (phiên lưu trong máy, không vào repo).
4. Lần deploy đầu wrangler hỏi tạo project: đồng ý; khi hỏi **production branch** nhập `production`
   (khác `main`, để push lên `main` hay bản preview không bao giờ tự lên production).

## 1. Deploy bản preview (Chủ nhân)
```bash
npm run check            # phải xanh
npm run deploy:preview   # build + wrangler pages deploy dist --branch preview
```
Gửi link `https://preview.<tên>.pages.dev` (wrangler in ra) cho Kuroko ghi vào `status.md`.

## 2. Deploy production (Chủ nhân, chỉ khi đã duyệt)
```bash
npm run deploy:prod      # build + deploy nhánh $CF_PAGES_PROD_BRANCH (mặc định production)
```
Rồi đặt tag đúng commit vừa deploy: `git tag web-v1.0.0 && git push origin web-v1.0.0`
(RC: `web-v1.0.0-rc.N`; vá: `web-v1.0.x`). Không xoá/di chuyển tag đã push.

## 3. itch.io (Chủ nhân)
1. Tạo tài khoản itch.io, tạo trang dự án: Kind = **HTML**, chế độ **Draft/Restricted**.
2. Cài butler (https://itch.io/docs/butler/), chạy `butler login`.
3. Điền `ITCH_USER`, `ITCH_GAME` trong `.env.local`, chạy `npm run itch:push`
   (`butler push dist <user>/<game>:html5 --userversion <version trong package.json>`).
4. Trên trang itch: tick "This file will be played in the browser"; kích thước nhúng **1280 × 720**
   (tối thiểu 960 × 540); bật "Mobile friendly" (hướng ngang) và "Fullscreen button"; mục ủng hộ để 0 USD/tắt.

## 4. Quay lui
`git checkout <tag trước>` → `npm install` → `npm run deploy:prod` (và `npm run itch:push`) → `git checkout main`.
Có thể dùng lịch sử deploy của Pages ("Rollback") hoặc itch **[KC]**.

## 5. Gắn tên miền sau (Chủ nhân)
Pages → Custom domains → thêm tên miền; đổi `SITE_URL` trong `.env.local`; `npm run deploy:prod`. Không cần sửa code.

## Ghi chú cache
`public/_headers`: `/assets/*` (tên có hash) cache 1 năm `immutable`; `index.html`, `/privacy/` `no-cache`.
