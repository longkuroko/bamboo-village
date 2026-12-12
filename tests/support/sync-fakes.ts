import {
  AccountApi, AccountUser, ApiError, ProgressResult, ProgressSnapshot, PutProgressRequest,
} from '../../src/core/account-api';
import { mergeSaves } from '../../src/core/progress-merge';
import { SyncClock } from '../../src/core/progress-sync';
import { SaveData, StorageLike, defaultSave } from '../../src/core/save';

export class MemStorage implements StorageLike {
  map = new Map<string, string>();
  getItem(k: string): string | null {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, v);
  }
}

export const settle = async (): Promise<void> => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

/** Đồng hồ giả: hẹn giờ chạy khi `advance`. */
export class FakeClock implements SyncClock {
  t = 1_000_000;
  private timers: { id: number; at: number; fn: () => void }[] = [];
  private nextId = 1;
  now(): number {
    return this.t;
  }
  setTimer(fn: () => void, ms: number): unknown {
    const id = this.nextId++;
    this.timers.push({ id, at: this.t + ms, fn });
    return id;
  }
  clearTimer(h: unknown): void {
    this.timers = this.timers.filter((x) => x.id !== h);
  }
  get pending(): number {
    return this.timers.length;
  }
  /** Tiến thời gian, chạy các hẹn giờ tới hạn và đợi các promise nối tiếp xong. */
  async advance(ms: number): Promise<void> {
    const end = this.t + ms;
    for (;;) {
      const due = this.timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      this.timers = this.timers.filter((x) => x !== due);
      this.t = Math.max(this.t, due.at);
      due.fn();
      await settle();
    }
    this.t = end;
    await settle();
  }
}

/** Server giả theo đúng hợp đồng: epoch, hợp nhất bằng mergeSaves, stale_epoch khi epoch cũ. */
export class FakeServer implements AccountApi {
  user: string | null = null;
  epoch = 0;
  rev = 0;
  data: SaveData | null = null;
  puts = 0;
  resets = 0;
  gets = 0;
  /** số lần gọi kế tiếp sẽ lỗi mạng */
  failNext = 0;
  loggedIn = false;
  accounts = new Map<string, string>();
  /** tên đăng nhập (chữ thường) → email */
  usernames = new Map<string, string>();
  /** khi đặt: phản hồi của PUT bị giữ lại tới khi gọi `releasePuts()` (server vẫn đã xử lý xong); mô phỏng mạng chậm */
  private putGate: Promise<void> | null = null;
  private openPutGate: (() => void) | null = null;

  holdPuts(): void {
    this.putGate = new Promise<void>((resolve) => {
      this.openPutGate = resolve;
    });
  }
  releasePuts(): void {
    this.openPutGate?.();
    this.putGate = null;
    this.openPutGate = null;
  }
  /** mô phỏng đăng nhập sang một tài khoản khác trên server (dữ liệu/epoch của tài khoản đó) */
  switchAccount(data: SaveData | null, epoch = 0): void {
    this.data = data;
    this.epoch = epoch;
    this.rev = 0;
  }

  private maybeFail(): void {
    if (this.failNext > 0) {
      this.failNext -= 1;
      throw new ApiError('network');
    }
  }
  private requireAuth(): void {
    if (!this.loggedIn) throw new ApiError('unauthenticated', 401);
  }
  private snap(): ProgressSnapshot {
    return { epoch: this.epoch, rev: this.rev, data: this.data ? structuredClone(this.data) : null };
  }

  private usernameOf(email: string): string | null {
    for (const [name, mail] of this.usernames) if (mail === email) return name;
    return null;
  }
  async me(): Promise<AccountUser | null> {
    this.maybeFail();
    return this.loggedIn && this.user ? { email: this.user, username: this.usernameOf(this.user) } : null;
  }
  async register(email: string, password: string, username?: string): Promise<AccountUser> {
    this.maybeFail();
    if (this.accounts.has(email)) throw new ApiError('email_taken', 409);
    if (username && this.usernames.has(username.toLowerCase())) throw new ApiError('username_taken', 409);
    this.accounts.set(email, password);
    if (username) this.usernames.set(username.toLowerCase(), email);
    this.user = email;
    this.loggedIn = true;
    return { email, username: username?.toLowerCase() ?? null };
  }
  async login(identifier: string, password: string): Promise<AccountUser> {
    this.maybeFail();
    const email = identifier.includes('@') ? identifier : this.usernames.get(identifier.toLowerCase());
    if (!email || this.accounts.get(email) !== password) throw new ApiError('invalid_credentials', 401);
    this.user = email;
    this.loggedIn = true;
    return { email, username: this.usernameOf(email) };
  }
  async setUsername(username: string): Promise<AccountUser> {
    this.maybeFail();
    this.requireAuth();
    const name = username.toLowerCase();
    if (this.usernames.has(name) && this.usernames.get(name) !== this.user) throw new ApiError('username_taken', 409);
    for (const [k, v] of this.usernames) if (v === this.user) this.usernames.delete(k);
    this.usernames.set(name, this.user as string);
    return { email: this.user as string, username: name };
  }
  async logout(): Promise<void> {
    this.maybeFail();
    this.loggedIn = false;
  }
  async getProgress(): Promise<ProgressSnapshot> {
    this.maybeFail();
    this.requireAuth();
    this.gets += 1;
    return this.snap();
  }
  async putProgress(req: PutProgressRequest): Promise<ProgressResult> {
    this.maybeFail();
    this.requireAuth();
    this.puts += 1;
    if (req.epoch !== this.epoch) return { kind: 'stale_epoch', snapshot: this.snap() };
    this.data = mergeSaves(this.data ?? defaultSave(), req.data, { settingsFromIncoming: req.settingsDirty });
    this.rev += 1;
    const result: ProgressResult = { kind: 'ok', snapshot: this.snap() };
    if (this.putGate) await this.putGate;
    return result;
  }
  async resetProgress(epoch: number): Promise<ProgressResult> {
    this.maybeFail();
    this.requireAuth();
    this.resets += 1;
    if (epoch !== this.epoch) return { kind: 'stale_epoch', snapshot: this.snap() };
    const keep = this.data ?? defaultSave();
    this.data = { ...defaultSave(), muted: keep.muted, difficulty: keep.difficulty, reducedEffects: keep.reducedEffects };
    this.epoch += 1;
    this.rev += 1;
    return { kind: 'ok', snapshot: this.snap() };
  }
  /** mô phỏng một thiết bị khác đã xoá tiến trình */
  otherDeviceResets(): void {
    this.epoch += 1;
    this.data = defaultSave();
  }
}
