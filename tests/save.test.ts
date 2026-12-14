import { describe, expect, it } from 'vitest';
import {
  LEVEL_COUNT, SAVE_KEY, SAVE_KEY_V1, SaveStore, StorageLike, defaultSave,
} from '../src/core/save';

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

function withV1(v1: unknown): MemStorage {
  const m = new MemStorage();
  m.setItem(SAVE_KEY_V1, typeof v1 === 'string' ? v1 : JSON.stringify(v1));
  return m;
}

function withV2(v2: unknown): MemStorage {
  const m = new MemStorage();
  m.setItem(SAVE_KEY, typeof v2 === 'string' ? v2 : JSON.stringify(v2));
  return m;
}

describe('Chuyển save v1 → v2 (V1-SAVE-02)', () => {
  it('mới tinh: không có save nào → mặc định', () => {
    const st = new SaveStore(new MemStorage());
    expect(st.source).toBe('default');
    expect(st.data).toEqual(defaultSave());
  });

  it('qua Màn 1', () => {
    const m = withV1({ unlocked: 2, stars: [3, 0, 0], muted: false, tutorialSeen: true });
    const st = new SaveStore(m);
    expect(st.source).toBe('v1');
    expect(st.data.unlocked).toBe(2);
    expect(st.data.stars.normal).toEqual(pad([3, 0, 0, 0]));
    expect(st.data.stars.easy).toEqual(pad([]));
    expect(st.data.stars.nightmare).toEqual(pad([]));
    expect(st.data.tutorialSeen).toBe(true);
    expect(st.data.difficulty).toBeNull();
    expect(st.data.nightmareUnlocked).toBe(false);
  });

  it('qua Màn 2: mở Màn 3 mới', () => {
    const st = new SaveStore(withV1({ unlocked: 3, stars: [3, 2, 0], muted: true, tutorialSeen: true }));
    expect(st.data.unlocked).toBe(3);
    expect(st.data.stars.normal).toEqual(pad([3, 2, 0, 0]));
    expect(st.data.muted).toBe(true);
  });

  it('đã thắng Gò đình 2★ → sao chuyển sang Màn 4, mở Màn 4, Ác mộng vẫn khoá', () => {
    const st = new SaveStore(withV1({ unlocked: 3, stars: [3, 3, 2], muted: false, tutorialSeen: true }));
    expect(st.data.unlocked).toBe(4);
    expect(st.data.stars.normal).toEqual(pad([3, 3, 0, 2]));
    expect(st.data.nightmareUnlocked).toBe(false);
    expect(Object.values(st.data.storySeen).every((v) => v === false)).toBe(true);
  });

  it('ghi v2 ngay và không xoá key v1', () => {
    const v1 = { unlocked: 2, stars: [1, 0, 0], muted: false, tutorialSeen: false };
    const m = withV1(v1);
    new SaveStore(m);
    expect(JSON.parse(m.getItem(SAVE_KEY)!).version).toBe(2);
    expect(JSON.parse(m.getItem(SAVE_KEY_V1)!)).toEqual(v1);
    // lần nạp sau đọc từ v2
    expect(new SaveStore(m).source).toBe('v2');
  });

  it('có v2 hợp lệ → bỏ qua v1', () => {
    const m = withV1({ unlocked: 3, stars: [3, 3, 3], muted: false, tutorialSeen: true });
    m.setItem(SAVE_KEY, JSON.stringify({ ...defaultSave(), unlocked: 2 }));
    const st = new SaveStore(m);
    expect(st.source).toBe('v2');
    expect(st.data.unlocked).toBe(2);
    expect(st.data.stars.normal).toEqual(pad([]));
  });
});

