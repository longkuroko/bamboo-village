import { SYNC_STATE_KEY } from '../data/account-config';
import type { StorageLike } from './save';

/** Trạng thái đồng bộ lưu cùng kho với save (để đóng/mở trình duyệt không mất cờ "chưa đẩy"). */
export interface SyncState {
  /** email của tài khoản đang gắn với bản lưu trên máy này (null = chưa gắn) */
  owner: string | null;
  /** epoch server lần cuối biết (null = chưa biết) */
  epoch: number | null;
  /** có thay đổi chưa đẩy lên server */
  dirty: boolean;
  /** trong đó có tuỳ chọn (độ khó/tắt tiếng/giảm hiệu ứng) mới đổi */
  settingsDirty: boolean;
  /** đã bấm "Xoá tiến trình" nhưng server chưa kịp xoá (mất mạng) */
  pendingReset: boolean;
}

export const emptySyncState = (): SyncState => ({ owner: null, epoch: null, dirty: false, settingsDirty: false, pendingReset: false });

function parseState(raw: string | null): SyncState {
  if (raw === null) return emptySyncState();
  try {
    const o = JSON.parse(raw) as Partial<SyncState>;
    const epoch = typeof o.epoch === 'number' && Number.isInteger(o.epoch) && o.epoch >= 0 ? o.epoch : null;
    return {
      owner: typeof o.owner === 'string' ? o.owner : null,
      epoch,
      dirty: o.dirty === true,
      settingsDirty: o.settingsDirty === true,
      pendingReset: o.pendingReset === true,
    };
  } catch {
    return emptySyncState();
  }
}

export class SyncStateStore {
  constructor(private readonly storage: StorageLike | null, private readonly key: string = SYNC_STATE_KEY) {}

  load(): SyncState {
    try {
      return parseState(this.storage?.getItem(this.key) ?? null);
    } catch {
      return emptySyncState();
    }
  }

  save(state: SyncState): void {
    try {
      this.storage?.setItem(this.key, JSON.stringify(state));
    } catch {
      /* kho bị chặn/đầy: đồng bộ vẫn chạy trong phiên này */
    }
  }
}
