import { describe, expect, it } from 'vitest';
import { ApiError } from '../src/core/account-api';
import { ForeignProgressChoice, createAccountSession } from '../src/core/account-session';
import { SaveStore } from '../src/core/save';
import { SyncStateStore } from '../src/core/sync-state';
import { FakeClock, FakeServer, MemStorage, settle } from './support/sync-fakes';

function makeRig(foreignChoice: ForeignProgressChoice = 'merge') {
  const server = new FakeServer();
  const storage = new MemStorage();
  const save = new SaveStore(storage);
  const log = { changed: 0, replaced: [] as string[], notices: [] as string[], asked: [] as string[], choice: foreignChoice };
  const clock = new FakeClock();
  const { session } = createAccountSession({
    api: server, save, stateStore: new SyncStateStore(storage), clock,
    hooks: {
      changed: () => { log.changed += 1; },
      progressReplaced: (r) => log.replaced.push(r),
      notice: (m) => log.notices.push(m),
      askForeignProgress: async (previous) => {
        log.asked.push(previous);
        return log.choice;
      },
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
    expect(session.state).toEqual({ kind: 'user', email: 'moi@x.vn', username: null });
    expect(server.data?.stars.normal[0]).toBe(3);
  });

  it('đăng ký có tên đăng nhập rồi đăng nhập bằng tên HOẶC email; chủ bản lưu vẫn là email', async () => {
    const { session, save, server } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du', 'Nguoi_A');
    expect(session.state).toEqual({ kind: 'user', email: 'a@x.vn', username: 'nguoi_a' });
    save.recordWin(1, 'normal', 3);
    expect(await session.logout(true)).toBe('done');
    expect(await session.login('nguoi_a', 'mat-khau-dai-du')).toBe('entered');
    expect(session.state).toMatchObject({ email: 'a@x.vn', username: 'nguoi_a' });
    expect(await session.logout(true)).toBe('done');
    expect(await session.login('a@x.vn', 'mat-khau-dai-du')).toBe('entered');
    expect(server.data?.stars.normal[0]).toBe(3);
  });

  it('tài khoản cũ chưa có tên: đặt tên sau, trạng thái cập nhật; tên trùng → ApiError, trạng thái giữ nguyên', async () => {
    const { session, server, log } = makeRig();
    server.usernames.set('da.co', 'khac@x.vn');
    await session.register('cu@x.vn', 'mat-khau-dai-du');
    expect(session.state).toMatchObject({ username: null });
    await expect(session.setUsername('da.co')).rejects.toMatchObject({ code: 'username_taken' });
    expect(session.state).toMatchObject({ username: null });
    const changedBefore = log.changed;
    await session.setUsername('Ten.Moi');
    expect(session.state).toMatchObject({ email: 'cu@x.vn', username: 'ten.moi' });
    expect(log.changed).toBe(changedBefore + 1);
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
        hooks: { changed: () => undefined, progressReplaced: () => undefined, notice: () => undefined, askForeignProgress: async () => 'merge' },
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
    expect(await session.logout(true)).toBe('done');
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
    expect(save.data.stars.normal.every((s) => s === 0)).toBe(true);
    expect(save.data.unlocked).toBe(1);
    expect(server.data?.stars.normal[0]).toBe(3);
    expect(server.epoch).toBe(0);
    expect(log.replaced).toContain('merged');
    // Khách chơi tiếp rồi đăng nhập lại: nhận lại tiến trình từ server
    await session.login('a@x.vn', 'mat-khau-dai-du');
    expect(save.data.stars.normal[0]).toBe(3);
  });

  it('đăng xuất khi mất mạng: KHÔNG giả vờ đã thoát, phiên giữ nguyên, bản trên máy không đổi (M2)', async () => {
    const { session, server, save } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    save.recordWin(1, 'normal', 3);
    await session.flush();
    server.failNext = 1; // api.logout lỗi
    expect(await session.logout(true)).toBe('server-unreachable');
    expect(session.state).toEqual({ kind: 'user', email: 'a@x.vn', username: null });
    expect(server.loggedIn).toBe(true);
    expect(save.data.stars.normal[0]).toBe(3);
    // có mạng lại: đăng xuất được
    expect(await session.logout(true)).toBe('done');
    expect(server.loggedIn).toBe(false);
    expect(session.state.kind).toBe('guest');
  });

  it('xoá khỏi máy khi còn thay đổi chưa lên server: bị chặn, không mất sao đã thắng (M2)', async () => {
    const { session, server, save } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    server.failNext = 3; // offline: lần đẩy trước khi đăng xuất cũng lỗi
    save.recordWin(3, 'normal', 3);
    expect(await session.logout(false)).toBe('blocked-unsynced');
    expect(session.state.kind).toBe('user');
    expect(server.loggedIn).toBe(true);
    expect(save.data.stars.normal[2]).toBe(3);
    expect(server.data?.stars.normal[2] ?? 0).toBe(0);
  });

  it('xoá khỏi máy khi đã đẩy xong thì được; phiên hết hạn lúc đăng xuất vẫn coi là đã thoát', async () => {
    const { session, server, save } = makeRig();
    await session.register('a@x.vn', 'mat-khau-dai-du');
    save.recordWin(1, 'normal', 2);
    server.loggedIn = false; // phiên đã hết hạn: flush gặp 401 → về Khách ngay, logout sau đó là no-op hợp lệ
    expect(await session.logout(true)).toBe('done');
    expect(session.state.kind).toBe('guest');
  });

  it('restore: có phiên → vào thẳng trạng thái đã đăng nhập; không phiên hoặc mất mạng → Khách', async () => {
    const { session, server } = makeRig();
    server.user = 'a@x.vn';
    server.loggedIn = true;
    await session.restore();
    expect(session.state).toEqual({ kind: 'user', email: 'a@x.vn', username: null });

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
    expect(server.data?.stars.normal.every((s) => s === 0)).toBe(true);
  });

  describe('dữ liệu của tài khoản khác trên cùng trình duyệt (M4)', () => {
    const asUserA = async (r: ReturnType<typeof makeRig>) => {
      r.server.accounts.set('a@x.vn', 'mat-khau-dai-du');
      r.server.accounts.set('b@x.vn', 'mat-khau-dai-du');
      await r.session.login('a@x.vn', 'mat-khau-dai-du');
      r.save.recordWin(1, 'normal', 3);
      r.save.recordWin(2, 'normal', 3);
      expect(await r.session.logout(true)).toBe('done'); // A giữ bản trên máy
      r.server.switchAccount(null); // B là tài khoản trống trên server
    };

    it('B đăng nhập: được HỎI, không tự gộp; chọn bỏ → máy dùng bản của B, dữ liệu A không lên server của B', async () => {
      const r = makeRig('discard');
      await asUserA(r);
      expect(await r.session.login('b@x.vn', 'mat-khau-dai-du')).toBe('entered');
      expect(r.log.asked).toHaveLength(1);
      expect(r.save.data.stars.normal.every((s) => s === 0)).toBe(true);
      expect(r.save.data.unlocked).toBe(1);
      expect((r.server.data?.stars.normal ?? []).every((s) => s === 0)).toBe(true);
      expect(r.log.replaced).toContain('merged');
    });

    it('chọn gộp → tiến trình của A vào tài khoản B (có chủ ý)', async () => {
      const r = makeRig('merge');
      await asUserA(r);
      await r.session.login('b@x.vn', 'mat-khau-dai-du');
      expect(r.log.asked).toHaveLength(1);
      expect(r.server.data?.stars.normal.slice(0, 2)).toEqual([3, 3]);
    });

    it('chọn không đăng nhập (hoặc Esc) → vẫn là Khách, phiên vừa mở bị thu hồi, máy giữ nguyên bản của A', async () => {
      const r = makeRig('cancel');
      await asUserA(r);
      expect(await r.session.login('b@x.vn', 'mat-khau-dai-du')).toBe('cancelled');
      expect(r.session.state.kind).toBe('guest');
      expect(r.server.loggedIn).toBe(false);
      expect(r.save.data.stars.normal.slice(0, 2)).toEqual([3, 3]);
    });

    it('cùng tài khoản A đăng nhập lại: không hỏi; dữ liệu Khách (chưa thuộc ai) cũng không hỏi', async () => {
      const r = makeRig('cancel');
      await asUserA(r);
      r.server.switchAccount(r.server.data, 0);
      expect(await r.session.login('a@x.vn', 'mat-khau-dai-du')).toBe('entered');
      expect(r.log.asked).toHaveLength(0);

      const g = makeRig('cancel');
      g.save.recordWin(1, 'normal', 2); // Khách chơi trước khi có tài khoản
      await g.session.register('moi@x.vn', 'mat-khau-dai-du');
      expect(g.log.asked).toHaveLength(0);
      expect(g.server.data?.stars.normal[0]).toBe(2);
    });

    it('đăng xuất xoá sạch máy → máy là của Khách: người khác đăng nhập không bị hỏi', async () => {
      const r = makeRig('cancel');
      r.server.accounts.set('a@x.vn', 'mat-khau-dai-du');
      r.server.accounts.set('b@x.vn', 'mat-khau-dai-du');
      await r.session.login('a@x.vn', 'mat-khau-dai-du');
      expect(await r.session.logout(false)).toBe('done');
      expect(await r.session.login('b@x.vn', 'mat-khau-dai-du')).toBe('entered');
      expect(r.log.asked).toHaveLength(0);
    });

    it('đăng xuất giữ máy KHÔNG làm mất epoch: reset ở máy khác rồi A đăng nhập lại thì dữ liệu cũ không hồi sinh (M4b)', async () => {
      const r = makeRig();
      r.server.accounts.set('a@x.vn', 'mat-khau-dai-du');
      await r.session.login('a@x.vn', 'mat-khau-dai-du');
      r.save.recordWin(1, 'normal', 3);
      await r.session.flush();
      expect(await r.session.logout(true)).toBe('done');
      r.server.otherDeviceResets(); // A xoá tiến trình ở máy khác (epoch tăng)
      await r.session.login('a@x.vn', 'mat-khau-dai-du');
      expect(r.save.data.stars.normal.every((s) => s === 0)).toBe(true);
      expect(r.server.data?.stars.normal.every((s) => s === 0)).toBe(true);
      expect(r.log.replaced).toContain('remote-reset');
    });
  });
});
