import { Hono } from 'hono';
import { AuthError, AuthService } from '../auth/auth-service';
import { normalizeLoginIdentifier } from '../auth/credentials';
import { HttpError, readJsonBody } from '../http/body';
import { clientIp } from '../http/client-ip';
import type { RateLimiter } from '../http/rate-limit';
import { AppEnv, CookieSettings, clearSessionCookie, requireUser, sessionToken, writeSessionCookie } from '../http/session';

const AUTH_BODY_MAX_BYTES = 2048;

export interface AuthRouteDeps {
  auth: AuthService;
  cookie: CookieSettings;
  trustProxy: boolean;
  limits: { register: RateLimiter; loginByIp: RateLimiter; loginByEmail: RateLimiter };
}

const AUTH_STATUS: Record<AuthError['code'], 422 | 409 | 401> = {
  invalid_email: 422,
  password_too_short: 422,
  password_too_long: 422,
  invalid_password: 422,
  email_taken: 409,
  invalid_credentials: 401,
};

function throttle(limiter: RateLimiter, key: string): void {
  const d = limiter.hit(key);
  if (!d.allowed) throw new HttpError(429, 'rate_limited', { retryAfterSec: d.retryAfterSec });
}

async function asHttpError<T>(job: Promise<T>): Promise<T> {
  try {
    return await job;
  } catch (err) {
    if (err instanceof AuthError) throw new HttpError(AUTH_STATUS[err.code], err.code);
    throw err;
  }
}

/**
 * Khoá giới hạn đăng nhập = đúng định danh mà đăng nhập thật sẽ tra (cùng một hàm chuẩn hoá), nên biến thể
 * hoa/thường/full-width của một tài khoản dùng chung một bộ đếm. Định danh không hợp lệ không thể khớp tài khoản nào:
 * đếm theo IP (không dùng một khoá rỗng chung cho cả thế giới).
 */
function loginThrottleKey(raw: unknown, ip: string): string {
  const id = normalizeLoginIdentifier(raw);
  return id ? `id:${id.value}` : `invalid:${ip}`;
}

function credentials(raw: unknown): { email: unknown; password: unknown } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new HttpError(422, 'invalid_body');
  const o = raw as Record<string, unknown>;
  return { email: o.email, password: o.password };
}

export function authRoutes(deps: AuthRouteDeps): Hono<AppEnv> {
  const r = new Hono<AppEnv>();

  r.post('/register', async (c) => {
    throttle(deps.limits.register, clientIp(c, deps.trustProxy));
    const { email, password } = credentials(await readJsonBody(c, AUTH_BODY_MAX_BYTES));
    const session = await asHttpError(deps.auth.register(email, password));
    writeSessionCookie(c, session, deps.cookie);
    return c.json({ user: { email: session.user.email } }, 201);
  });

  r.post('/login', async (c) => {
    const ip = clientIp(c, deps.trustProxy);
    throttle(deps.limits.loginByIp, ip);
    const { email, password } = credentials(await readJsonBody(c, AUTH_BODY_MAX_BYTES));
    throttle(deps.limits.loginByEmail, loginThrottleKey(email, ip));
    const session = await asHttpError(deps.auth.login(email, password));
    writeSessionCookie(c, session, deps.cookie);
    return c.json({ user: { email: session.user.email } });
  });

  r.post('/logout', async (c) => {
    const token = sessionToken(c);
    if (token) await deps.auth.logout(token);
    clearSessionCookie(c, deps.cookie);
    return c.body(null, 204);
  });

  r.get('/me', requireUser(deps.auth), (c) => c.json({ user: { email: c.get('user').email } }));

  return r;
}
