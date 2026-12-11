/**
 * Đồng bộ tiến trình giữa máy này và server cho người đã đăng nhập (accounts.md §6, database.md §10).
 * Không phụ thuộc DOM/mạng thật: API, kho lưu, đồng hồ, kho save truyền vào (test dùng bản giả).
 *
 * Nguyên tắc: chơi KHÔNG bao giờ bị chặn bởi đồng bộ. Lỗi mạng → ghi nhớ "chưa đẩy" và thử lại sau (gấp đôi dần);
 * thay đổi được gom (debounce + giãn cách tối thiểu) thay vì đẩy từng thay đổi.
 */
import { SYNC_TIMING } from '../data/account-config';
import { ApiError, AccountApi, ProgressSnapshot } from './account-api';
import { mergeSaves, saveEquals } from './progress-merge';
import { SaveData, defaultSave } from './save';
import { SyncState, SyncStateStore, emptySyncState } from './sync-state';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

/** Phần của SaveStore mà đồng bộ cần. */
export interface SaveSink {
  readonly data: SaveData;
  replace(data: SaveData): void;
}

export interface SyncClock {
  now(): number;
  setTimer(fn: () => void, ms: number): unknown;
  clearTimer(handle: unknown): void;
}

export const browserClock: SyncClock = {
  now: () => Date.now(),
  setTimer: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimer: (h) => globalThis.clearTimeout(h as number),
};

export interface SyncHooks {
  statusChanged(status: SyncStatus): void;
  /** tiến trình trên máy vừa bị thay bằng bản hợp nhất/bản server (UI cần vẽ lại) */
  progressReplaced(reason: 'merged' | 'remote-reset'): void;
  /** server báo chưa đăng nhập (phiên hết hạn/bị thu hồi) */
  sessionExpired(): void;
}

export interface SyncTiming {
  debounceMs: number;
  minIntervalMs: number;
  retryBaseMs: number;
  retryMaxMs: number;
}

export interface SyncDeps {
  api: AccountApi;
  save: SaveSink;
  store: SyncStateStore;
  clock: SyncClock;
  hooks: SyncHooks;
  timing?: SyncTiming;
}

export class ProgressSync {
  private state: SyncState;
  private status: SyncStatus = 'idle';
  private attached = false;
  private timer: unknown = null;
  /** lượt đồng bộ đang chạy (kể cả các lượt chạy lại xếp hàng sau nó) */
  private running: Promise<void> | null = null;
  private rerunRequested = false;
  private needsPull = false;
  private failures = 0;
  private lastPushAt = Number.NEGATIVE_INFINITY;
  /** tăng mỗi lần có thay đổi cục bộ: phát hiện thay đổi xảy ra giữa lúc đang gửi */
  private seq = 0;
  private readonly timing: SyncTiming;

  constructor(private readonly deps: SyncDeps) {
    this.state = deps.store.load();
    this.timing = deps.timing ?? SYNC_TIMING;
  }

  get currentStatus(): SyncStatus {
    return this.status;
  }

  /** Bắt đầu đồng bộ cho tài khoản `owner` (sau đăng nhập/đăng ký hoặc khi mở game đã có phiên): kéo về, hợp nhất, đẩy phần còn thiếu. */
  async attach(owner: string): Promise<void> {
    this.attached = true;
    if (this.state.owner !== owner) this.state = { ...this.state, owner, epoch: null };
    this.persist();
    this.needsPull = true;
    await this.requestRun();
  }

  /** Tài khoản đang sở hữu bản lưu trên máy (null = của Khách, chưa thuộc ai). */
  get localOwner(): string | null {
    return this.state.owner;
  }

  /** Bản lưu trên máy thuộc một tài khoản KHÁC `owner`? (trả tài khoản đó, null nếu không) */
  foreignOwner(owner: string): string | null {
    return this.state.owner !== null && this.state.owner !== owner ? this.state.owner : null;
  }

  /** Còn thay đổi chưa lên server (kể cả lệnh "Xoá tiến trình" chưa thực hiện). */
  get hasUnsynced(): boolean {
    return this.state.dirty || this.state.pendingReset;
  }

  /** Coi bản lưu trên máy là của Khách (đã bỏ/đã thay bằng dữ liệu mặc định): quên chủ cũ và epoch. */
  forgetLocalOwner(): void {
    this.state = emptySyncState();
    this.persist();
  }

