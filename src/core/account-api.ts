/**
 * Máy khách HTTP của API tài khoản/tiến trình (cùng origin, cookie phiên HttpOnly do trình duyệt tự gửi).
 * Đứng sau interface AccountApi để test dùng bản giả và để đổi nơi chạy API mà không sửa phần còn lại.
 */
import { API_BASE } from '../data/account-config';
import type { SaveData } from './save';

export type ApiErrorCode =
  | 'invalid_email' | 'invalid_username' | 'username_taken' | 'password_too_short' | 'password_too_long' | 'invalid_password'
  | 'email_taken' | 'invalid_credentials' | 'unauthenticated' | 'rate_limited' | 'busy'
  | 'forbidden_origin' | 'schema_unsupported' | 'network' | 'unavailable' | 'unknown';

export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode, readonly status = 0, readonly retryAfterSec?: number) {
    super(code);
  }
}

export interface AccountUser {
  email: string;
  /** null = chưa đặt tên đăng nhập (đăng nhập bằng email như cũ) */
  username: string | null;
}

export interface ProgressSnapshot {
  epoch: number;
  rev: number;
  /** null = tài khoản này chưa lưu tiến trình nào */
  data: SaveData | null;
}

export interface PutProgressRequest {
  epoch: number;
  settingsDirty: boolean;
  data: SaveData;
}

/** `stale_epoch`: nơi khác đã xoá tiến trình; `snapshot` là bản server hiện tại. */
export type ProgressResult = { kind: 'ok' | 'stale_epoch'; snapshot: ProgressSnapshot };

export interface AccountApi {
  /** Người dùng của phiên hiện tại, hoặc null nếu chưa đăng nhập/hết hạn. */
  me(): Promise<AccountUser | null>;
  /** `username` tuỳ chọn (3–20 ký tự chữ/số/gạch dưới/chấm). */
  register(email: string, password: string, username?: string): Promise<AccountUser>;
  /** `identifier`: email hoặc tên đăng nhập (server phân biệt theo dấu `@`). */
  login(identifier: string, password: string): Promise<AccountUser>;
  /** Đặt/đổi tên đăng nhập của người đang đăng nhập. */
  setUsername(username: string): Promise<AccountUser>;
  logout(): Promise<void>;
  getProgress(): Promise<ProgressSnapshot>;
  putProgress(req: PutProgressRequest): Promise<ProgressResult>;
  resetProgress(epoch: number): Promise<ProgressResult>;
}

type FetchFn = typeof fetch;

const KNOWN_CODES: ReadonlySet<string> = new Set<ApiErrorCode>([
  'invalid_email', 'invalid_username', 'username_taken', 'password_too_short', 'password_too_long', 'invalid_password', 'email_taken',
  'invalid_credentials', 'unauthenticated', 'rate_limited', 'busy', 'forbidden_origin', 'schema_unsupported',
]);

export class HttpAccountApi implements AccountApi {
  constructor(private readonly fetchFn: FetchFn = (...a) => fetch(...a), private readonly base = API_BASE) {}

  async me(): Promise<AccountUser | null> {
    try {
      return (await this.call<{ user: AccountUser }>('GET', '/auth/me')).user;
    } catch (err) {
      if (err instanceof ApiError && err.code === 'unauthenticated') return null;
      throw err;
    }
  }

  async register(email: string, password: string, username?: string): Promise<AccountUser> {
    return (await this.call<{ user: AccountUser }>('POST', '/auth/register', { email, password, ...(username ? { username } : {}) })).user;
  }

  async login(identifier: string, password: string): Promise<AccountUser> {
    return (await this.call<{ user: AccountUser }>('POST', '/auth/login', { identifier, password })).user;
  }

  async setUsername(username: string): Promise<AccountUser> {
    return (await this.call<{ user: AccountUser }>('POST', '/auth/username', { username })).user;
  }

  async logout(): Promise<void> {
    await this.call('POST', '/auth/logout', {});
  }

  async getProgress(): Promise<ProgressSnapshot> {
    return this.call<ProgressSnapshot>('GET', '/progress');
  }

  putProgress(req: PutProgressRequest): Promise<ProgressResult> {
    return this.progressCall('PUT', '/progress', { schemaVersion: 2, ...req });
  }

  resetProgress(epoch: number): Promise<ProgressResult> {
    return this.progressCall('POST', '/progress/reset', { epoch });
  }

  /** 409 stale_epoch không phải lỗi: là kết quả hợp lệ kèm bản server. */
  private async progressCall(method: string, path: string, body: unknown): Promise<ProgressResult> {
    try {
      return { kind: 'ok', snapshot: await this.call<ProgressSnapshot>(method, path, body) };
    } catch (err) {
      if (err instanceof StaleEpoch) return { kind: 'stale_epoch', snapshot: err.snapshot };
      throw err;
    }
  }

  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
      res = await this.fetchFn(`${this.base}${path}`, {
        method,
        credentials: 'same-origin',
        // keepalive: lần đẩy cuối khi đóng tab vẫn được gửi (body nhỏ, dưới 64 KB)
        keepalive: method !== 'GET',
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError('network');
    }
    const text = await res.text().catch(() => '');
    let json: Record<string, unknown> | null = null;
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : null;
    } catch {
      json = null;
    }
    if (res.ok) return (json ?? {}) as T;

    const code = typeof json?.error === 'string' ? json.error : '';
    if (res.status === 409 && code === 'stale_epoch') throw new StaleEpoch(json as unknown as ProgressSnapshot);
    const retry = Number(res.headers.get('retry-after'));
    const known: ApiErrorCode | null = KNOWN_CODES.has(code) ? (code as ApiErrorCode) : null;
    // Không có JSON của api (vd 404/502 từ nginx, hoặc bản build không kèm api) → "máy chủ không sẵn sàng".
    const fallback: ApiErrorCode = json === null || !code ? (res.status >= 500 || res.status === 404 ? 'unavailable' : 'unknown') : 'unknown';
    throw new ApiError(known ?? fallback, res.status, Number.isFinite(retry) && retry > 0 ? retry : undefined);
  }
}

class StaleEpoch extends Error {
  constructor(readonly snapshot: ProgressSnapshot) {
    super('stale_epoch');
  }
}
