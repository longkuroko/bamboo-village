import { describe, expect, it } from 'vitest';
import { LEVEL_COUNT, SAVE_KEY, SAVE_KEY_V1, SaveStore, StorageLike } from '../src/core/save';

const pad = (a: number[]): number[] => [...a, ...new Array<number>(LEVEL_COUNT - a.length).fill(0)];

class MemStorage implements StorageLike {
  map = new Map<string, string>();
  getItem(k: string): string | null {
    return this.map.has(k) ? this.map.get(k)! : null;
  }
  setItem(k: string, v: string): void {
    this.map.set(k, v);
  }
}

/** Đúng định dạng bản MVP ghi (tag mvp-demo): { unlocked, stars[3], muted, tutorialSeen }. */
const mvpSave = (unlocked: number, stars: number[], muted = false, tutorialSeen = true): string =>
  JSON.stringify({ unlocked, stars, muted, tutorialSeen });

describe('Người chơi MVP lên v1.0 giữ tiến trình (V1-SAVE-02, đầu-cuối)', () => {
  it('chuyển rồi chơi tiếp: ghi v2, không động vào key v1, tải lại vẫn đúng', () => {
    const m = new MemStorage();
    const v1 = mvpSave(3, [3, 2, 0], true);
    m.setItem(SAVE_KEY_V1, v1);

    const a = new SaveStore(m);
    expect(a.source).toBe('v1');
    expect(a.data.stars.normal).toEqual(pad([3, 2, 0, 0]));
    expect(a.data.unlocked).toBe(3);
    expect(a.data.muted).toBe(true);
    expect(a.data.tutorialSeen).toBe(true);
    expect(m.getItem(SAVE_KEY)).not.toBeNull();

    // thắng Màn 3 mới ở Dễ → mở Màn 4, sao Thường không đổi
    const res = a.recordWin(3, 'easy', 2);
    expect(res.unlockedLevel).toBe(4);
    expect(m.getItem(SAVE_KEY_V1)).toBe(v1);

    const b = new SaveStore(m);
    expect(b.source).toBe('v2');
    expect(b.data.unlocked).toBe(4);
    expect(b.data.stars.easy).toEqual(pad([0, 0, 2, 0]));
    expect(b.data.stars.normal).toEqual(pad([3, 2, 0, 0]));
  });

  it('v2 đã có thì v1 (cũ hơn hay bị sửa) không bao giờ đè lại', () => {
    const m = new MemStorage();
    m.setItem(SAVE_KEY_V1, mvpSave(2, [1, 0, 0]));
    new SaveStore(m).recordWin(2, 'normal', 3);
    m.setItem(SAVE_KEY_V1, mvpSave(1, [0, 0, 0]));
    const again = new SaveStore(m);
    expect(again.source).toBe('v2');
    expect(again.data.stars.normal[1]).toBe(3);
    expect(again.data.unlocked).toBe(3);
  });

  it('"Xoá tiến trình" xong tải lại: tiến trình v1 không sống lại, giữ tắt tiếng', () => {
    const m = new MemStorage();
    m.setItem(SAVE_KEY_V1, mvpSave(3, [3, 3, 3], true));
    const a = new SaveStore(m);
    expect(a.data.unlocked).toBe(4);
    a.reset();
    const b = new SaveStore(m);
    expect(b.source).toBe('v2');
    expect(b.data.unlocked).toBe(1);
    expect(b.data.stars.normal).toEqual(pad([]));
    expect(b.data.muted).toBe(true);
    expect(b.data.difficulty).toBeNull();
  });

  it('đã thắng Gò đình (sao Màn 3 MVP ≥ 1) → Màn 4 mở nhưng Ác mộng vẫn khoá; thắng Màn 4 ở Thường mới mở', () => {
    const m = new MemStorage();
    m.setItem(SAVE_KEY_V1, mvpSave(3, [3, 3, 1]));
    const s = new SaveStore(m);
    expect(s.data.unlocked).toBe(4);
    expect(s.data.stars.normal).toEqual(pad([3, 3, 0, 1]));
    expect(s.data.nightmareUnlocked).toBe(false);
    expect(s.recordWin(4, 'easy', 3).unlockedNightmare).toBe(false);
    expect(s.recordWin(4, 'normal', 1).unlockedNightmare).toBe(true);
    expect(new SaveStore(m).data.nightmareUnlocked).toBe(true);
  });

  it('chưa vượt Màn 2 (unlocked 2, sao Màn 3 MVP = 0): Màn 3 mới và Màn 4 vẫn khoá', () => {
    const m = new MemStorage();
    m.setItem(SAVE_KEY_V1, mvpSave(2, [3, 0, 0]));
    const s = new SaveStore(m);
    expect(s.data.unlocked).toBe(2);
    expect(s.data.stars.normal).toEqual(pad([3, 0, 0, 0]));
  });

  it('kho lưu chặn ghi: vẫn chuyển được trong bộ nhớ ở mỗi lần mở, không ném lỗi', () => {
    const blocked: StorageLike = {
      getItem: (k) => (k === SAVE_KEY_V1 ? mvpSave(3, [3, 2, 0]) : null),
      setItem: () => { throw new Error('QuotaExceeded'); },
    };
    let s!: SaveStore;
    expect(() => { s = new SaveStore(blocked); }).not.toThrow();
    expect(s.data.stars.normal).toEqual(pad([3, 2, 0, 0]));
    expect(() => s.recordWin(3, 'normal', 1)).not.toThrow();
  });

  it('v1 sai kiểu (sao 4, unlocked 4, thiếu muted) → mặc định, không ném lỗi', () => {
    for (const bad of [
      mvpSave(4, [0, 0, 0]),
      mvpSave(1, [4, 0, 0]),
      JSON.stringify({ unlocked: 1, stars: [0, 0, 0], tutorialSeen: true }),
      '[]', 'null', '{',
    ]) {
      const m = new MemStorage();
      m.setItem(SAVE_KEY_V1, bad);
      const s = new SaveStore(m);
      expect(s.source).toBe('default');
      expect(s.data.unlocked).toBe(1);
    }
  });
});
