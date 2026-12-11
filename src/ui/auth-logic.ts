/**
 * Phần thuần (không DOM) của giao diện tài khoản: kiểm form, dịch mã lỗi ra tiếng Việt, nhãn trạng thái.
 * Tách riêng để test được trong môi trường node.
 */
import type { ApiErrorCode } from '../core/account-api';
import type { LogoutOutcome, SessionState } from '../core/account-session';
import type { SyncStatus } from '../core/progress-sync';
import { AUTH_LIMITS } from '../data/account-config';

export type AuthMode = 'login' | 'register';

/** `email` là ô thứ nhất: email (đăng ký) hoặc email/tên đăng nhập (đăng nhập). */
export interface FormErrors {
  email?: string;
  username?: string;
  password?: string;
}

export type AuthField = 'email' | 'username' | 'password';

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_SHAPE = /^[a-z0-9_.]+$/;

export const AUTH_MESSAGES: Record<ApiErrorCode, string> = {
  invalid_email: 'Email chưa đúng dạng, bạn kiểm tra lại giúp nhé.',
  invalid_username: `Tên đăng nhập gồm ${AUTH_LIMITS.usernameMin} đến ${AUTH_LIMITS.usernameMax} ký tự: chữ không dấu, số, gạch dưới hoặc dấu chấm.`,
  username_taken: 'Tên đăng nhập này đã có người dùng. Bạn chọn tên khác nhé.',
  password_too_short: `Mật khẩu cần ít nhất ${AUTH_LIMITS.passwordMin} ký tự.`,
  password_too_long: `Mật khẩu dài quá ${AUTH_LIMITS.passwordMax} ký tự.`,
  invalid_password: 'Mật khẩu chưa hợp lệ.',
  email_taken: 'Email này đã có người dùng. Bạn thử đăng nhập nhé.',
  invalid_credentials: 'Email, tên đăng nhập hoặc mật khẩu chưa đúng.',
  unauthenticated: 'Phiên đăng nhập đã hết hạn, bạn đăng nhập lại nhé.',
  rate_limited: 'Bạn thử nhiều lần quá rồi. Chờ một lát rồi thử lại nhé.',
  busy: 'Máy chủ đang bận. Thử lại sau ít phút nhé.',
  forbidden_origin: 'Yêu cầu bị từ chối. Hãy tải lại trang rồi thử lại.',
  schema_unsupported: 'Bản game này cũ hơn máy chủ. Hãy tải lại trang.',
  network: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại, bạn vẫn chơi Khách được.',
  unavailable: 'Máy chủ tài khoản chưa chạy. Bạn vẫn chơi Khách được.',
  unknown: 'Có lỗi không rõ. Bạn thử lại sau nhé.',
};

/** Tên đăng nhập hợp lệ về dạng (chữ thường sau khi trim; server chuẩn hoá thêm NFKC). */
export function isValidUsername(raw: string): boolean {
  const u = raw.trim().toLowerCase();
  return u.length >= AUTH_LIMITS.usernameMin && u.length <= AUTH_LIMITS.usernameMax && USERNAME_SHAPE.test(u);
}

/**
 * Kiểm nhanh phía máy trước khi gửi (server vẫn kiểm lại). Trả {} nếu hợp lệ.
 * Đăng nhập: ô đầu là email hoặc tên đăng nhập (có `@` mới kiểm dạng email). Đăng ký: ô đầu là email, `rawUsername` tuỳ chọn.
 */
export function validateAuthForm(mode: AuthMode, rawIdentifier: string, password: string, rawUsername = ''): FormErrors {
  const errors: FormErrors = {};
  const id = rawIdentifier.trim();
  if (!id) errors.email = mode === 'login' ? 'Bạn chưa nhập email hoặc tên đăng nhập.' : 'Bạn chưa nhập email.';
  else if (id.length > AUTH_LIMITS.emailMax) errors.email = AUTH_MESSAGES.invalid_email;
  else if ((mode === 'register' || id.includes('@')) && !EMAIL_SHAPE.test(id)) errors.email = AUTH_MESSAGES.invalid_email;
  if (mode === 'register' && rawUsername.trim() && !isValidUsername(rawUsername)) errors.username = AUTH_MESSAGES.invalid_username;
  const len = [...password].length;
  if (!password) errors.password = 'Bạn chưa nhập mật khẩu.';
  else if (mode === 'register' && len < AUTH_LIMITS.passwordMin) errors.password = AUTH_MESSAGES.password_too_short;
  else if (len > AUTH_LIMITS.passwordMax) errors.password = AUTH_MESSAGES.password_too_long;
  return errors;
}

