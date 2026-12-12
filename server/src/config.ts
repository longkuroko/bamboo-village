/** Đọc cấu hình từ biến môi trường, kiểm tra sớm để dịch vụ lỗi to và rõ thay vì chạy sai. */

export interface DbConnection {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export interface ApiConfig {
  port: number;
  db: DbConnection;
  /** khoá HMAC băm token phiên */
  authSecret: string;
  /** cookie có cờ Secure (chỉ bật khi chạy sau HTTPS) */
  cookieSecure: boolean;
  sessionTtlDays: number;
  maxSessionsPerUser: number;
  /** tin header X-Real-IP do nginx đặt (chỉ bật khi api không lộ ra ngoài mà không qua proxy) */
  trustProxy: boolean;
  /** các Origin được phép ngoài cùng origin (thường để trống) */
  extraOrigins: string[];
  passwordHashConcurrency: number;
}

export interface MigrateConfig {
  database: string;
  host: string;
  port: number;
  admin: { user: string; password: string };
  migrator: { user: string; password: string };
  api: { user: string; password: string };
}

export class ConfigError extends Error {}

const TEMPLATE_VALUE = 'DOI-TRUOC-KHI-DUNG';
export const MIN_SECRET_LENGTH = 32;

type Env = Record<string, string | undefined>;

function required(env: Env, key: string): string {
  const v = env[key]?.trim();
  if (!v) throw new ConfigError(`Thiếu biến môi trường ${key}`);
  if (v === TEMPLATE_VALUE) throw new ConfigError(`${key} còn là giá trị mẫu — hãy đặt giá trị thật trong .env`);
  return v;
}

function intOf(env: Env, key: string, fallback: number, min: number, max: number): number {
  const raw = env[key]?.trim();
  if (!raw) return fallback;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) throw new ConfigError(`${key} phải là số nguyên trong ${min}..${max}`);
  return n;
}

function boolOf(env: Env, key: string, fallback: boolean): boolean {
  const raw = env[key]?.trim().toLowerCase();
  if (!raw) return fallback;
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  throw new ConfigError(`${key} phải là true hoặc false`);
}

export function loadApiConfig(env: Env): ApiConfig {
  if (boolOf(env, 'REQUIRE_EMAIL_VERIFICATION', false)) {
    throw new ConfigError('REQUIRE_EMAIL_VERIFICATION=true chưa được hỗ trợ ở bản local (chưa làm xác minh email) — để false');
  }
  const authSecret = required(env, 'AUTH_SECRET');
  if (authSecret.length < MIN_SECRET_LENGTH) throw new ConfigError(`AUTH_SECRET cần ít nhất ${MIN_SECRET_LENGTH} ký tự`);
  return {
    port: intOf(env, 'API_PORT', 8787, 1, 65535),
    db: {
      host: env.DB_HOST?.trim() || 'db',
      port: intOf(env, 'DB_PORT', 5432, 1, 65535),
      database: required(env, 'DB_NAME'),
      user: required(env, 'DB_USER'),
      password: required(env, 'DB_PASSWORD'),
    },
    authSecret,
    cookieSecure: boolOf(env, 'COOKIE_SECURE', false),
    sessionTtlDays: intOf(env, 'SESSION_TTL_DAYS', 30, 1, 365),
    maxSessionsPerUser: intOf(env, 'MAX_SESSIONS_PER_USER', 10, 1, 100),
    // Mặc định TẮT: chỉ tin X-Real-IP khi có proxy tin cậy phía trước đặt nó (docker-compose bật tường minh cho nginx).
    trustProxy: boolOf(env, 'TRUST_PROXY', false),
    extraOrigins: (env.EXTRA_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean),
    passwordHashConcurrency: intOf(env, 'PASSWORD_HASH_CONCURRENCY', 2, 1, 8),
  };
}

export function loadMigrateConfig(env: Env): MigrateConfig {
  return {
    host: env.DB_HOST?.trim() || 'db',
    port: intOf(env, 'DB_PORT', 5432, 1, 65535),
    database: required(env, 'DB_NAME'),
    admin: { user: required(env, 'DB_ADMIN_USER'), password: required(env, 'DB_ADMIN_PASSWORD') },
    migrator: { user: env.DB_MIGRATOR_USER?.trim() || 'ttlt_migrator', password: required(env, 'MIGRATOR_DB_PASSWORD') },
    api: { user: env.DB_API_USER?.trim() || 'ttlt_api', password: required(env, 'API_DB_PASSWORD') },
  };
}
