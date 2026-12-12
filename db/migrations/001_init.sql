-- Up Migration
-- Chạy bằng vai trò ttlt_migrator (không superuser). Chỉ tiến, không có "Down" (xem db/README hoặc server/src/db/migrate.ts).
-- Schema auth + app đã được bootstrap-roles tạo và giao cho ttlt_migrator; quyền DML cho ttlt_api cấp qua
-- ALTER DEFAULT PRIVILEGES ở bước bootstrap nên bảng mới tạo ở đây tự có quyền đúng.

CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS app;

-- ===================== schema auth: danh tính + phiên =====================
CREATE TABLE auth."user" (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  email          text        NOT NULL,
  email_verified boolean     NOT NULL DEFAULT false,   -- chưa dùng ở bản local (REQUIRE_EMAIL_VERIFICATION tắt)
  password_hash  text        NOT NULL,                 -- chuỗi scrypt tự mô tả tham số + muối; KHÔNG BAO GIỜ mật khẩu thô
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_email_key   UNIQUE (email),
  CONSTRAINT user_email_lower CHECK (email = lower(email)),
  CONSTRAINT user_email_len   CHECK (char_length(email) BETWEEN 3 AND 254)
);

CREATE TABLE auth.session (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash bytea       NOT NULL,                     -- HMAC-SHA256(AUTH_SECRET, token); token thô chỉ nằm trong cookie
  user_id    uuid        NOT NULL REFERENCES auth."user"(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  CONSTRAINT session_token_hash_key UNIQUE (token_hash),
  CONSTRAINT session_token_hash_len CHECK (octet_length(token_hash) = 32)
);
CREATE INDEX session_user_id_idx    ON auth.session (user_id, created_at);
CREATE INDEX session_expires_at_idx ON auth.session (expires_at);   -- phục vụ job dọn

-- ===================== schema app: tiến trình =====================
CREATE TABLE app.player_progress (                  -- MỘT dòng/người: tiến trình + tuỳ chọn (database.md §4)
  user_id             uuid        PRIMARY KEY REFERENCES auth."user"(id) ON DELETE CASCADE,
  schema_version      smallint    NOT NULL DEFAULT 2 CHECK (schema_version >= 2),
  epoch               integer     NOT NULL DEFAULT 0 CHECK (epoch >= 0),   -- tăng khi "Xoá tiến trình"
  rev                 integer     NOT NULL DEFAULT 0 CHECK (rev >= 0),     -- tăng mỗi lần ghi
  progress            jsonb       NOT NULL,         -- phần đơn điệu: unlocked, stars, attempts, các cờ đã xem
  settings            jsonb       NOT NULL DEFAULT '{}'::jsonb,            -- difficulty, muted, reducedEffects
  settings_updated_at timestamptz NOT NULL DEFAULT now(),
  prev_progress       jsonb,                        -- 1 bản trước khi xoá, để hoàn tác thủ công
  prev_at             timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT progress_is_object   CHECK (jsonb_typeof(progress) = 'object'),
  CONSTRAINT settings_is_object   CHECK (jsonb_typeof(settings) = 'object'),
  CONSTRAINT progress_max_size    CHECK (octet_length(progress::text) <= 8192),
  CONSTRAINT settings_max_size    CHECK (octet_length(settings::text) <= 1024),
  CONSTRAINT prev_progress_size   CHECK (prev_progress IS NULL OR octet_length(prev_progress::text) <= 8192)
) WITH (fillfactor = 80);                           -- UPDATE không đổi cột có chỉ mục → HOT update, ít phình