  /**
   * Dừng đồng bộ (đăng xuất/hết phiên). Không còn cờ "chưa đẩy". Mặc định bản trên máy VẪN thuộc chủ cũ
   * (giữ `owner` + `epoch`): người khác đăng nhập sẽ bị hỏi, và tài khoản cũ đăng nhập lại không làm tiến trình đã xoá ở nơi khác hồi sinh.
   * `localDataKept=false` (máy vừa bị xoá sạch): bản trên máy là của Khách.
   */
  detach(localDataKept = true): void {
    this.attached = false;
    this.cancelTimer();
    this.state = localDataKept ? { ...emptySyncState(), owner: this.state.owner, epoch: this.state.epoch } : emptySyncState();
    this.needsPull = false;
    this.failures = 0;
    this.persist();
    this.setStatus('idle');
  }

  /** Ghi nhận thay đổi cục bộ (kể cả khi là Khách, để lần đăng nhập sau biết tuỳ chọn nào là "mới"). */
  noteChange(kind: 'progress' | 'settings'): void {
    this.seq += 1;
    this.state.dirty = true;
    if (kind === 'settings') this.state.settingsDirty = true;
    this.persist();
    if (this.attached) this.schedule();
  }

  /** Người chơi bấm "Xoá tiến trình": xoá cả bản trên server (qua `epoch`). */
  noteLocalReset(): void {
    this.seq += 1;
    this.state.dirty = false;
    this.state.settingsDirty = false;
    if (this.attached) {
      this.state.pendingReset = true;
      this.persist();
      void this.flush();
    } else {
      this.persist();
    }
  }

  /**
   * Đẩy ngay nếu có việc (ẩn tab, có mạng lại, đóng trang, trước khi đăng xuất). Nếu đang có lượt chạy dở thì
   * CHỜ lượt đó xong và chạy thêm một lượt nữa (thay đổi/lệnh xoá đến giữa chừng không bị bỏ sót).
   */
  async flush(): Promise<void> {
    if (!this.attached) return;
    this.cancelTimer();
    await this.requestRun();
  }

  // ───────────────────────── nội bộ ─────────────────────────

  private requestRun(): Promise<void> {
    if (this.running) {
      this.rerunRequested = true;
      return this.running;
    }
    const loop = this.runUntilIdle().finally(() => {
      this.running = null;
    });
    this.running = loop;
    return loop;
  }

  private async runUntilIdle(): Promise<void> {
    do {
      this.rerunRequested = false;
      await this.runOnce();
    } while (this.rerunRequested && this.attached);
  }

  /** Hẹn giờ tới hạn: nếu đã có lượt đang chạy thì không chen thêm (lượt đó tự hẹn lại khi cần). */
  private onTimer(): void {
    this.timer = null;
    if (this.attached && !this.running) void this.requestRun();
  }

  private async runOnce(): Promise<void> {
    if (!this.attached) return;
    this.setStatus('syncing');
    try {
      if (this.state.pendingReset) await this.performReset();
      if (this.needsPull) await this.pull();
      if (this.state.dirty && !this.state.pendingReset) await this.push();
      this.failures = 0;
      this.setStatus('synced');
    } catch (err) {
      this.handleFailure(err);
    }
  }

