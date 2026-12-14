import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { LevelDef } from '../src/data/levels';
import { WALL } from '../src/data/towers';
import { bossAuraSpeedMul, effectiveArmor } from '../src/game/boss-abilities';
import {
  drawBossAlphaBear,
  drawBossGreatWisp,
  drawBossIronTiger,
  drawBossPython,
  drawBossRatKing,
  drawBossRockLizard,
  drawBossSilverBoar,
  drawBossStoneBear,
  drawBossWaspQueen,
  drawBossWaspScout,
  drawBossWaterSnake,
} from '../src/game/boss-sprites';
import { Game } from '../src/game/game';

const DT = 1 / 60;

function makeLevel(map: string[], region: 1 | 2 = 2): LevelDef {
  return {
    id: 99,
    region,
    terrainSeed: 1,
    name: 'BossTest',
    subtitle: 'BossTest',
    startBamboo: 1000,
    hpMul: 1,
    skills: { trau: true },
    map,
    waves: [[{ kind: 'rat', count: 1 }]],
  };
}

const STRAIGHT_MAP = makeLevel([
  '....................',
  '..#################.',
  '..#...............#.',
  '..#...............#.',
  '..#...............#.',
  'G##################.',
  '..................#.',
  '..................#.',
  '..........DD#######.',
  '..........DD........',
  '....................',
  '....................',
]);

