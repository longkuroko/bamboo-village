/**
 * Kiểm thử Vùng 2 "Núi rừng" (Màn 5–8), Tháp Cấp 3 bằng Tre, quái mới (Gấu ngựa, Ong vò vẽ, Boss Cọp Ba Móng)
 * và tương thích ngược Save v2 (4 màn cũ → 8 màn mới).
 */
import { describe, expect, it } from 'vitest';
import { LEVEL_COUNT, SAVE_KEY, SaveStore, StorageLike } from '../src/core/save';
import { BOSS_PHASE2, ENEMIES } from '../src/data/enemies';
import { LEVELS, REGIONS } from '../src/data/levels';
import { TOWERS, TowerKind } from '../src/data/towers';
import { Game } from '../src/game/game';
import { parseMap } from '../src/game/grid';

const DT = 1 / 60;
const L = (id: number) => LEVELS.find((l) => l.id === id)!;
const steps = (g: Game): number[] => g.previewPaths().map((p) => p.length - 1);

describe('Tháp Cấp 3 bằng Tre (gộp tài nguyên Đá vào Tre)', () => {
  const towerKinds: TowerKind[] = ['archer', 'catapult', 'drum', 'forge'];

  it('cả 4 tháp đều có tên cấp 3, chi phí cấp 3 và chỉ số tăng dần 1 → 2 → 3', () => {
    for (const k of towerKinds) {
      const def = TOWERS[k];
      expect(def.tier3Name.length).toBeGreaterThan(2);
      expect(def.upgradeCost3).toBeGreaterThan(def.upgradeCost);
      expect(def.levels).toHaveLength(3);
      if (k === 'drum') {
        expect(def.levels[2].buff!).toBeGreaterThan(def.levels[1].buff!);
        expect(def.levels[2].range).toBeGreaterThanOrEqual(def.levels[1].range);
      } else {
        expect(def.levels[2].damage).toBeGreaterThan(def.levels[1].damage);
        expect(def.levels[2].range).toBeGreaterThanOrEqual(def.levels[1].range);
      }
    }
  });

  it('nâng cấp trong Game đi đúng 1 → 2 → 3 và dừng ở cấp 3, hoàn tre theo tổng vốn bỏ ra', () => {
    const g = new Game(L(5));
    g.bamboo = 2000;
    const placed = g.place('archer', 6, 2);
    expect(placed.ok).toBe(true);
    const s = g.structures[0];
    expect(s.level).toBe(1);
    expect(g.upgradeCost(s)).toBe(TOWERS.archer.upgradeCost);

    expect(g.upgrade(s).ok).toBe(true);
    expect(s.level).toBe(2);
    expect(g.upgradeCost(s)).toBe(TOWERS.archer.upgradeCost3);

    expect(g.upgrade(s).ok).toBe(true);
    expect(s.level).toBe(3);
    expect(g.upgradeCost(s)).toBeNull();
    expect(g.upgrade(s).ok).toBe(false);
    expect(s.spent).toBe(TOWERS.archer.cost + TOWERS.archer.upgradeCost + TOWERS.archer.upgradeCost3);
  });
});

describe('Quái Vùng 2 & Boss Cọp Ba Móng (tái cấu trúc isBoss chung)', () => {
  it('chỉ số Gấu ngựa (giáp nặng), Ong vò vẽ (bay nhanh) và Boss Cọp Ba Móng (vồ luỹ + gầm choáng)', () => {
    expect(ENEMIES.bear.armor).toBeGreaterThanOrEqual(3);
    expect(ENEMIES.bear.hp).toBeGreaterThan(ENEMIES.tiger.hp);
    expect(ENEMIES.wasp.flying).toBe(true);
    expect(ENEMIES.wasp.speed).toBeGreaterThan(ENEMIES.wisp.speed);
    expect(ENEMIES['boss-tiger'].isBoss).toBe(true);
    expect(ENEMIES['boss-tiger'].boss?.abilities.some((a) => a.type === 'leapWall')).toBe(true);
    expect(ENEMIES['boss-tiger'].boss?.abilities.some((a) => a.type === 'stunMilitia')).toBe(true);
    expect(ENEMIES.boss.isBoss).toBe(true);
    expect(ENEMIES.boss.broodKind).toBe('snake');
  });

  it('Cọp Ba Móng vào Pha 2 khi máu ≤ 50% và kích hoạt gầm làm choáng Dân quân', () => {
    const g = new Game(L(8), 'normal');
    g.bamboo = 500;
    expect(g.place('barracks', 3, 2).ok).toBe(true);
    g.debugSpawn('boss-tiger', 1);
    g.step(DT);
    const boss = g.boss;
    expect(boss).not.toBeNull();
    expect(boss!.kind).toBe('boss-tiger');
    expect(boss!.bossPhase).toBe(1);

    const events: string[] = [];
    g.on((e) => events.push(e.type === 'bossPhase2' ? `bossPhase2:${e.kind}` : e.type));
    g.damage(boss!, Math.ceil(boss!.maxHp * (1 - BOSS_PHASE2.hpRatio)) + 10, { ignoreArmor: true });
    expect(boss!.bossPhase).toBe(2);
    expect(events).toContain('bossPhase2:boss-tiger');
  });

  it('Gọi trâu chỉ làm chậm Cọp Ba Móng, không đẩy lùi/choáng như quái thường', () => {
    const g = new Game(L(8), 'normal');
    g.phase = 'night';
    g.debugSpawn('boss-tiger', 1);
    for (let k = 0; k < 30; k++) g.step(DT);
    const boss = g.boss!;
    const ok = g.useTrau(Math.floor(boss.x), Math.floor(boss.y));
    expect(ok).toBe(true);
    expect(boss.state).toBe('move');
    expect(boss.slowT).toBeGreaterThan(0);
  });
});

