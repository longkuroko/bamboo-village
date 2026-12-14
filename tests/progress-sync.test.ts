import type { PutProgressRequest } from '../src/core/account-api';
import { beforeEach, describe, expect, it } from 'vitest';
import { ProgressSync, SyncHooks, SyncStatus } from '../src/core/progress-sync';
import { LEVEL_COUNT, SaveStore, defaultSave } from '../src/core/save';

const pad = (a: number[]): number[] => [...a, ...new Array<number>(LEVEL_COUNT - a.length).fill(0)];
const ZEROS = pad([]);
import { SyncStateStore } from '../src/core/sync-state';
import { SYNC_TIMING } from '../src/data/account-config';
import { FakeClock, FakeServer, MemStorage, settle } from './support/sync-fakes';

interface Rig {
  server: FakeServer;
  clock: FakeClock;
  storage: MemStorage;
  save: SaveStore;
  sync: ProgressSync;
  statuses: SyncStatus[];
  replaced: string[];
  expired: number;
}

function makeRig(server = new FakeServer(), storage = new MemStorage()): Rig {
  const clock = new FakeClock();
  const save = new SaveStore(storage);
  const rig = { server, clock, storage, save, statuses: [] as SyncStatus[], replaced: [] as string[], expired: 0 } as Rig;
  const hooks: SyncHooks = {
    statusChanged: (s) => rig.statuses.push(s),
    progressReplaced: (r) => rig.replaced.push(r),
    sessionExpired: () => { rig.expired += 1; },
  };
  rig.sync = new ProgressSync({ api: server, save, store: new SyncStateStore(storage), clock, hooks });
  save.subscribe((c) => (c === 'reset' ? rig.sync.noteLocalReset() : rig.sync.noteChange(c)));
  server.loggedIn = true;
  return rig;
}

const T = SYNC_TIMING;
let r: Rig;
beforeEach(() => { r = makeRig(); });

describe('đăng nhập: kéo về, hợp nhất, đẩy phần thiếu', () => {
  it('tài khoản mới: tiến trình Khách trên máy thành khởi đầu trên server, kèm tuỳ chọn', async () => {
    r.save.recordWin(1, 'normal', 3);
    r.save.setMuted(true);
    await r.sync.attach('a@x.vn');
    expect(r.server.data?.stars.normal[0]).toBe(3);
    expect(r.server.data?.unlocked).toBe(2);
    expect(r.server.data?.muted).toBe(true);
    expect(r.sync.currentStatus).toBe('synced');
  });

  it('tài khoản đã có tiến trình: gộp max, máy nhận bản gộp, server nhận phần máy có thêm', async () => {
    r.server.data = { ...defaultSave(), unlocked: 3 };
    r.server.data.stars.normal = pad([3, 2, 0, 0]);
    r.save.recordWin(1, 'normal', 1);
    r.save.recordWin(3, 'normal', 2);
    await r.sync.attach('a@x.vn');
    expect(r.save.data.stars.normal).toEqual(pad([3, 2, 2, 0]));
    expect(r.save.data.unlocked).toBe(4);
    expect(r.server.data?.stars.normal).toEqual(pad([3, 2, 2, 0]));
    expect(r.replaced).toContain('merged');
  });

  it('chỉ server có thêm: máy được cập nhật, KHÔNG đẩy thừa lên', async () => {
    r.server.data = { ...defaultSave(), unlocked: 5, nightmareUnlocked: true };
    r.server.data.stars.easy = pad([3, 3, 3, 3]);
    await r.sync.attach('a@x.vn');
    expect(r.save.data.unlocked).toBe(5);
    expect(r.save.data.stars.easy).toEqual(pad([3, 3, 3, 3]));
    expect(r.server.puts).toBe(0);
  });

  it('tuỳ chọn: Khách chưa đổi → theo server; Khách vừa đổi → thắng', async () => {
    r.server.data = { ...defaultSave(), muted: true, difficulty: 'easy' };
    await r.sync.attach('a@x.vn');
    expect(r.save.data.muted).toBe(true);
    expect(r.save.data.difficulty).toBe('easy');

    const r2 = makeRig();
    r2.server.data = { ...defaultSave(), muted: true };
    r2.save.setMuted(false); // người chơi chủ động đổi ở máy này
    await r2.sync.attach('a@x.vn');
    expect(r2.save.data.muted).toBe(false);
    expect(r2.server.data?.muted).toBe(false);
  });

  it('đăng nhập hai lần liên tiếp không đếm đôi / không đổi gì (T6)', async () => {
    r.save.recordAttempt(1, 'normal');
    r.save.recordAttempt(1, 'normal');
    await r.sync.attach('a@x.vn');
    const first = JSON.stringify(r.server.data);
    r.sync.detach();
    await r.sync.attach('a@x.vn');
    expect(JSON.stringify(r.server.data)).toBe(first);
    expect(r.save.data.attempts.normal[0]).toBe(2);
  });
});

