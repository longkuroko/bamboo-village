import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/core/progress-merge';
import { SAVE_KEY, SaveStore, StorageLike, defaultSave } from '../src/core/save';
import {
  JADE_EMPTY_MESSAGE,
  JADE_MESSAGES,
  JADE_SEAL_TOTAL,
  JADE_SHARD_PIECES,
  isJadeEligibleDifficulty,
  jadeMessageForCount,
} from '../src/data/jade-seal';
import { LEVELS } from '../src/data/levels';
import { Game } from '../src/game/game';

const makeMem = (): StorageLike => {
  const mem = new Map<string, string>();
  return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
};

describe('Ấn Ngọc Vực 16 vết nứt (3 sao từ Thường trở lên)', () => {
  it('có đủ 16 mảnh SVG và 16 thông điệp hợp lệ', () => {
    expect(JADE_SEAL_TOTAL).toBe(16);
    expect(JADE_SHARD_PIECES).toHaveLength(16);
    expect(new Set(JADE_SHARD_PIECES.map((p) => p.id)).size).toBe(16);
    for (const p of JADE_SHARD_PIECES) {
      expect(p.d.startsWith('M')).toBe(true);
      expect(p.d.endsWith('Z')).toBe(true);
    }

    expect(JADE_MESSAGES).toHaveLength(16);
    for (const m of JADE_MESSAGES) expect(m.trim().length).toBeGreaterThan(8);
    expect(jadeMessageForCount(0)).toBe(JADE_EMPTY_MESSAGE);
    expect(jadeMessageForCount(1)).toContain('làm gì đó');
    expect(jadeMessageForCount(15)).toContain('gần tới đích');
    expect(jadeMessageForCount(16)).toContain('trọn vẹn');

    expect(isJadeEligibleDifficulty('easy')).toBe(false);
    expect(isJadeEligibleDifficulty('normal')).toBe(true);
    expect(isJadeEligibleDifficulty('nightmare')).toBe(true);
  });

  it('chỉ cấp Mảnh Ngọc Vực khi đạt 3 sao ở Thường hoặc Ác mộng, tối đa 1 lần mỗi màn', () => {
    const st = new SaveStore(makeMem());

    // 3 sao ở Dễ → KHÔNG nhận mảnh
    const easyWin = st.recordWin(1, 'easy', 3);
    expect(easyWin.jadeShardGained).toBeNull();
    expect(easyWin.jadeTotal).toBe(0);

    // 2 sao ở Thường → KHÔNG nhận mảnh
    const normal2 = st.recordWin(1, 'normal', 2);
    expect(normal2.jadeShardGained).toBeNull();
    expect(normal2.jadeTotal).toBe(0);

    // 3 sao ở Thường → NHẬN mảnh #1 (tự động vào kho + nằm trong pendingJadeShards nếu chưa bấm ghép)
    const normal3 = st.recordWin(1, 'normal', 3);
    expect(normal3.jadeShardGained).toBe(1);
    expect(normal3.jadeTotal).toBe(1);
    expect(st.hasJadeShard(1)).toBe(true);
    expect(st.data.pendingJadeShards).toEqual([1]);

    // Bấm nhận/ghép mảnh #1 → vẫn giữ nguyên trong kho jadeShards, bỏ khỏi pendingJadeShards
    expect(st.claimJadeShard(1)).toBe(true);
    expect(st.hasJadeShard(1)).toBe(true);
    expect(st.data.pendingJadeShards).toEqual([]);
    expect(st.claimJadeShard(1)).toBe(false);

    // Chơi lại Màn 1 đạt 3 sao (Thường hoặc Ác mộng) → không tăng đúp
    const replay = st.recordWin(1, 'nightmare', 3);
    expect(replay.jadeShardGained).toBeNull();
    expect(replay.jadeTotal).toBe(1);

    // 3 sao ở Ác mộng Màn 2 → NHẬN mảnh #2 (tự động lưu vào kho)
    const nm3 = st.recordWin(2, 'nightmare', 3);
    expect(nm3.jadeShardGained).toBe(2);
    expect(nm3.jadeTotal).toBe(2);
    expect(st.data.pendingJadeShards).toEqual([2]);
  });

  it('tương thích ngược save cũ đã có 3 sao Thường & gộp union jadeShards khi mergeSaves', () => {
    const storage = makeMem();
    storage.setItem(SAVE_KEY, JSON.stringify({
      version: 2,
      unlocked: 5,
      stars: {
        easy: [3, 3, 3, 3],
        normal: [3, 2, 3, 1],
        nightmare: [0, 0, 0, 3],
      },
    }));
    const st = new SaveStore(storage);
    // Màn 1, 3 (Thường 3★) và Màn 4 (Ác mộng 3★) tự động được cấp mảnh
    expect(st.data.jadeShards).toEqual([1, 3, 4]);

    const other = defaultSave();
    other.jadeShards = [2, 3, 5];
    const merged = mergeSaves(st.data, other, { settingsFromIncoming: false });
    expect(merged.jadeShards).toEqual([1, 2, 3, 4, 5]);
  });

  it('debugWinThreeStars ép thắng 3 sao sạch và phát sự kiện win', () => {
    const g = new Game(LEVELS[0], 'normal');
    let wonStars = 0;
    g.on((e) => {
      if (e.type === 'win') wonStars = e.stars;
    });
    g.shrineHp = 5;
    expect(g.debugWinThreeStars()).toBe(true);
    expect(g.phase).toBe('won');
    expect(g.stars).toBe(3);
    expect(g.shrineHp).toBe(g.maxShrineHp);
    expect(wonStars).toBe(3);
    expect(g.debugWinThreeStars()).toBe(false);
  });
});
