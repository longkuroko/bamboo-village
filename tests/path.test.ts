import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS } from '../src/data/levels';
import { WALL } from '../src/data/towers';
import { Game } from '../src/game/game';
import { idx, parseMap } from '../src/game/grid';
import { WallInfo, enterCost } from '../src/game/path';

/** Số bước (ô) của đường ngắn nhất từ mỗi cửa rừng tới đình, theo Chuột đồng. */
export function pathSteps(g: Game): number[] {
  return g.previewPaths().map((p) => p.length - 1);
}

const level1 = LEVELS.find((l) => l.id === 1)!;

describe('Tìm đường Màn 1 (hồi quy TB-21 / V1-TEST-01)', () => {
  it('không luỹ: 26 ô', () => {
    const g = new Game(level1);
    expect(pathSteps(g)).toEqual([26]);
  });

  it('đặt luỹ ở (9,8): Chuột đi vòng bờ ruộng 34 ô', () => {
    const g = new Game(level1);
    g.bamboo = 9999;
    expect(g.place('wall', 9, 8).ok).toBe(true);
    expect(pathSteps(g)).toEqual([34]);
  });

  it('bán luỹ đó: trở lại 26 ô', () => {
    const g = new Game(level1);
    g.bamboo = 9999;
    g.place('wall', 9, 8);
    g.sell(g.structAt[idx(9, 8)]!);
    expect(pathSteps(g)).toEqual([26]);
  });

  it('không cho chặn kín lối (TB-19)', () => {
    const g = new Game(level1);
    g.bamboo = 9999;
    // ô (1,2) là đoạn duy nhất ngay sau cửa rừng
    expect(g.checkPlace('wall', 1, 2).ok).toBe(false);
  });
});

describe('Chi phí ô luỹ còn đầy máu (V1-TEST-01)', () => {
  const grid = parseMap(level1.map);
  const wallTile = idx(9, 8);
  const walls: WallInfo = { hpAt: (i) => (i === wallTile ? WALL.hp : undefined) };
  const cost = (k: keyof typeof ENEMIES): number => enterCost(grid, walls, ENEMIES[k], wallTile);

  it('Chuột ≈ 49', () => expect(cost('rat')).toBeCloseTo(49, 1));
  it('Thằn lằn ≈ 11.5', () => expect(cost('lizard')).toBeCloseTo(11.5, 1));
  it('Cọp ≈ 4.4', () => expect(cost('tiger')).toBeCloseTo(4.4, 1));
  it('Boss ≈ 2.1', () => expect(cost('boss')).toBeCloseTo(2.1, 1));
  it('ô Đường không luỹ = 1, ô Cản = vô cực', () => {
    expect(enterCost(grid, walls, ENEMIES.rat, idx(5, 4))).toBe(1);
    expect(enterCost(grid, walls, ENEMIES.rat, idx(0, 0))).toBe(Infinity);
  });
});
