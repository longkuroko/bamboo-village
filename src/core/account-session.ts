/**
 * Phiên tài khoản trong game: Khách hoặc đã đăng nhập. Điều phối AccountApi + ProgressSync.
 * Không phụ thuộc DOM: giao diện chỉ gọi các hàm này và nghe `hooks`.
 */
import { AccountApi, ApiError } from './account-api';
import { ProgressSync, SyncClock, SyncStatus } from './progress-sync';
import { SyncStateStore } from './sync-state';
import { SaveStore, defaultSave } from './save';

export type SessionState = { kind: 'guest' } | { kind: 'user'; email: string };

export interface SessionHooks {
  /** trạng thái đăng nhập hoặc trạng thái đồng bộ đổi (vẽ lại nhãn tài khoản) */
  changed(): void;
  /** tiến trình trên máy bị thay bằng bản hợp nhất/bản server (vẽ lại Chọn màn, âm thanh...) */
  progressReplaced(reason: 'merged' | 'remote-reset'): void;
  /** thông báo ngắn cho người chơi (toast) */
  notice(message: string): void;
}

export class AccountSession {
  private current: SessionState = { kind: 'guest' };

  constructor(
    private readonly api: AccountApi,
    private readonly sync: ProgressSync,
    private readonly save: Pick<SaveStore, 'replace'>,
    private readonly hooks: SessionHooks,
  ) {}

  get state(): SessionState {
    return this.current;
  }

  get syncStatus(): SyncStatus {
    return this.sync.currentStatus;
  }

  /** Mở game: nếu cookie phiên còn hạn thì vào thẳng trạng thái đã đăng nhập. Lỗi mạng → vẫn chơi như Khách. */
  async restore(): Promise<void> {
    try {
      const user = await this.api.me();
      if (user) await this.enter(user.email);
    } catch {
      /* chưa có api/mất mạng: chơi Khách bình thường */
    }
  }

  /** Đẩy ngay thay đổi chưa gửi (ẩn tab, có mạng lại, đóng trang). Không bao giờ ném lỗi. */
  async flush(): Promise<void> {
    await this.sync.flush().catch(() => undefined);
  }

  /** Ném ApiError nếu sai; giao diện dịch mã lỗi ra tiếng Việt. */
  async login(email: string, password: string): Promise<void> {
    await this.enter((await this.api.login(email, password)).email);
  }

  async register(email: string, password: string): Promise<void> {
    await this.enter((await this.api.register(email, password)).email);
  }

  /**
   * Đăng xuất. Tiến trình trên server KHÔNG bị xoá. `keepLocal=false`: xoá bản trên máy này
   * (không đụng server). Cố đẩy nốt thay đổi chưa gửi trước khi rời phiên, lỗi thì bỏ qua.
   */
  async logout(keepLocal: boolean): Promise<void> {
    try {
      await this.sync.flush();
    } catch {
      /* mất mạng: bản trên máy vẫn còn, lần sau đăng nhập sẽ hợp nhất */
    }
    try {
      await this.api.logout();
    } catch (err) {
      // Không thu hồi được phiên phía server (mất mạng) vẫn đăng xuất phía máy này; cookie sẽ tự hết hạn.
      if (!(err instanceof ApiError)) throw err;
    }
    this.sync.detach();
    if (!keepLocal) this.save.replace(defaultSave());
    this.current = { kind: 'guest' };
    this.hooks.changed();
    if (!keepLocal) this.hooks.progressReplaced('merged');
  }

  /** Phiên hết hạn/bị thu hồi khi đang đồng bộ: về Khách, giữ nguyên bản trên máy. */
  expire(): void {
    if (this.current.kind !== 'user') return;
    this.sync.detach();
    this.current = { kind: 'guest' };
    this.hooks.changed();
    this.hooks.notice('Phiên đăng nhập đã hết hạn. Bạn đang chơi như Khách.');
  }

  private async enter(email: string): Promise<void> {
    this.current = { kind: 'user', email };
    this.hooks.changed();
    // Kéo + hợp nhất + đẩy phần thiếu. Lỗi ở đây không làm hỏng đăng nhập: ProgressSync tự thử lại.
    await this.sync.attach(email);
  }
}

export interface AccountSystemDeps {
  api: AccountApi;
  save: SaveStore;
  /** kho lưu trạng thái đồng bộ (cùng loại kho với save của Khách) */
  stateStore: SyncStateStore;
  clock: SyncClock;
  hooks: SessionHooks;
}

/** Lắp ProgressSync + AccountSession và nối chúng với SaveStore (thay đổi save → đánh dấu "chưa đẩy"). */
export function createAccountSession(deps: AccountSystemDeps): { session: AccountSession; sync: ProgressSync } {
  const { hooks } = deps;
  let session: AccountSession | null = null;
  const sync = new ProgressSync({
    api: deps.api,
    save: deps.save,
    store: deps.stateStore,
    clock: deps.clock,
    hooks: {
      statusChanged: () => hooks.changed(),
      progressReplaced: (reason) => {
        if (reason === 'remote-reset') hooks.notice('Tiến trình đã được xoá ở thiết bị khác, máy này đã cập nhật theo.');
        hooks.progressReplaced(reason);
      },
      sessionExpired: () => session?.expire(),
    },
  });
  session = new AccountSession(deps.api, sync, deps.save, hooks);
  deps.save.subscribe((change) => (change === 'reset' ? sync.noteLocalReset() : sync.noteChange(change)));
  return { session, sync };
}
