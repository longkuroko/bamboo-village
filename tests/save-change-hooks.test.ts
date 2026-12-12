import { describe, expect, it } from 'vitest';
import { guestStorage } from '../src/core/guest-storage';
import { SaveChange, SaveStore, defaultSave } from '../src/core/save';
import { MemStorage } from './support/sync-fakes';

function watch(): { st: SaveStore; seen: SaveChange[]; storage: MemStorage } {
  const storage = new MemStorage();
  const st = new SaveStore(storage);
  const seen: SaveChange[] = [];
  st.subscribe((c) => seen.push(c));
  return { st, seen, storage };
}

describe('SaveStore báo thay đổi cho đồng bộ', () => {
  it('thắng màn/đếm lượt/cờ đã xem → progress; tuỳ chọn → settings; xoá → reset', () => {
    const { st, seen } = watch();
    st.recordWin(1, 'normal', 2);
    st.recordAttempt(1, 'normal');
    st.setTutorialSeen();
    st.setMuted(true);
    st.setDifficulty('easy');
    st.setReducedEffects('on');
    st.reset();
    expect(seen).toEqual(['progress', 'progress', 'progress', 'settings', 'settings', 'settings', 'reset']);
  });

  it('replace() lưu nhưng KHÔNG báo (tránh vòng lặp đồng bộ)', () => {
    const { st, seen, storage } = watch();
    const next = { ...defaultSave(), unlocked: 3 };
    st.replace(next);
    expect(seen).toEqual([]);
    expect(st.data.unlocked).toBe(3);
    expect(new SaveStore(storage).data.unlocked).toBe(3);
  });
});

describe('guestStorage', () => {
  it('đổi cấu hình sang session chọn sessionStorage, local chọn localStorage; không có kho → null (game vẫn chạy)', () => {
    const g = globalThis as unknown as Record<string, unknown>;
    const fakeLocal = new MemStorage();
    const fakeSession = new MemStorage();
    const old = { l: g.localStorage, s: g.sessionStorage };
    g.localStorage = fakeLocal;
    g.sessionStorage = fakeSession;
    try {
      expect(guestStorage('local')).toBe(fakeLocal);
      expect(guestStorage('session')).toBe(fakeSession);
      g.sessionStorage = undefined;
      expect(guestStorage('session')).toBeNull();
    } finally {
      g.localStorage = old.l;
      g.sessionStorage = old.s;
    }
  });
});
