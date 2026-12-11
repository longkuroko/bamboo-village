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

export type PasswordProblem = 'too_short' | 'too_long' | 'invalid';

/** Độ dài 8–128 (đếm theo ký tự Unicode), không bắt quy tắc ký tự hỗn hợp (hướng NIST). */
export function checkPassword(raw: unknown): PasswordProblem | null {
  if (typeof raw !== 'string') return 'invalid';
  const len = [...raw].length;
  if (len < PASSWORD_MIN) return 'too_short';
  if (len > PASSWORD_MAX) return 'too_long';
  return null;
}
