import { describe, expect, it } from 'vitest';
import { LossStreak } from '../src/game/loss-streak';
import { SAVE_KEY, SaveStore, StorageLike, defaultSave } from '../src/core/save';

function memoryStorage(): StorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
}

describe('Gợi ý Dễ sau 2 lần thua liền (V1-GPL-06)', () => {
  it('thua 1 lần chưa gợi ý, thua lần 2 cùng màn ở Thường thì gợi ý', () => {
    const s = new LossStreak();
    s.recordLoss(2, 'normal');
    expect(s.shouldSuggestEasy(2, 'normal')).toBe(false);
    s.recordLoss(2, 'normal');
    expect(s.shouldSuggestEasy(2, 'normal')).toBe(true);
  });

  it('thua màn khác, thắng, hoặc thua ở độ khó khác thì tính lại', () => {
    const s = new LossStreak();
    s.recordLoss(2, 'normal');
    s.recordLoss(3, 'normal');
    expect(s.shouldSuggestEasy(3, 'normal')).toBe(false);
    s.recordLoss(3, 'normal');
    expect(s.shouldSuggestEasy(3, 'normal')).toBe(true);
    s.reset();
    expect(s.shouldSuggestEasy(3, 'normal')).toBe(false);
    s.recordLoss(1, 'normal');
    s.recordLoss(1, 'nightmare');
    s.recordLoss(1, 'normal');
    expect(s.shouldSuggestEasy(1, 'normal')).toBe(false);
  });

  it('cờ đã gợi ý lưu trong save theo màn; xoá tiến trình đặt lại', () => {
    const st = memoryStorage();
    const a = new SaveStore(st);
    expect(a.data.easySuggested).toEqual(defaultSave().easySuggested);
    a.markEasySuggested(2);
    const b = new SaveStore(st);
    expect(b.data.easySuggested.slice(0, 4)).toEqual([false, true, false, false]);
    expect(b.data.easySuggested.slice(4).every((v) => !v)).toBe(true);
    b.reset();
    expect(b.data.easySuggested).toEqual(defaultSave().easySuggested);
    expect(st.map.has(SAVE_KEY)).toBe(true);
  });
});