describe('đẩy lên: gom lô, giãn cách, không chặn chơi', () => {
  it('nhiều thay đổi liên tiếp chỉ thành MỘT lần PUT sau debounce', async () => {
    await r.sync.attach('a@x.vn');
    await r.clock.advance(T.minIntervalMs); // lần đẩy lúc đăng nhập đã xa
    const base = r.server.puts;
    r.save.recordWin(1, 'normal', 1);
    r.save.recordWin(2, 'normal', 2);
    r.save.setDifficulty('normal');
    await r.clock.advance(T.debounceMs - 1);
    expect(r.server.puts).toBe(base);
    await r.clock.advance(2);
    expect(r.server.puts).toBe(base + 1);
    expect(r.server.data?.stars.normal.slice(0, 2)).toEqual([1, 2]);
  });

  it('hai lần đẩy cách nhau ít nhất minIntervalMs', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 1);
    await r.clock.advance(T.debounceMs + 1);
    const afterFirst = r.server.puts;
    r.save.recordWin(2, 'normal', 1);
    await r.clock.advance(T.debounceMs + 1);
    expect(r.server.puts).toBe(afterFirst); // chưa đủ 30 s
    await r.clock.advance(T.minIntervalMs);
    expect(r.server.puts).toBe(afterFirst + 1);
  });

  it('flush() đẩy ngay (ẩn tab / đóng trang)', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 3);
    await r.sync.flush();
    expect(r.server.data?.stars.normal[0]).toBe(3);
  });

  it('thay đổi xảy ra giữa lúc đang gửi không bị mất', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 1);
    const origPut = r.server.putProgress.bind(r.server);
    let injected = false;
    r.server.putProgress = async (req: PutProgressRequest) => {
      const res = await origPut(req);
      if (!injected) {
        injected = true;
        r.save.recordWin(2, 'normal', 3); // người chơi thắng thêm trong lúc request bay
      }
      return res;
    };
    await r.sync.flush();
    expect(r.save.data.stars.normal.slice(0, 2)).toEqual([1, 3]); // bản gộp không làm mất màn mới
    await r.clock.advance(T.minIntervalMs + T.debounceMs);
    expect(r.server.data?.stars.normal.slice(0, 2)).toEqual([1, 3]);
  });
});

