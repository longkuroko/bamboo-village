import { GUEST_STORAGE, GuestStorageKind } from '../data/account-config';
import { StorageLike, browserStorage } from './save';

/** sessionStorage nếu truy cập được (có thể ném lỗi khi bị chặn, như localStorage). */
function sessionStorageOrNull(): StorageLike | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Kho lưu của Khách (và trạng thái đồng bộ đi kèm). Mặc định localStorage (hành vi hiện tại);
 * đổi sang sessionStorage chỉ cần đổi GUEST_STORAGE trong src/data/account-config.ts.
 */
export function guestStorage(kind: GuestStorageKind = GUEST_STORAGE): StorageLike | null {
  return kind === 'session' ? sessionStorageOrNull() : browserStorage();
}