  private async performReset(): Promise<void> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await this.deps.api.resetProgress(this.state.epoch ?? (await this.deps.api.getProgress()).epoch);
      this.state.epoch = res.snapshot.epoch;
      if (res.kind === 'ok') {
        this.state.pendingReset = false;
        this.persist();
        return;
      }
    }
    // Hai lần liền bị nơi khác đổi epoch: bỏ lệnh xoá, nhận bản server (an toàn hơn xoá nhầm).
    this.state.pendingReset = false;
    this.persist();
    this.needsPull = true;
  }

  private async pull(): Promise<void> {
    const snap = await this.deps.api.getProgress();
    this.needsPull = false;
    if (this.state.pendingReset) {
      // Người chơi bấm "Xoá tiến trình" lúc đang kéo: bản server là dữ liệu cũ, không được trộn lại vào máy.
      this.state.epoch ??= snap.epoch;
      this.persist();
      this.rerunRequested = true;
      return;
    }
    const local = this.deps.save.data;

    if (snap.data === null) {
      // Tài khoản mới: tiến trình trên máy (Khách) là khởi đầu; gửi cả tuỳ chọn.
      this.state.epoch = snap.epoch;
      this.state.dirty = true;
      this.state.settingsDirty = true;
      this.persist();
      return;
    }
    const knownEpoch = this.state.epoch;
    if (knownEpoch !== null && snap.epoch > knownEpoch) {
      // Nơi khác đã xoá tiến trình sau lần cuối máy này đồng bộ: dữ liệu cũ trên máy không được hồi sinh.
      this.adoptRemote(snap);
      this.deps.hooks.progressReplaced('remote-reset');
      return;
    }
    const merged = mergeSaves(snap.data, local, { settingsFromIncoming: this.state.settingsDirty });
    this.replaceIfChanged(merged);
    this.state.epoch = snap.epoch;
    this.state.dirty = !saveEquals(merged, snap.data);
    if (!this.state.dirty) this.state.settingsDirty = false;
    this.persist();
  }

  private async push(): Promise<void> {
    const sentSeq = this.seq;
    const sentSettings = this.state.settingsDirty;
    const res = await this.deps.api.putProgress({
      epoch: this.state.epoch ?? 0,
      settingsDirty: sentSettings,
      data: structuredClone(this.deps.save.data),
    });
    this.lastPushAt = this.deps.clock.now();
    if (res.kind === 'stale_epoch') {
      this.adoptRemote(res.snapshot);
      this.deps.hooks.progressReplaced('remote-reset');
      return;
    }
    this.state.epoch = res.snapshot.epoch;
    if (this.state.pendingReset) {
      // "Xoá tiến trình" đến lúc PUT đang bay: phản hồi chứa tiến trình CŨ, không được trộn lại vào máy (sẽ hồi sinh).
      // Lượt chạy lại ngay sau đây sẽ thực hiện lệnh xoá trên server.
      this.persist();
      this.rerunRequested = true;
      return;
    }
    const serverData = res.snapshot.data ?? this.deps.save.data;
    if (this.seq === sentSeq) {
      this.state.dirty = false;
      this.state.settingsDirty = false;
      this.replaceIfChanged(serverData);
    } else {
      // Có thay đổi mới trong lúc gửi: gộp bản server với bản hiện tại và đẩy lượt nữa.
      this.replaceIfChanged(mergeSaves(serverData, this.deps.save.data, { settingsFromIncoming: this.state.settingsDirty }));
      this.schedule();
    }
    this.persist();
  }

  private adoptRemote(snap: ProgressSnapshot): void {
    this.state.epoch = snap.epoch;
    this.state.dirty = false;
    this.state.settingsDirty = false;
    this.state.pendingReset = false;
    this.deps.save.replace(snap.data ?? defaultSave());
    this.persist();
  }

  private replaceIfChanged(next: SaveData): void {
    if (saveEquals(this.deps.save.data, next)) return;
    this.deps.save.replace(next);
    this.deps.hooks.progressReplaced('merged');
  }

  private handleFailure(err: unknown): void {
    if (err instanceof ApiError && err.code === 'unauthenticated') {
      this.deps.hooks.sessionExpired();
      return;
    }
    this.failures += 1;
    this.setStatus('offline');
    const backoff = Math.min(this.timing.retryMaxMs, this.timing.retryBaseMs * 2 ** (this.failures - 1));
    const serverAsked = err instanceof ApiError && err.retryAfterSec ? err.retryAfterSec * 1000 : 0;
    this.schedule(Math.max(backoff, serverAsked));
  }

  private schedule(delayMs?: number): void {
    if (this.timer !== null || !this.attached) return;
    const sinceLast = this.deps.clock.now() - this.lastPushAt;
    const delay = delayMs ?? Math.max(this.timing.debounceMs, this.timing.minIntervalMs - sinceLast);
    this.timer = this.deps.clock.setTimer(() => this.onTimer(), delay);
  }

  private cancelTimer(): void {
    if (this.timer !== null) this.deps.clock.clearTimer(this.timer);
    this.timer = null;
  }

  private setStatus(next: SyncStatus): void {
    if (this.status === next) return;
    this.status = next;
    this.deps.hooks.statusChanged(next);
  }

  private persist(): void {
    this.deps.store.save(this.state);
  }
}
