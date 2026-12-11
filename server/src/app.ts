import { Context, Hono } from 'hono';
import type { AuthService } from './auth/auth-service';
import { HasherBusyError } from './auth/password-hasher';
import { HttpError } from './http/body';
import { sameOriginGuard } from './http/csrf';
import type { RateLimiter } from './http/rate-limit';
import type { AppEnv, CookieSettings } from './http/session';
import type { ProgressService } from './progress/progress-service';
import { authRoutes } from './routes/auth-routes';
import { progressRoutes } from './routes/progress-routes';

/** Kiểm tra phụ thuộc cho /healthz (ở đây: DB trả lời được). */
export interface HealthCheck {
  check(): Promise<void>;
}

export interface AppDeps {
  health: HealthCheck;
  auth: AuthService;
  progress: ProgressService;
  cookie: CookieSettings;
  trustProxy: boolean;
  extraOrigins: string[];
  limits: {
    register: RateLimiter;
    loginByIp: RateLimiter;
    loginByEmail: RateLimiter;
    progressWrite: RateLimiter;
  };
  /** ghi log (mặc định console); không bao giờ nhận body/email/token */
  log?: (line: string) => void;
}

const RETRY_AFTER_BUSY_SEC = 5;

/** Mã Postgres: 57P01 admin_shutdown, 55P03 lock_not_available (lock_timeout), 57014 query_canceled (statement_timeout). */
const PG_TRANSIENT_CODES: ReadonlySet<string> = new Set(['57P01', '55P03', '57014']);

/** Lỗi mất kết nối/hết kết nối/quá hạn khoá-truy vấn DB → 503 để client thử lại, không phải 500. */
function isDbUnavailable(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  return e.code === 'ECONNREFUSED' || e.code === 'ETIMEDOUT' || PG_TRANSIENT_CODES.has(e.code ?? '')
    || /timeout exceeded when trying to connect|Connection terminated|too many clients/i.test(e.message ?? '');
}

function errorResponse(c: Context, err: unknown, log: (l: string) => void): Response {
  if (err instanceof HttpError) {
    if (err.status === 429) c.header('Retry-After', String(err.extra.retryAfterSec ?? 60));
    return c.json({ error: err.code, ...err.extra }, err.status);
  }
  if (err instanceof HasherBusyError || isDbUnavailable(err)) {
    c.header('Retry-After', String(RETRY_AFTER_BUSY_SEC));
    return c.json({ error: 'busy' }, 503);
  }
  log(`lỗi nội bộ: ${(err as Error).name}: ${(err as Error).message}`);
  return c.json({ error: 'internal' }, 500);
}

/** Hono dạng createApp(deps): DB/hàm băm/giới hạn truyền vào để test không cần Postgres (production Workers dùng lại được). */
export function createApp(deps: AppDeps): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  const log = deps.log ?? ((line: string) => console.log(line));

  app.use('*', async (c, next) => {
    const t0 = Date.now();
    await next();
    c.header('X-Content-Type-Options', 'nosniff');
    if (c.req.path.startsWith('/api/')) c.header('Cache-Control', 'no-store');
    log(`${c.req.method} ${c.req.path} ${c.res.status} ${Date.now() - t0}ms`); // chỉ đường dẫn: không query, không body, không cookie
  });
  app.onError((err, c) => errorResponse(c, err, log));
  app.notFound((c) => c.json({ error: 'not_found' }, 404));

  const health = async (c: Context): Promise<Response> => {
    try {
      await deps.health.check();
      return c.json({ status: 'ok' });
    } catch {
      return c.json({ status: 'db_unavailable' }, 503);
    }
  };
  app.get('/healthz', health);
  app.get('/api/v1/health', health);

  app.use('/api/*', sameOriginGuard(deps.extraOrigins));
  app.route('/api/v1/auth', authRoutes({ auth: deps.auth, cookie: deps.cookie, trustProxy: deps.trustProxy, limits: deps.limits }));
  app.route('/api/v1/progress', progressRoutes({ auth: deps.auth, progress: deps.progress, writeLimit: deps.limits.progressWrite }));
  return app;
}