describe('mất mạng / lỗi máy chủ: chơi tiếp bình thường, thử lại sau', () => {
  it('PUT lỗi → trạng thái offline, tiến trình trên máy nguyên vẹn; có mạng lại thì tự đẩy', async () => {
    await r.sync.attach('a@x.vn');
    r.server.failNext = 1;
    r.save.recordWin(1, 'normal', 3);
    await r.sync.flush();
    expect(r.sync.currentStatus).toBe('offline');
    expect(r.save.data.stars.normal[0]).toBe(3);
    expect(r.server.data?.stars.normal[0]).toBe(0);
    await r.clock.advance(T.retryBaseMs + 1);
    expect(r.server.data?.stars.normal[0]).toBe(3);
    expect(r.sync.currentStatus).toBe('synced');
  });

  it('lỗi lặp lại: thời gian chờ gấp đôi, có trần', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 1);
    r.server.failNext = 99;
    await r.sync.flush(); // lỗi 1 → chờ base
    const g0 = r.server.puts;
    await r.clock.advance(T.retryBaseMs - 1);
    expect(r.server.failNext).toBe(98);
    await r.clock.advance(2); // thử lần 2 → chờ 2x base
    expect(r.server.failNext).toBe(97);
    await r.clock.advance(T.retryBaseMs); // chưa tới 2x
    expect(r.server.failNext).toBe(97);
    await r.clock.advance(T.retryBaseMs + 1);
    expect(r.server.failNext).toBe(96);
    expect(r.server.puts).toBe(g0);
  });

  it('mở game khi mất mạng rồi có mạng: kéo/hợp nhất thử lại, không mất tiến trình máy', async () => {
    r.save.recordWin(1, 'normal', 2);
    r.server.failNext = 1;
    await r.sync.attach('a@x.vn');
    expect(r.sync.currentStatus).toBe('offline');
    await r.clock.advance(T.retryBaseMs + 1);
    expect(r.server.data?.stars.normal[0]).toBe(2);
  });

  it('cờ "chưa đẩy" còn sau khi đóng trình duyệt: lần mở sau tự đẩy', async () => {
    await r.sync.attach('a@x.vn');
    r.server.failNext = 1;
    r.save.recordWin(1, 'normal', 3);
    await r.sync.flush();
    // "đóng trình duyệt": dựng lại mọi thứ từ cùng kho lưu
    const r2 = makeRig(r.server, r.storage);
    expect(r2.save.data.stars.normal[0]).toBe(3);
    await r2.sync.attach('a@x.vn');
    expect(r.server.data?.stars.normal[0]).toBe(3);
  });

  it('phiên hết hạn (401) → báo sessionExpired, không thử lại vô ích', async () => {
    await r.sync.attach('a@x.vn');
    r.server.loggedIn = false;
    r.save.recordWin(1, 'normal', 1);
    await r.sync.flush();
    expect(r.expired).toBe(1);
    expect(r.clock.pending).toBe(0);
  });
});

describe('xoá tiến trình và epoch (T4)', () => {
  it('xoá trên máy → xoá cả trên server, epoch tăng, tuỳ chọn giữ', async () => {
    r.save.recordWin(1, 'normal', 3);
    r.save.setMuted(true);
    await r.sync.attach('a@x.vn');
    r.save.reset();
    await settle();
    expect(r.server.resets).toBe(1);
    expect(r.server.epoch).toBe(1);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
    expect(r.server.data?.muted).toBe(true);
    // không bị hồi sinh ở lần đồng bộ sau
    await r.sync.flush();
    r.sync.detach();
    await r.sync.attach('a@x.vn');
    expect(r.save.data.stars.normal).toEqual(ZEROS);
  });

  it('xoá khi mất mạng: giữ lệnh xoá, thử lại; trong lúc chờ không đẩy dữ liệu cũ', async () => {
    r.save.recordWin(1, 'normal', 3);
    await r.sync.attach('a@x.vn');
    r.server.failNext = 1;
    r.save.reset();
    await settle();
    expect(r.server.epoch).toBe(0);
    expect(r.server.puts).toBe(1); // chỉ lần đẩy lúc đăng nhập
    await r.clock.advance(T.retryBaseMs + 1);
    expect(r.server.epoch).toBe(1);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
  });

  it('thiết bị khác đã xoá: PUT bị 409 → máy này nhận bản server, KHÔNG hồi sinh dữ liệu cũ', async () => {
    r.save.recordWin(1, 'normal', 3);
    await r.sync.attach('a@x.vn');
    r.server.otherDeviceResets();
    r.save.recordWin(2, 'normal', 1);
    await r.sync.flush();
    expect(r.save.data.stars.normal).toEqual(ZEROS);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
    expect(r.replaced).toContain('remote-reset');
  });

  it('mở game sau khi thiết bị khác đã xoá: nhận bản server, bỏ dữ liệu cũ trên máy', async () => {
    r.save.recordWin(1, 'normal', 3);
    await r.sync.attach('a@x.vn');
    r.server.otherDeviceResets();
    const r2 = makeRig(r.server, r.storage);
    await r2.sync.attach('a@x.vn');
    expect(r2.save.data.stars.normal).toEqual(ZEROS);
    expect(r2.replaced).toContain('remote-reset');
  });
});

