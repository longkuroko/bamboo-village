import { describe, expect, it } from 'vitest';
import { ENEMY_CARD_KEYS, SaveStore, defaultSave } from '../src/core/save';
import { ENEMY_INTROS } from '../src/data/enemy-intros';
import { unseenIntroKinds } from '../src/ui/enemy-card';

describe('Thẻ giới thiệu quái (V1-ENM-04)', () => {
  it('chỉ chọn loại có thẻ, chưa xem, không trùng, giữ thứ tự', () => {
    const seen = new Set(['wisp']);
    expect(unseenIntroKinds(['rat', 'wisp', 'rat', 'boss', 'snake', 'tiger'], (k) => seen.has(k))).toEqual(['rat', 'tiger']);
  });

  it('mọi loại có thẻ đều có nội dung; câu chuyện ≤ 20 từ, mẹo ≤ 15 từ', () => {
    const words = (s: string): number => s.trim().split(/\s+/).length;
    for (const k of ENEMY_CARD_KEYS) {
      expect(ENEMY_INTROS[k].name.length).toBeGreaterThan(0);
      expect(words(ENEMY_INTROS[k].story)).toBeLessThanOrEqual(20);
      expect(words(ENEMY_INTROS[k].tip)).toBeLessThanOrEqual(15);
    }
  });

  it('cờ đã xem lưu bền và được đặt lại cùng các cờ đã xem khác', () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const st = new SaveStore(store);
    expect(st.data.enemyCardsSeen).toEqual(defaultSave().enemyCardsSeen);
    st.setEnemyCardSeen('rat');
    expect(new SaveStore(store).data.enemyCardsSeen.rat).toBe(true);
    st.resetSeenFlags();
    expect(st.data.enemyCardsSeen.rat).toBe(false);
  });
});