describe('Kỹ năng & Tương tác Boss 3 bậc', () => {
  it('Gọi trâu phân biệt bậc: Tiểu trùm bị đẩy nhẹ (≤ 2 ô), Trung trùm (≤ 1 ô), Trùm mạnh chỉ bị chậm', () => {
    const g = new Game(STRAIGHT_MAP, 'normal');
    g.phase = 'night';
    g.debugSpawn('boss-rat-king', 1);
    g.debugSpawn('boss-stone-bear', 1);
    g.debugSpawn('boss', 1);
    for (let i = 0; i < 240; i++) g.step(DT);

    const weak = g.enemies.find((e) => e.kind === 'boss-rat-king')!;
    const med = g.enemies.find((e) => e.kind === 'boss-stone-bear')!;
    const strong = g.enemies.find((e) => e.kind === 'boss')!;

    g.useTrau(Math.floor(weak.x), Math.floor(weak.y));
    expect(weak.state).toBe('pushed');
    // slide gồm các cặp (x, y) của tối đa 1 tâm ô hiện tại + 2 ô lùi
    expect(weak.slide.length / 2).toBeLessThanOrEqual(3);

    g.debugResetCooldowns();
    g.useTrau(Math.floor(med.x), Math.floor(med.y));
    expect(med.state).toBe('pushed');
    expect(med.slide.length / 2).toBeLessThanOrEqual(2);

    g.debugResetCooldowns();
    g.useTrau(Math.floor(strong.x), Math.floor(strong.y));
    expect(strong.state).toBe('move');
    expect(strong.slowT).toBeGreaterThan(0);
  });

  it('Chuột Chúa Kho Thóc toả hào quang tăng +20% tốc cho Chuột đồng trong bán kính', () => {
    const g = new Game(STRAIGHT_MAP, 'normal');
    g.phase = 'night';
    g.debugSpawn('boss-rat-king', 1);
    g.debugSpawn('rat', 1);
    g.step(DT * 5);
    const rat = g.enemies.find((e) => e.kind === 'rat')!;
    expect(bossAuraSpeedMul(g, rat)).toBeCloseTo(1.2, 2);
  });

  it('Heo Rừng Nanh Bạc lao ≥ 4 ô húc vỡ ngay 1 luỹ tre', () => {
    const g = new Game(STRAIGHT_MAP, 'normal');
    expect(g.place('wall', 7, 5).ok).toBe(true);
    g.phase = 'night';
    g.debugSpawn('boss-silver-boar', 1);
    g.step(DT);
    const boar = g.enemies.find((e) => e.kind === 'boss-silver-boar')!;
    expect(boar).toBeDefined();

    for (let i = 0; i < 600; i++) {
      g.step(DT);
      if (g.structures.filter((s) => s.kind === 'wall').length === 0) break;
    }
    expect(g.structures.filter((s) => s.kind === 'wall')).toHaveLength(0);
    expect(WALL.hp).toBe(150);
  });

  it('Lửa Ma Trơi Lớn bay qua bẫy và khi bị hạ tách thành 3 Ma trơi con', () => {
    const g = new Game(STRAIGHT_MAP, 'normal');
    g.phase = 'night';
    g.debugSpawn('boss-great-wisp', 1);
    g.step(DT * 4);
    const boss = g.enemies.find((e) => e.kind === 'boss-great-wisp')!;
    expect(boss.def.flying).toBe(true);
    g.damage(boss, boss.maxHp + 10, { ignoreArmor: true, silent: true });
    expect(boss.dead).toBe(true);
    expect(g.enemies.filter((e) => e.kind === 'wisp')).toHaveLength(3);
  });

  it('Gấu Chúa Đá Tảng miễn nhiễm cháy, đập đất choáng Dân quân, ≤ 40% HP nứt giáp 8 → 4', () => {
    const g = new Game(STRAIGHT_MAP, 'normal');
    expect(g.place('barracks', 3, 4).ok).toBe(true);
    g.phase = 'night';
    g.debugSpawn('boss-stone-bear', 1);
    g.step(DT * 5);
    const bear = g.enemies.find((e) => e.kind === 'boss-stone-bear')!;
    expect(bear.def.burnImmune).toBe(true);
    expect(effectiveArmor(bear)).toBe(8);

    // Chạy để gấu tiến gần dân quân và đập đất gây choáng
    let sawStun = false;
    for (let i = 0; i < 420; i++) {
      g.step(DT);
      if (g.militia.some((u) => u.stunT > 0)) {
        sawStun = true;
        break;
      }
    }
    expect(sawStun).toBe(true);

    // Đánh xuống 35% máu → chuyển pha 2 nứt giáp còn 4
    g.damage(bear, Math.ceil(bear.hp - bear.maxHp * 0.35), { ignoreArmor: true, silent: true });
    expect(bear.bossPhase).toBe(2);
    expect(effectiveArmor(bear)).toBe(4);
  });

  it('Cọp Ba Móng vồ vượt qua 1 luỹ tre đơn nhưng bị chặn bởi 2 luỹ tre liền nhau', () => {
    // 1 luỹ đơn ở (5,5) → ô sau (6,5) trống → vồ qua được
    const g1 = new Game(STRAIGHT_MAP, 'normal');
    expect(g1.place('wall', 5, 5).ok).toBe(true);
    g1.phase = 'night';
    g1.debugSpawn('boss-tiger', 1);
    g1.step(DT);
    const tiger1 = g1.enemies.find((e) => e.kind === 'boss-tiger')!;
    let leaped = false;
    for (let i = 0; i < 900; i++) {
      g1.step(DT);
      if (tiger1.x > 6.0 && g1.structures.some((s) => s.kind === 'wall' && s.x === 5 && s.y === 5)) {
        leaped = true;
        break;
      }
    }
    expect(leaped).toBe(true);

    // 2 luỹ liền nhau ở (5,5) và (6,5) → không vồ qua được (phải cào phá luỹ)
    const g2 = new Game(STRAIGHT_MAP, 'normal');
    expect(g2.place('wall', 5, 5).ok).toBe(true);
    expect(g2.place('wall', 6, 5).ok).toBe(true);
    g2.phase = 'night';
    g2.debugSpawn('boss-tiger', 1);
    g2.step(DT);
    const tiger2 = g2.enemies.find((e) => e.kind === 'boss-tiger')!;
    let leapedOverDouble = false;
    for (let i = 0; i < 700; i++) {
      g2.step(DT);
      const firstWallStillUp = g2.structures.some((s) => s.kind === 'wall' && s.x === 5 && s.y === 5);
      if (firstWallStillUp && tiger2.x > 5.8) {
        leapedOverDouble = true;
        break;
      }
    }
    expect(leapedOverDouble).toBe(false);
    expect(ENEMIES['boss-tiger'].boss?.tier).toBe('strong');
  });

  it('toàn bộ 11 hàm vẽ sprite boss mới chạy không lỗi và tạo nét vẽ', () => {
    const calls = { n: 0 };
    const gradient = { addColorStop: () => undefined };
    const ctx = new Proxy({}, {
      get: (_t, name: string) => (...args: unknown[]) => {
        if (name === 'stroke' || name === 'fill') calls.n++;
        return name === 'createRadialGradient' ? gradient : args;
      },
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
    const tr = Array.from({ length: 24 }, (_, k) => [5 - k * 0.08, 3]).flat();

    drawBossRatKing(ctx, 20, 20, 0, 1, 0);
    drawBossWaterSnake(ctx, tr, 64, 0.5, 0);
    drawBossRockLizard(ctx, 20, 20, 0, 1, 0);
    drawBossWaspScout(ctx, 20, 20, 0, 0.5, 0);
    drawBossSilverBoar(ctx, 20, 20, 0, 1, 0, true, false);
    drawBossGreatWisp(ctx, 20, 20, 0.5, 0, null, true);
    drawBossWaspQueen(ctx, 20, 20, 0, 0.5, 0, true);
    drawBossStoneBear(ctx, 20, 20, 0, 1, 0, true);
    drawBossIronTiger(ctx, 20, 20, 0, 1, 0, true);
    drawBossPython(ctx, tr, 64, 0.5, 0, true);
    drawBossAlphaBear(ctx, 20, 20, 0, 1, 0, true);
    expect(calls.n).toBeGreaterThan(50);
  });
});
