import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { Game } from '../src/game/game';
import { idx, parseMap } from '../src/game/grid';

const L = (id: number) => LEVELS.find((l) => l.id === id)!;
const steps = (g: Game): number[] => g.previewPaths().map((p) => p.length - 1);

/** Bản đồ ở tag \`mvp-demo\` (Màn 3 MVP = Gò đình, nay là Màn 4). */
const MVP_MAPS: Record<number, string[]> = {
  1: [
    'TT.....T.....WWWBTBT',
    'T.............W.BTTB',
    'G#####............BT',
    '.....#.............B',
    '.....#.######.......',
    '.....#.#RRRR#.###DD.',
    '.....#.#RRRR#.#..DD.',
    '.....#.#RRRR#.#.....',
    '.....##########.....',
    '...T..........T.WWWW',
    'HH..........T...WWWW',
    'HHT.....TT......WWWW',
  ],
  2: [
    'TT....TT..WW...BTBTT',
    'T.........WW....BTTB',
    'G#########==##......',
    '..#RRRR#..WW.#......',
    '..#RRRR#..WW.#......',
    '..######..WW.####DD.',
    '..........WW.#...DD.',
    '.....T....WW.#......',
    '..........WW.#....T.',
    'G#########==##......',
    '...#RRRR#.WW......WW',
    'TH.######.WW....TWWW',
  ],
  4: [
    'TT..BB....TT....BTTB',
    'G####...H.......TBBT',
    '....#.########....TB',
    '....#.#..#..T#......',
    '.####.#..#...######.',
    '.#..#.#..DD..#.#..#.',
    '.#..#.#..DD..#.#..#.',
    '.######.T.#..#.####.',
    '......#...#..#.#....',
    '......########.#....',
    'WWW....RRR.....####G',
    'WWWT...RRR..TT....TT',
  ],
};

describe('Loại ô Màn 1, 2, 4 giữ nguyên như tag mvp-demo', () => {
  for (const id of [1, 2, 4]) {
    it(`Màn ${id}: 240 ô cùng loại`, () => {
      expect(parseMap(L(id).map).kind).toEqual(parseMap(MVP_MAPS[id]).kind);
    });
  }
});

/** Các đoạn Đường thẳng (ngang/dọc) dài nhất tối đa, tính theo ô liên tiếp loại Đường/Cửa. */
function straightRuns(map: string[], min: number): number {
  const g = parseMap(map);
  const walk = (x: number, y: number) => g.kind[idx(x, y)] === 'road' || g.kind[idx(x, y)] === 'gate';
  let n = 0;
  for (let y = 0; y < g.rows; y++) {
    let run = 0;
    for (let x = 0; x <= g.cols; x++) {
      if (x < g.cols && walk(x, y)) run++;
      else { if (run >= min) n++; run = 0; }
    }
  }
  for (let x = 0; x < g.cols; x++) {
    let run = 0;
    for (let y = 0; y <= g.rows; y++) {
      if (y < g.rows && walk(x, y)) run++;
      else { if (run >= min) n++; run = 0; }
    }
  }
  return n;
}

describe('Màn 3 "Cánh đồng khô" (V1-MAP-02, 03)', () => {
  const lv = L(3);

  it('lưới 20×12, 2 cửa rừng, 8 đợt (có 3 mốc Boss), tre 300, ×1.02 (B1)', () => {
    const g = parseMap(lv.map);
    expect(g.gates.length).toBe(2);
    expect(lv.waves.length).toBe(8);
    expect(lv.startBamboo).toBe(300);
    expect(lv.hpMul).toBe(1.02);
  });

  it('bản đồ khác 3 màn kia', () => {
    for (const id of [1, 2, 4]) expect(lv.map).not.toEqual(L(id).map);
  });

  it('đường ngắn nhất từ mỗi cửa ≥ 22 ô (cửa trái 22, cửa phải 23)', () => {
    const s = steps(new Game(lv));
    expect(s).toEqual([22, 23]);
    for (const v of s) expect(v).toBeGreaterThanOrEqual(22);
  });

  it('≥ 2 đoạn Đường thẳng dài ≥ 5 ô', () => {
    expect(straightRuns(lv.map, 5)).toBeGreaterThanOrEqual(2);
  });

  // Ca hồi quy: toạ độ luỹ → [trước, sau] cho từng cửa (ghi trong status.md)
  const cases: [number, number, number[]][] = [
    [7, 1, [30, 23]],
    [5, 1, [30, 23]],
    [9, 1, [30, 23]],
    [7, 9, [22, 31]],
  ];
  for (const [x, y, after] of cases) {
    it(`luỹ ở (${x},${y}) → đường Chuột ${after.join('/')} (+8)`, () => {
      const g = new Game(lv);
      g.bamboo = 9999;
      expect(g.place('wall', x, y).ok).toBe(true);
      expect(steps(g)).toEqual(after);
    });
  }

  it('ô "ruộng khô nứt nẻ" (K) là ô Cản, có ký hiệu riêng', () => {
    const g = parseMap(lv.map);
    const ks: number[] = [];
    lv.map.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'K') ks.push(idx(x, y)); }));
    expect(ks.length).toBeGreaterThan(0);
    for (const i of ks) {
      expect(g.kind[i]).toBe('block');
      expect(g.deco[i]).toBe('dryfield');
    }
  });
});
