-- Up Migration
-- Tên đăng nhập (tuỳ chọn): đăng nhập bằng email HOẶC tên đăng nhập. Chỉ tiến, không sửa 001_init.
-- Tài khoản đã có giữ username = NULL và vẫn đăng nhập bằng email; đặt tên sau qua POST /auth/username.
-- Giá trị lưu là dạng ĐÃ chuẩn hoá (trim → NFKC → chữ thường, do server/src/auth/credentials.ts); CHECK chỉ là lớp chặn cuối.
-- Ký tự cho phép không gồm "@" nên không bao giờ trùng dạng với email.

ALTER TABLE auth."user"
  ADD COLUMN username text,
  ADD CONSTRAINT user_username_key    UNIQUE (username),   -- NULL không đụng nhau: nhiều tài khoản chưa đặt tên được
  ADD CONSTRAINT user_username_format CHECK (username IS NULL OR username ~ '^[a-z0-9_.]{3,20}$');
