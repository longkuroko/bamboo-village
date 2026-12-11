import type { Context, MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { AuthService, IssuedSession } from '../auth/auth-service';
import { HttpError } from './body';

export const SESSION_COOKIE = 'ttlt_session';

export interface SessionUser {
  userId: string;
  email: string;
  username: string | null;
}

export type AppEnv = { Variables: { user: SessionUser } };

export interface CookieSettings {
  secure: boolean;
}

/** Cookie phiên: HttpOnly (JS không đọc được), SameSite=Lax, cùng origin; Secure chỉ khi chạy sau HTTPS. */
export function writeSessionCookie(c: Context, session: IssuedSession, cookie: CookieSettings): void {
  setCookie(c, SESSION_COOKIE, session.token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: cookie.secure,
    path: '/',
    expires: session.expiresAt,
  });
}

export function clearSessionCookie(c: Context, cookie: CookieSettings): void {
  deleteCookie(c, SESSION_COOKIE, { path: '/', secure: cookie.secure });
}

export const sessionToken = (c: Context): string | undefined => getCookie(c, SESSION_COOKIE);

/** Chặn request chưa đăng nhập (401) và gắn người dùng vào context. */
export function requireUser(auth: AuthService): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const token = sessionToken(c);
    const session = token ? await auth.authenticate(token) : null;
    if (!session) throw new HttpError(401, 'unauthenticated');
    c.set('user', session);
    return next();
  };
}