describe('Khách và tách tài khoản', () => {
  it('thay đổi khi chưa đăng nhập không gọi server, nhưng nhớ để lần đăng nhập sau gộp', async () => {
    r.save.recordWin(1, 'normal', 2);
    await r.clock.advance(T.minIntervalMs * 2);
    expect(r.server.puts).toBe(0);
    expect(r.clock.pending).toBe(0);
  });

  it('detach: dừng hẹn giờ, xoá cờ; thay đổi sau đó không đẩy', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 1);
    r.sync.detach();
    expect(r.clock.pending).toBe(0);
    await r.clock.advance(T.minIntervalMs * 3);
    expect(r.server.puts).toBe(1);
    expect(r.sync.currentStatus).toBe('idle');
  });
});

describe('reset/đăng xuất khi đang có lượt đồng bộ chạy dở (M3)', () => {
  it('bấm "Xoá tiến trình" lúc PUT đang bay: phản hồi PUT cũ KHÔNG làm tiến trình cũ hồi sinh; server và máy cùng về trống', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 3);
    r.save.recordWin(2, 'normal', 3);
    const putsBefore = r.server.puts;
    r.server.holdPuts(); // mạng chậm: PUT đã tới server nhưng phản hồi chưa về
    const flushing = r.sync.flush();
    await settle();
    expect(r.server.puts).toBe(putsBefore + 1);

    r.save.reset(); // người chơi bấm Xoá tiến trình ngay lúc đó
    r.server.releasePuts();
    await flushing;
    await settle();

    expect(r.save.data.stars.normal).toEqual(ZEROS);
    expect(r.save.data.unlocked).toBe(1);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
    expect(r.server.epoch).toBe(1);
    // lần đẩy kế tiếp cũng không gộp ngược tiến trình cũ lên server
    await r.clock.advance(T.minIntervalMs * 3);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
  });

  it('bấm "Xoá tiến trình" lúc đang kéo (GET): bản server cũ không được trộn vào máy', async () => {
    r.server.data = { ...defaultSave(), unlocked: 3 };
    r.server.data.stars.normal = pad([3, 2, 0, 0]);
    const attaching = r.sync.attach('a@x.vn');
    r.save.reset(); // trước khi GET kịp trả về
    await attaching;
    await settle();
    expect(r.save.data.stars.normal).toEqual(ZEROS);
    expect(r.server.data?.stars.normal).toEqual(ZEROS);
  });

  it('flush chờ lượt đang chạy xong rồi chạy tiếp phần phát sinh, không thoát sớm', async () => {
    await r.sync.attach('a@x.vn');
    r.save.recordWin(1, 'normal', 1);
    r.server.holdPuts();
    const first = r.sync.flush();
    await settle();
    r.save.recordWin(2, 'normal', 2); // đổi thêm lúc PUT đầu còn bay
    let secondDone = false;
    const second = r.sync.flush().then(() => { secondDone = true; });
    await settle();
    expect(secondDone).toBe(false); // phải chờ lượt đang chạy
    r.server.releasePuts();
    await Promise.all([first, second]);
    expect(r.server.data?.stars.normal.slice(0, 2)).toEqual([1, 2]);
    expect(r.sync.hasUnsynced).toBe(false);
  });
});