describe('Bản đồ Vùng 2 — Núi rừng (Màn 5–8)', () => {
  it('bao gồm Vùng 1–2 và đủ Màn 5–8 thuộc Vùng 2 (Cọp Ba Móng ghim ở Màn 8)', () => {
    expect(REGIONS.map((r) => r.id)).toEqual(expect.arrayContaining([1, 2]));
    expect(LEVELS).toHaveLength(LEVEL_COUNT);
    expect(LEVELS.filter((l) => l.region === 2).map((l) => l.id)).toEqual([5, 6, 7, 8]);
    expect(L(8).waves[L(8).waves.length - 1].some((grp) => grp.kind === 'boss-tiger')).toBe(true);
  });

  for (const id of [5, 6, 7, 8]) {
    it(`Màn ${id}: lưới 20×12 hợp lệ, đường ngắn nhất mỗi cửa ≥ 22 ô`, () => {
      const lv = L(id);
      const grid = parseMap(lv.map);
      expect(grid.kind).toHaveLength(240);
      expect(grid.gates.length).toBeGreaterThanOrEqual(1);
      const s = steps(new Game(lv));
      expect(s.length).toBe(grid.gates.length);
      for (const dist of s) expect(dist).toBeGreaterThanOrEqual(22);
    });
  }

  it('đặt luỹ tre tạo đường vòng tăng độ dài trên các màn Núi rừng', () => {
    const detours: [number, number, number, number][] = [
      [5, 5, 4, 8],
      [6, 13, 3, 3],
      [7, 7, 6, 6],
      [8, 4, 2, 6],
    ];
    for (const [id, x, y, minGain] of detours) {
      const g = new Game(L(id));
      g.bamboo = 9999;
      const before = steps(g).reduce((a, b) => a + b, 0);
      expect(g.place('wall', x, y).ok, `Màn ${id} luỹ (${x},${y})`).toBe(true);
      const after = steps(g).reduce((a, b) => a + b, 0);
      expect(after - before, `Màn ${id} tăng đường`).toBeGreaterThanOrEqual(minGain);
    }
  });
});

describe('Save v2 mở rộng 8 màn — tương thích ngược bản 4 màn', () => {
  it('đọc save v2 cũ 4 màn → tự đệm 8 màn, giữ nguyên sao và mở Màn 5 nếu đã thắng Màn 4', () => {
    const mem = new Map<string, string>();
    const storage: StorageLike = {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => { mem.set(k, v); },
    };
    mem.set(SAVE_KEY, JSON.stringify({
      version: 2,
      unlocked: 4,
      stars: { easy: [3, 3, 3, 3], normal: [3, 2, 2, 1], nightmare: [0, 0, 0, 0] },
      attempts: { easy: [1, 1, 1, 1], normal: [2, 2, 2, 3], nightmare: [0, 0, 0, 0] },
      easySuggested: [false, false, false, true],
      nightmareUnlocked: true,
    }));
    const st = new SaveStore(storage);
    const padN = (a: number[]): number[] => [...a, ...new Array<number>(LEVEL_COUNT - a.length).fill(0)];
    const padB = (a: boolean[]): boolean[] => [...a, ...new Array<boolean>(LEVEL_COUNT - a.length).fill(false)];
    expect(st.source).toBe('v2');
    expect(st.data.stars.normal).toHaveLength(LEVEL_COUNT);
    expect(st.data.stars.normal).toEqual(padN([3, 2, 2, 1]));
    expect(st.data.easySuggested).toEqual(padB([false, false, false, true]));
    expect(st.data.unlocked).toBe(5);
    expect(st.data.storySeen.level5).toBe(false);
    expect(st.data.enemyCardsSeen.bear).toBe(false);
    expect(st.data.enemyCardsSeen.wasp).toBe(false);
  });

  it('thắng Màn 4 ở Thường vừa mở Màn 5 (Vùng 2) vừa mở độ khó Ác mộng', () => {
    const mem = new Map<string, string>();
    const st = new SaveStore({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } });
    const res = st.recordWin(4, 'normal', 2);
    expect(res.unlockedLevel).toBe(5);
    expect(res.unlockedNightmare).toBe(true);
    expect(st.data.unlocked).toBe(5);
    expect(st.data.nightmareUnlocked).toBe(true);
  });
});
