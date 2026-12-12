/**
 * Phiên tài khoản trong game: Khách hoặc đã đăng nhập. Điều phối AccountApi + ProgressSync.
 * Không phụ thuộc DOM: giao diện chỉ gọi các hàm này và nghe `hooks`.
 */
import { AccountApi, AccountUser, ApiError } from './account-api';
import { ProgressSync, SyncClock, SyncStatus } from './progress-sync';
import { SyncStateStore } from './sync-state';
import { SaveStore, defaultSave } from './save';

export type SessionState = { kind: 'guest' } | { kind: 'user'; email: string; username: string | null };

export interface SessionHooks {
  /** trạng thái đăng nhập hoặc trạng thái đồng bộ đổi (vẽ lại nhãn tài khoản) */
  changed(): void;
  /** tiến trình trên máy bị thay bằng bản hợp nhất/bản server (vẽ lại Chọn màn, âm thanh...) */
  progressReplaced(reason: 'merged' | 'remote-reset'): void;
  /** thông báo ngắn cho người chơi (toast) */
  notice(message: string): void;
  /**
   * Bản lưu trên máy còn dữ liệu của tài khoản KHÁC (`previousOwner`) mà tài khoản mới vừa đăng nhập.
   * Phải hỏi người chơi, không tự gộp: 'merge' = gộp vào tài khoản này; 'discard' = bỏ dữ liệu cũ, dùng bản trên server;
   * 'cancel' = không đăng nhập (đăng xuất lại).
   */
  askForeignProgress(previousOwner: string): Promise<ForeignProgressChoice>;
}

export type ForeignProgressChoice = 'merge' | 'discard' | 'cancel';

/** Kết quả đăng nhập/đăng ký: 'cancelled' khi người chơi từ chối ở câu hỏi dữ liệu của tài khoản khác. */
export type EnterOutcome = 'entered' | 'cancelled';

/**
 * Kết quả đăng xuất. Chỉ `done` là đã thoát thật; hai kết quả kia KHÔNG đổi gì (vẫn đăng nhập):
 * - `blocked-unsynced`: chọn xoá bản trên máy nhưng còn thay đổi chưa lên server (sẽ mất);
 * - `server-unreachable`: chưa thu hồi được phiên phía server (mất mạng/lỗi): không giả vờ đã thoát.
 */
export type LogoutOutcome = 'done' | 'blocked-unsynced' | 'server-unreachable';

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
      if (user) await this.enter(user);
    } catch {
      /* chưa có api/mất mạng: chơi Khách bình thường */
    }
  }

  /** Đẩy ngay thay đổi chưa gửi (ẩn tab, có mạng lại, đóng trang). Không bao giờ ném lỗi. */
  async flush(): Promise<void> {
    await this.sync.flush().catch(() => undefined);
  }

  /** Ném ApiError nếu sai; giao diện dịch mã lỗi ra tiếng Việt. */
  /** `identifier`: email hoặc tên đăng nhập. */
  async login(identifier: string, password: string): Promise<EnterOutcome> {
    return this.enter(await this.api.login(identifier, password));
  }

  async register(email: string, password: string, username?: string): Promise<EnterOutcome> {
    return this.enter(await this.api.register(email, password, username));
  }

  /** Đặt/đổi tên đăng nhập của tài khoản đang dùng (tài khoản cũ chưa có tên). Ném ApiError nếu sai/trùng. */
  async setUsername(username: string): Promise<void> {
    if (this.current.kind !== 'user') return;
    const user = await this.api.setUsername(username);
    this.current = { kind: 'user', email: this.current.email, username: user.username };
    this.hooks.changed();
  }

  /**
   * Đăng xuất. Tiến trình trên server KHÔNG bị xoá. `keepLocal=false`: xoá bản trên máy này (không đụng server).
   * Chỉ đăng xuất phía máy khi server đã xác nhận thu hồi phiên (cookie không được sống sót trong khi giao diện báo "đã thoát").
   */
  async logout(keepLocal: boolean): Promise<LogoutOutcome> {
    await this.sync.flush().catch(() => undefined); // chờ cả lượt đang chạy dở; lỗi mạng chỉ để lại cờ "chưa đẩy"
    if (!keepLocal && this.sync.hasUnsynced) return 'blocked-unsynced';
    try {
      await this.api.logout();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      if (err.code !== 'unauthenticated') return 'server-unreachable'; // phiên đã hết hạn thì coi như đã thoát
    }
    this.sync.detach(keepLocal);
    if (!keepLocal) this.save.replace(defaultSave());
    this.current = { kind: 'guest' };
    this.hooks.changed();
    if (!keepLocal) this.hooks.progressReplaced('merged');
    return 'done';
  }

  /** Phiên hết hạn/bị thu hồi khi đang đồng bộ: về Khách, giữ nguyên bản trên máy. */
  expire(): void {
    if (this.current.kind !== 'user') return;
    this.sync.detach(true);
    this.current = { kind: 'guest' };
    this.hooks.changed();
    this.hooks.notice('Phiên đăng nhập đã hết hạn. Bạn đang chơi như Khách.');
  }

  private async enter(user: AccountUser): Promise<EnterOutcome> {
    // `email` là khoá chủ sở hữu của bản lưu trên máy (không đổi, khác tên đăng nhập có thể đặt/đổi sau).
    if (!(await this.settleForeignProgress(user.email))) return 'cancelled';
    this.current = { kind: 'user', email: user.email, username: user.username };
    this.hooks.changed();
    // Kéo + hợp nhất + đẩy phần thiếu. Lỗi ở đây không làm hỏng đăng nhập: ProgressSync tự thử lại.
    await this.sync.attach(user.email);
    return 'entered';
  }

  /** Dữ liệu cũ trên máy của người khác: hỏi người chơi trước khi đụng vào. false = người chơi huỷ đăng nhập. */
  private async settleForeignProgress(email: string): Promise<boolean> {
    const previous = this.sync.foreignOwner(email);
    if (previous === null) return true;
    const choice = await this.hooks.askForeignProgress(previous);
    if (choice === 'cancel') {
      await this.api.logout().catch(() => undefined); // cố huỷ phiên vừa mở; không được thì lần mở game sau sẽ hỏi lại
      return false;
    }
    if (choice === 'discard') {
      this.save.replace(defaultSave());
      this.sync.forgetLocalOwner();
      this.hooks.progressReplaced('merged');
    }
    return true;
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
