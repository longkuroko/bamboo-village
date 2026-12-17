/**
 * Golden master cho lõi trận (src/game/game.ts) — lưới an toàn TRƯỚC khi tách game.ts.
 *
 * Chạy một kịch bản cố định (đặt tháp/luỹ/bẫy theo thuật toán chọn ô tất định, bấm đợt, Gõ mõ, Gọi trâu) trên cả 4 màn
 * với Math.random được thay bằng bộ sinh số có hạt giống. Kết quả phải GIỐNG HỆT từng con số qua mọi lần tách/refactor.
 * Nếu test này đỏ sau một refactor "không đổi hành vi" → refactor đã đổi hành vi.
 * Chỉ cập nhật số mong đợi khi CỐ Ý đổi luật/cân bằng (ghi vào status.md), không cập nhật để cho test xanh.
 * Cập nhật 15/12/2026 (B1 cân bằng): Màn 2–4 đổi hpMul, Ác mộng thêm nightmareHpMul theo màn — docs/it/balance/.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { BuildKind, buildCost } from '../src/data/towers';
import { Game } from '../src/game/game';
import { tx, ty } from '../src/game/grid';

const DT = 1 / 60;
const MAX_SEC = 60 * 25;

/** mulberry32 */
function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Summary {
  phase: string;
  stars: number;
  shrineHp: number;
  bamboo: number;
  frames: number;
  kills: number;
  trauHits: number;
  structures: number;
  wallHp: number;
}

function play(levelId: number, difficulty: 'easy' | 'normal' | 'nightmare'): Summary {
  vi.spyOn(Math, 'random').mockImplementation(prng(1000 + levelId));
  const level = LEVELS.find((l) => l.id === levelId)!;
  const g = new Game(level, difficulty);
  let kills = 0;
  g.on((e) => { if (e.type === 'kill') kills++; });

  // Bố trí tất định: ô Đất xây sắp theo (khoảng cách tới đường, chỉ số ô), ô Đường sắp theo chỉ số
  const path = g.previewPaths().flat();
  const dist = (i: number): number => Math.min(...path.map((p) => Math.abs(tx(p) - tx(i)) + Math.abs(ty(p) - ty(i))));
  const builds: number[] = [];
  const roads: number[] = [];
  g.grid.kind.forEach((k, i) => { if (k === 'build') builds.push(i); else if (k === 'road') roads.push(i); });
  builds.sort((a, b) => dist(a) - dist(b) || a - b);
  // Hàng đợi xây: mỗi 2 giây thử xây món kế tiếp nếu đủ tre (nên có cả tháp, luỹ, bẫy dù tre khởi điểm ít)
  const orders: { kind: BuildKind; pool: number[] }[] = [
    { kind: 'archer', pool: builds }, { kind: 'archer', pool: builds }, { kind: 'wall', pool: roads.filter((_, k) => k % 5 === 2) },
    { kind: 'catapult', pool: builds }, { kind: 'spike', pool: roads.filter((_, k) => k % 7 === 3) },
    { kind: 'archer', pool: builds }, { kind: 'drum', pool: builds }, { kind: 'archer', pool: builds },
    { kind: 'forge', pool: builds }, { kind: 'pit', pool: roads.filter((_, k) => k % 5 === 4) },
    { kind: 'catapult', pool: builds }, { kind: 'archer', pool: builds }, { kind: 'archer', pool: builds },
    { kind: 'spike', pool: roads.filter((_, k) => k % 7 === 5) }, { kind: 'archer', pool: builds },
    { kind: 'catapult', pool: builds }, { kind: 'archer', pool: builds }, { kind: 'archer', pool: builds },
  ];
  let orderIdx = 0;
  const tryBuild = (): void => {
    if (orderIdx >= orders.length) return;
    const o = orders[orderIdx];
    if (g.bamboo < buildCost(o.kind)) return; // chờ đủ tre
    for (const i of o.pool) {
      if (g.place(o.kind, tx(i), ty(i)).ok) {
        orderIdx++;
        return;
      }
    }
    orderIdx++; // không ô nào đặt được → bỏ món này
  };
  tryBuild();
  tryBuild();

  let frames = 0;
  let nextSkill = 20;
  while (!g.isOver && frames * DT < MAX_SEC) {
    if (frames % 60 === 0) tryBuild();
    if (g.canStartWave()) g.pressWave();
    const t = frames * DT;
    if (t >= nextSkill) {
      nextSkill += 25;
      g.useMo();
      if (g.hasTrau && g.canUseTrau()) {
        const target = g.enemies.find((e) => !e.dead && !e.def.flying);
        if (target) g.useTrau(tx(target.from), ty(target.from));
      }
    }
    g.step(DT);
    frames++;
  }
  return {
    phase: g.phase,
    stars: g.stars,
    shrineHp: g.shrineHp,
    bamboo: Math.round(g.bamboo),
    frames,
    kills,
    trauHits: g.trauHits,
    structures: g.structures.length,
    wallHp: Math.round(g.structures.filter((s) => s.kind === 'wall').reduce((a, s) => a + s.hp, 0)),
  };
}

const EXPECTED: Record<string, Summary> = {
  '1-normal': { phase: "won", stars: 2, shrineHp: 15, bamboo: 47, frames: 6008, kills: 87, trauHits: 0, structures: 15, wallHp: 150 },
  '2-normal': { phase: "lost", stars: 0, shrineHp: 0, bamboo: 60, frames: 4831, kills: 23, trauHits: 0, structures: 8, wallHp: 150 },
  '3-normal': { phase: "lost", stars: 0, shrineHp: 0, bamboo: 74, frames: 5456, kills: 20, trauHits: 1, structures: 8, wallHp: 146 },
  '4-normal': { phase: "lost", stars: 0, shrineHp: 0, bamboo: 234, frames: 12996, kills: 120, trauHits: 8, structures: 16, wallHp: 150 },
  '1-easy': { phase: "won", stars: 3, shrineHp: 20, bamboo: 46, frames: 4511, kills: 92, trauHits: 0, structures: 17, wallHp: 150 },
  '2-easy': { phase: "lost", stars: 0, shrineHp: 0, bamboo: 30, frames: 4903, kills: 22, trauHits: 0, structures: 9, wallHp: 150 },
  '4-nightmare': { phase: "lost", stars: 0, shrineHp: 0, bamboo: 248, frames: 13132, kills: 111, trauHits: 7, structures: 16, wallHp: 150 },
};

afterEach(() => vi.restoreAllMocks());

describe('Golden master lõi trận (chặn refactor đổi hành vi)', () => {
  it('cùng hạt giống → cùng kết quả (tất định)', () => {
    expect(play(2, 'normal')).toEqual(play(2, 'normal'));
  });

  const cases: [number, 'easy' | 'normal' | 'nightmare'][] = [
    [1, 'normal'], [2, 'normal'], [3, 'normal'], [4, 'normal'], [1, 'easy'], [2, 'easy'], [4, 'nightmare'],
  ];
  for (const [lv, d] of cases) {
    it(`Màn ${lv} · ${d}`, () => {
      const got = play(lv, d);
      expect(got).toEqual(EXPECTED[`${lv}-${d}`]);
    });
  }
});
