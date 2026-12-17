import { describe, expect, it } from 'vitest';
import { GAME } from '../src/data/config';
import { DIFFICULTIES, startBambooFor } from '../src/data/difficulty';
import { ENEMIES, EnemyKind } from '../src/data/enemies';
import { FEATURES } from '../src/data/features';
import { LEVELS } from '../src/data/levels';
import { SAVE_KEY, SaveStore, defaultSave } from '../src/core/save';
import { Game } from '../src/game/game';

const L = (id: number) => LEVELS.find((l) => l.id === id)!;

/** Sinh 1 quái qua hàng đợi debug rồi chạy 1 bước để lấy ra. */
function spawnOne(g: Game, kind: EnemyKind) {
  (g as unknown as { debugQueue: { kind: EnemyKind; at: number; gate: number }[] }).debugQueue.push({ kind, at: 0, gate: 0 });
  g.step(1 / 60);
  return g.enemies[g.enemies.length - 1];
}

describe('Hệ số độ khó (V1-DIFF-01, Bảng D)', () => {
  it('tre đầu = floor(tre màn × hệ số / 5) × 5', () => {
    expect(startBambooFor(200, 'easy')).toBe(250);
    expect(startBambooFor(350, 'easy')).toBe(435);
    for (const d of ['normal', 'nightmare'] as const) {
      for (const b of [200, 350]) expect(startBambooFor(b, d)).toBe(Math.floor((b * DIFFICULTIES[d].bambooMul) / 5) * 5);
    }
    expect(startBambooFor(200, 'nightmare')).toBeLessThanOrEqual(startBambooFor(200, 'normal'));
    expect(new Game(L(4), 'easy').bamboo).toBe(435);
    expect(new Game(L(1), 'nightmare').bamboo).toBe(startBambooFor(200, 'nightmare'));
  });

  it('máu quái = gốc × hệ số màn (× hệ số Ác mộng riêng của màn) × hệ số độ khó; boss/Rắn con chỉ nhân độ khó', () => {
    for (const d of ['easy', 'normal', 'nightmare'] as const) {
      const g = new Game(L(4), d);
      const rat = spawnOne(g, 'rat');
      const levelMul = L(4).hpMul * (d === 'nightmare' ? L(4).nightmareHpMul ?? 1 : 1);
      expect(rat.maxHp).toBe(Math.round(ENEMIES.rat.hp * levelMul * DIFFICULTIES[d].hpMul));
      const boss = spawnOne(g, 'boss');
      expect(boss.maxHp).toBe(Math.round(ENEMIES.boss.hp * DIFFICULTIES[d].hpMul));
      const snake = spawnOne(g, 'snake');
      expect(snake.maxHp).toBe(Math.round(ENEMIES.snake.hp * DIFFICULTIES[d].hpMul));
    }
  });

  it('tốc quái × hệ số tốc (Ác mộng nhanh hơn Thường)', () => {
    expect(DIFFICULTIES.nightmare.speedMul).toBeGreaterThan(DIFFICULTIES.normal.speedMul);
    expect(spawnOne(new Game(L(1), 'nightmare'), 'rat').speed).toBeCloseTo(ENEMIES.rat.speed * DIFFICULTIES.nightmare.speedMul);
    expect(spawnOne(new Game(L(1), 'easy'), 'tiger').speed).toBeCloseTo(ENEMIES.tiger.speed);
  });

  it('máu đình và mốc sao không đổi theo độ khó', () => {
    for (const d of ['easy', 'normal', 'nightmare'] as const) expect(new Game(L(2), d).shrineHp).toBe(GAME.shrineHp);
  });

  it('Ác mộng tăng dần máu quái theo đợt (waveHpStep) và thưởng tre cao hơn (rewardMul)', () => {
    const g = new Game(L(4), 'nightmare');
    g.waveIndex = 1;
    const w1 = spawnOne(g, 'tiger');
    g.waveIndex = 6;
    const w6 = spawnOne(g, 'tiger');
    expect(w6.maxHp).toBeGreaterThan(w1.maxHp);
    expect(w6.maxHp).toBe(Math.round(ENEMIES.tiger.hp * L(4).hpMul * (L(4).nightmareHpMul ?? 1) * DIFFICULTIES.nightmare.hpMul * (1 + 5 * DIFFICULTIES.nightmare.waveHpStep)));

    const before = g.bamboo;
    g.kill(w1, true);
    expect(g.bamboo - before).toBe(Math.round(ENEMIES.tiger.reward * DIFFICULTIES.nightmare.rewardMul));
    expect(DIFFICULTIES.nightmare.rewardMul).toBeGreaterThan(DIFFICULTIES.easy.rewardMul);
  });
});

describe('Cắt C3 bằng cờ (V1-DIFF-07)', () => {
  it('tắt nightmareEnabled: save đã có sao Ác mộng vẫn đọc được', () => {
    const prev = FEATURES.nightmareEnabled;
    FEATURES.nightmareEnabled = false;
    try {
      const raw = defaultSave();
      raw.stars.nightmare.splice(0, 4, 3, 2, 1, 0);
      raw.nightmareUnlocked = true;
      raw.difficulty = 'nightmare';
      const mem = new Map<string, string>([[SAVE_KEY, JSON.stringify(raw)]]);
      const st = new SaveStore({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v) });
      expect(st.source).toBe('v2');
      expect(st.data.stars.nightmare.slice(0, 4)).toEqual([3, 2, 1, 0]);
    } finally {
      FEATURES.nightmareEnabled = prev;
    }
  });
});

describe('Vùng Đồng bằng 4 màn (V1-MAP-01)', () => {
  it('đúng Bảng M (đã mở rộng nhịp đợt cho hệ thống phân bổ Boss đều)', () => {
    expect(LEVELS.filter((l) => l.region === 1).map((l) => [l.id, l.waves.length, l.startBamboo, l.hpMul])).toEqual([
      // hpMul Màn 2–4 hạ ở B1 (15/12/2026) để bot Khá ≥ 90%, bot Ngây thơ ≥ 60% ở Thường
      [1, 6, 200, 1.0],
      [2, 7, 250, 0.91],
      [3, 8, 300, 1.02],
      [4, 9, 350, 0.98],
    ]);
    expect(L(4).name).toBe('Gò đình');
    expect(L(4).waves[L(4).waves.length - 1].some((g) => g.kind === 'boss')).toBe(true);
  });
});
