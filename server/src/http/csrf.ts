import type { MiddlewareHandler } from 'hono';
import { HttpError } from './body';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Chống CSRF cho API cùng origin (accounts.md §3.3): cookie SameSite=Lax là lớp 1; thêm lớp 2 —
 * request đổi trạng thái mà trình duyệt gắn Origin thì Origin phải khớp Host (hoặc nằm trong danh sách cho phép),
 * và Sec-Fetch-Site (nếu có) không được là cross-site. Client không phải trình duyệt (curl) không có Origin → cho qua;
 * họ không mang cookie của người khác nên không phải vector CSRF.
 */
export function sameOriginGuard(extraOrigins: string[]): MiddlewareHandler {
  const allowed = new Set(extraOrigins);
  return async (c, next) => {
    if (SAFE_METHODS.has(c.req.method)) return next();
    const origin = c.req.header('origin');
    const host = c.req.header('host');
    const site = c.req.header('sec-fetch-site');
    if (site === 'cross-site') throw new HttpError(403, 'forbidden_origin');
    if (origin) {
      let originHost: string;
      try {
        originHost = new URL(origin).host;
      } catch {
        throw new HttpError(403, 'forbidden_origin');
      }
      if (originHost !== host && !allowed.has(origin)) throw new HttpError(403, 'forbidden_origin');
    }
    return next();
  };
}