describe('Save hỏng (V1-SAVE-03)', () => {
  const bad: [string, unknown][] = [
    ['chuỗi "abc"', 'abc'],
    ['mảng', '[1,2,3]'],
    ['sai version', { ...defaultSave(), version: 3 }],
    ['màn mở vượt trần', { ...defaultSave(), unlocked: LEVEL_COUNT + 1 }],
    ['màn mở 0', { ...defaultSave(), unlocked: 0 }],
    ['sao 4', { ...defaultSave(), stars: { ...defaultSave().stars, normal: [4, 0, 0, 0] } }],
    ['sao thiếu màn', { ...defaultSave(), stars: { ...defaultSave().stars, easy: [1, 1, 1] } }],
    ['độ khó lạ', { ...defaultSave(), difficulty: 'hard' }],
    ['tắt tiếng không phải boolean', { ...defaultSave(), muted: 'yes' }],
  ];
  for (const [name, raw] of bad) {
    it(`v2 hỏng (${name}) → mặc định, không ném lỗi`, () => {
      const st = new SaveStore(withV2(raw));
      expect(st.data).toEqual(defaultSave());
    });
  }

  it('v1 hỏng và không có v2 → mặc định', () => {
    expect(new SaveStore(withV1('{"unlocked": 9}')).data).toEqual(defaultSave());
    expect(new SaveStore(withV1('xyz')).data).toEqual(defaultSave());
  });

  it('kho lưu ném lỗi (iframe chặn) → vẫn chạy với mặc định', () => {
    const throwing: StorageLike = {
      getItem: () => { throw new Error('SecurityError'); },
      setItem: () => { throw new Error('SecurityError'); },
    };
    const st = new SaveStore(throwing);
    expect(st.data).toEqual(defaultSave());
    expect(() => st.recordWin(1, 'normal', 3)).not.toThrow();
    expect(new SaveStore(null).data).toEqual(defaultSave());
  });

  it('v2 thiếu trường (bản trước tạo) → trường thiếu nhận mặc định, dữ liệu còn lại giữ nguyên', () => {
    const partial = {
      version: 2,
      unlocked: 3,
      stars: { normal: [3, 2, 0, 0] },
      muted: true,
      // thiếu: difficulty, nightmareUnlocked, tutorialSeen, storySeen, hintsSeen, attempts, stars.easy/nightmare
      storySeen: { intro: true },
      unknownFutureField: { a: 1 },
    };
    const st = new SaveStore(withV2(partial));
    expect(st.source).toBe('v2');
    expect(st.data.unlocked).toBe(3);
    expect(st.data.stars.normal).toEqual(pad([3, 2, 0, 0]));
    expect(st.data.stars.easy).toEqual(pad([]));
    expect(st.data.muted).toBe(true);
    expect(st.data.difficulty).toBeNull();
    expect(st.data.storySeen.intro).toBe(true);
    expect(st.data.storySeen.level1).toBe(false);
    expect(st.data.hintsSeen).toEqual({ trau: false, boss: false });
    expect(st.data.attempts.normal).toEqual(pad([]));
    expect('unknownFutureField' in st.data).toBe(false);
  });
});

describe('Sao theo độ khó, mở khoá (V1-DIFF-05, 06)', () => {
  it('sao tốt nhất lưu riêng theo màn × độ khó', () => {
    const st = new SaveStore(new MemStorage());
    st.recordWin(1, 'easy', 3);
    expect(st.data.stars.easy[0]).toBe(3);
    expect(st.data.stars.normal[0]).toBe(0);
    st.recordWin(1, 'normal', 1);
    st.recordWin(1, 'normal', 2);
    st.recordWin(1, 'normal', 1);
    expect(st.data.stars.normal[0]).toBe(2);
    expect(st.data.stars.easy[0]).toBe(3);
  });

  it('thắng màn N ở bất kỳ độ khó → mở N+1 chung', () => {
    const st = new SaveStore(new MemStorage());
    expect(st.recordWin(1, 'easy', 1).unlockedLevel).toBe(2);
    expect(st.data.unlocked).toBe(2);
    expect(st.recordWin(1, 'normal', 3).unlockedLevel).toBeNull();
  });

  it('Ác mộng mở khi thắng Màn 4 ở Thường, không mở khi thắng ở Dễ', () => {
    const st = new SaveStore(new MemStorage());
    st.unlockAll();
    expect(st.recordWin(4, 'easy', 3).unlockedNightmare).toBe(false);
    expect(st.data.nightmareUnlocked).toBe(false);
    expect(st.recordWin(4, 'normal', 1).unlockedNightmare).toBe(true);
    expect(st.data.nightmareUnlocked).toBe(true);
  });

  it('Xoá tiến trình: mất sao mọi độ khó, cờ đã xem, độ khó; Ác mộng khoá lại; giữ tắt tiếng', () => {
    const m = new MemStorage();
    const st = new SaveStore(m);
    st.setMuted(true);
    st.setDifficulty('easy');
    st.unlockAll();
    st.recordWin(4, 'normal', 3);
    st.setStorySeen('intro');
    st.reset();
    expect(st.data).toEqual({ ...defaultSave(), muted: true });
    expect(new SaveStore(m).data).toEqual({ ...defaultSave(), muted: true });
  });

  it('đếm số lần bắt đầu theo màn × độ khó', () => {
    const st = new SaveStore(new MemStorage());
    expect(st.recordAttempt(2, 'normal')).toBe(1);
    expect(st.recordAttempt(2, 'normal')).toBe(2);
    expect(st.recordAttempt(2, 'easy')).toBe(1);
  });
});
