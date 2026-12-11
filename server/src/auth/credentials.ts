/** Chuẩn hoá và kiểm tra email / mật khẩu (accounts.md §3.1). */

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const EMAIL_MAX = 254;

// Đủ chặt cho lỗi gõ nhầm, không cố "hiểu" RFC 5322; xác nhận thật sự là việc của xác minh email (chưa làm).
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** trim → NFKC → chữ thường. Trả null nếu không hợp lệ. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const e = raw.trim().normalize('NFKC').toLowerCase();
  if (e.length < 3 || e.length > EMAIL_MAX || !EMAIL_SHAPE.test(e)) return null;
  return e;
}

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
/** Chữ thường/số/gạch dưới/chấm: không có `@` nên không bao giờ trùng dạng với email. */
const USERNAME_SHAPE = /^[a-z0-9_.]+$/;

const normalizeText = (raw: string): string => raw.trim().normalize('NFKC').toLowerCase();

/** Tên đăng nhập: cùng cách chuẩn hoá với email (trim → NFKC → chữ thường), 3–20 ký tự. Trả null nếu không hợp lệ. */
export function normalizeUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const u = normalizeText(raw);
  if (u.length < USERNAME_MIN || u.length > USERNAME_MAX || !USERNAME_SHAPE.test(u)) return null;
  return u;
}

/** Định danh đăng nhập đã chuẩn hoá: có `@` (sau NFKC, nên `＠` cũng tính) là email, còn lại là tên đăng nhập. */
export type LoginIdentifier = { kind: 'email' | 'username'; value: string };

export function normalizeLoginIdentifier(raw: unknown): LoginIdentifier | null {
  if (typeof raw !== 'string') return null;
  if (normalizeText(raw).includes('@')) {
    const email = normalizeEmail(raw);
    return email ? { kind: 'email', value: email } : null;
  }
  const username = normalizeUsername(raw);
  return username ? { kind: 'username', value: username } : null;
}

export type PasswordProblem = 'too_short' | 'too_long' | 'invalid';

/** Độ dài 8–128 (đếm theo ký tự Unicode), không bắt quy tắc ký tự hỗn hợp (hướng NIST). */
export function checkPassword(raw: unknown): PasswordProblem | null {
  if (typeof raw !== 'string') return 'invalid';
  const len = [...raw].length;
  if (len < PASSWORD_MIN) return 'too_short';
  if (len > PASSWORD_MAX) return 'too_long';
  return null;
}
