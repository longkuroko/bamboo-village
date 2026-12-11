/** Cấu hình tài khoản + đồng bộ tiến trình (chỉnh ở đây, không cần sửa logic). */

/** Nơi lưu tiến trình của Khách. Đổi 'local' → 'session' = tiến trình Khách mất khi đóng trình duyệt (phương án B2, chưa chốt). */
export type GuestStorageKind = 'local' | 'session';
export const GUEST_STORAGE: GuestStorageKind = 'local';

/** Đường dẫn API (cùng origin với trang; nginx/Vite proxy sang dịch vụ api). */
export const API_BASE = '/api/v1';

/** Nhịp đẩy tiến trình lên server (accounts.md §6.5: gom lô, không đẩy mỗi khung hình). */
export const SYNC_TIMING = {
  /** chờ sau thay đổi cuối cùng rồi mới đẩy */
  debounceMs: 5_000,
  /** hai lần đẩy cách nhau tối thiểu */
  minIntervalMs: 30_000,
  /** thử lại khi lỗi mạng/máy chủ: gấp đôi mỗi lần đến trần */
  retryBaseMs: 30_000,
  retryMaxMs: 10 * 60_000,
} as const;

/** Khoá localStorage/sessionStorage của trạng thái đồng bộ (epoch, cờ chưa đẩy). */
export const SYNC_STATE_KEY = 'thu-thanh-lang-tre:sync:v1';

/** Giới hạn độ dài ô nhập (khớp server: email ≤ 254, tên đăng nhập 3–20, mật khẩu 8–128). */
export const AUTH_LIMITS = { emailMax: 254, usernameMin: 3, usernameMax: 20, passwordMin: 8, passwordMax: 128 } as const;
