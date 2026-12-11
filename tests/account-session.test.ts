import { describe, expect, it } from 'vitest';
import { ApiError } from '../src/core/account-api';
import { createAccountSession } from '../src/core/account-session';
import { SaveStore } from '../src/core/save';
import { SyncStateStore } from '../src/core/sync-state';
import { FakeClock, FakeServer, MemStorage, settle } from './support/sync-fakes';

function makeRig() {
  const server = new FakeServer();
  const storage = new MemStorage();
  const save = new SaveStore(storage);
  const log = { changed: 0, replaced: [] as string[], notices: [] as string[] };
  const clock = new FakeClock();
  const { session } = createAccountSession({
    api: server, save, stateStore: new SyncStateStore(storage), clock,
    hooks: {
      changed: () => { log.changed += 1; },
      progressReplaced: (r) => log.replaced.push(r),
      notice: (m) => log.notices.push(m),
    },
  });
  return { server, storage, save, session, log, clock };
}

describe('AccountSession', () => {
  it('mặc định là Khách; chơi và lưu không cần gọi server', () => {
    const { session, save, server } = makeRig();
    save.recordWin(1, 'normal', 2);
    expect(session.state).toEqual({ kind: 'guest' });
    expect(server.puts + server.gets).toBe(0);
  });

  it('đăng ký → đã đăng nhập, tiến trình Khách trở thành khởi đầu trên server', async () => {
    const { session, save, server } = makeRig();
    save.recordWin(1, 'normal', 3);
    await session.register('moi@x.vn', 'mat-khau-dai-du');
    expect(session.state).toEqual({ kind: 'user', email: 'moi@x.vn' });
    expect(server.data?.stars.normal[0]).toBe(3);
  });

  it('đăng nhập sai → ném ApiError, vẫn là Khách', async () => {
    const { session } = makeRig();
    await expect(session.login('khong@x.vn', 'sai-mat-khau')).rejects.toBeInstanceOf(ApiError);
    expect(session.state.kind).toBe('guest');
  });

  it('kịch bản hai trình duyệt: A lưu, B (máy trống) đăng nhập và thấy màn đã mở khoá', async () => {
    const server = new FakeServer();
    server.accounts.set('a@x.vn', 'mat-khau-dai-du');
    const mk = () => {
      const storage = new MemStorage();
      const save = new SaveStore(storage);
      const clock = new FakeClock();
      const { session } = createAccountSession({
        api: server, save, stateStore: new SyncStateStore(storage), clock,
        hooks: { changed: () => undefined, progressReplaced: () => undefined, notice: () => undefined },
      });
      return { save, session, clock };
    };
    const A = mk();
    const B = mk();
    await A.session.login('a@x.vn', 'mat-khau-dai-du');
    A.save.recordWin(1, 'normal', 3);
    A.save.recordWin(2, 'normal', 2);
    await settle();
    await A.clock.advance(60_000); // tới lúc đẩy
    expect(server.data?.unlocked).toBe(3);

    await B.session.login('a@x.vn', 'mat-khau-dai-du');
    expect(B.save.data.unlocked).toBe(3);
    expect(B.save.data.stars.normal.slice(0, 2)).toEqual([3, 2]);
  });

  it('đăng xuất giữ bản trên máy: server không đổi, máy giữ tiến trình, về Khách', async () => {
    const { session, save, server } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    save.recordWin(1, 'normal', 3);
    await session.logout(true);
    expect(session.state.kind).toBe('guest');
    expect(save.data.stars.normal[0]).toBe(3);
    expect(server.data?.stars.normal[0]).toBe(3); // đã đẩy nốt trước khi rời
    expect(server.loggedIn).toBe(false);
  });

  it('đăng xuất xoá bản trên máy: máy về mặc định, server KHÔNG bị xoá', async () => {
    const { session, save, server, log } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    save.recordWin(1, 'normal', 3);
    await session.logout(false);
    expect(save.data.stars.normal).toEqual([0, 0, 0, 0]);
    expect(save.data.unlocked).toBe(1);
    expect(server.data?.stars.normal[0]).toBe(3);
    expect(server.epoch).toBe(0);
    expect(log.replaced).toContain('merged');
    // Khách chơi tiếp rồi đăng nhập lại: nhận lại tiến trình từ server
    await session.login('a@x.vn', 'mat-khau-dai-du');
    expect(save.data.stars.normal[0]).toBe(3);
  });

  it('đăng xuất khi mất mạng vẫn thoát phía máy', async () => {
    const { session, server } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    server.failNext = 3;
    await session.logout(true);
    expect(session.state.kind).toBe('guest');
  });

  it('restore: có phiên → vào thẳng trạng thái đã đăng nhập; không phiên hoặc mất mạng → Khách', async () => {
    const { session, server } = makeRig();
    server.user = 'a@x.vn';
    server.loggedIn = true;
    await session.restore();
    expect(session.state).toEqual({ kind: 'user', email: 'a@x.vn' });

    const r2 = makeRig();
    r2.server.failNext = 1;
    await r2.session.restore();
    expect(r2.session.state.kind).toBe('guest');
  });

  it('phiên hết hạn giữa chừng → về Khách, giữ tiến trình, có thông báo', async () => {
    const { session, save, server, log, clock } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    server.loggedIn = false;
    save.recordWin(1, 'normal', 2);
    await clock.advance(120_000);
    expect(session.state.kind).toBe('guest');
    expect(save.data.stars.normal[0]).toBe(2);
    expect(log.notices.join(' ')).toContain('hết hạn');
  });

  it('"Xoá tiến trình" khi đã đăng nhập xoá cả trên server; khi là Khách chỉ xoá trên máy', async () => {
    const { session, save, server } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    save.recordWin(1, 'normal', 3);
    await session.logout(true);
    save.reset(); // Khách
    await settle();
    expect(server.resets).toBe(0);
    expect(server.data?.stars.normal[0]).toBe(3);

    await session.login('a@x.vn', 'mat-khau-dai-du');
    save.reset(); // đã đăng nhập
    await settle();
    expect(server.resets).toBe(1);
    expect(server.data?.stars.normal).toEqual([0, 0, 0, 0]);
  });
});