/** Thông báo lỗi cho người chơi; thêm thời gian chờ khi bị giới hạn tốc độ. */
export function authErrorMessage(code: ApiErrorCode, retryAfterSec?: number): string {
  const base = AUTH_MESSAGES[code] ?? AUTH_MESSAGES.unknown;
  if (code === 'rate_limited' && retryAfterSec && retryAfterSec > 0) {
    const mins = Math.ceil(retryAfterSec / 60);
    return `${base} (khoảng ${mins} phút)`;
  }
  return base;
}

/** Ô nhập nào nên nhận focus khi lỗi. */
export function fieldForError(code: ApiErrorCode): AuthField {
  if (code === 'invalid_username' || code === 'username_taken') return 'username';
  return code === 'invalid_email' || code === 'email_taken' || code === 'invalid_credentials' ? 'email' : 'password';
}

/** n***@gmail.com — đủ để nhận ra mình, không lộ cả email trên màn hình. */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '***';
  const local = email.slice(0, at);
  return `${[...local][0]}***${email.slice(at)}`;
}

export const SYNC_LABEL: Record<SyncStatus, string> = {
  idle: '',
  syncing: 'Đang đồng bộ…',
  synced: 'Đã đồng bộ',
  offline: 'Chưa đồng bộ được, sẽ thử lại',
};

export interface AccountChipView {
  text: string;
  /** trạng thái đồng bộ để tô chấm màu (chỉ khi đã đăng nhập) */
  sync: SyncStatus | 'guest';
}

/** Tên hiển thị của tài khoản: tên đăng nhập nếu có, không thì email đã che. */
export function userLabel(state: Extract<SessionState, { kind: 'user' }>): string {
  return state.username ?? maskEmail(state.email);
}

export function accountChip(state: SessionState, sync: SyncStatus): AccountChipView {
  if (state.kind === 'guest') return { text: 'Đang chơi Khách · đăng nhập để lưu các màn đã mở', sync: 'guest' };
  const label = SYNC_LABEL[sync];
  return { text: `Đã đăng nhập: ${userLabel(state)}${label ? ` · ${label}` : ''}`, sync };
}

/** Toast sau khi bấm Đăng xuất; hai kết quả không thoát được nói rõ vì sao và cách xử lý. */
export function logoutNotice(outcome: LogoutOutcome, keepLocal: boolean): string {
  switch (outcome) {
    case 'done':
      return keepLocal ? 'Đã đăng xuất. Tiến trình vẫn giữ trên máy này.' : 'Đã đăng xuất và xoá bản trên máy này.';
    case 'blocked-unsynced':
      return 'Còn thay đổi chưa lưu lên máy chủ nên chưa xoá bản trên máy được. Thử lại khi có mạng, hoặc chọn "Giữ trên máy này".';
    case 'server-unreachable':
      return 'Chưa đăng xuất được vì không liên lạc được máy chủ. Bạn vẫn đang đăng nhập, thử lại sau nhé.';
  }
}

export type AccountMenuAction = 'set-username' | 'logout';

export const ACCOUNT_ACTION_LABEL: Record<AccountMenuAction, string> = {
  'set-username': 'Đặt tên đăng nhập',
  logout: 'Đăng xuất',
};

/** Nút tài khoản ở góc menu: Khách = một nút "Đăng nhập"; đã đăng nhập = tên tài khoản kèm menu nhỏ. */
export interface AccountControlView {
  kind: 'guest' | 'user';
  /** chữ trên nút */
  label: string;
  /** nhãn đọc màn hình đầy đủ (chữ trên nút có thể bị cắt bớt khi dài) */
  ariaLabel: string;
  /** mục trong menu nhỏ (rỗng với Khách: bấm là mở thẳng hộp thoại đăng nhập) */
  actions: AccountMenuAction[];
}

export function accountControlView(state: SessionState): AccountControlView {
  if (state.kind === 'guest') return { kind: 'guest', label: 'Đăng nhập', ariaLabel: 'Đăng nhập hoặc đăng ký', actions: [] };
  const name = userLabel(state);
  // Tài khoản cũ chưa có tên đăng nhập được mời đặt một cái (đăng nhập bằng tên thay vì email).
  const actions: AccountMenuAction[] = state.username === null ? ['set-username', 'logout'] : ['logout'];
  return { kind: 'user', label: name, ariaLabel: `Tài khoản ${name}, mở menu`, actions };
}
