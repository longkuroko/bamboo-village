import { afterEach, describe, expect, it } from 'vitest';
import { BOAR, BOSS_PHASE2, ENEMIES } from '../src/data/enemies';
import { FEATURES } from '../src/data/features';
import { LevelDef, buildLevels } from '../src/data/levels';
import { WALL } from '../src/data/towers';
import { Game } from '../src/game/game';

const DT = 1 / 60;

function makeLevel(map: string[]): LevelDef {
  return {
    id: 99,
    region: 1,
    terrainSeed: 1,
    name: 'Test',
    subtitle: 'Test',
    startBamboo: 500,
    hpMul: 1,
    skills: { trau: true },
    map,
    waves: [[{ kind: 'rat', count: 1 }]],
  };
}

/** Đường thẳng 10 ô từ (0,5) → (9,5), rẽ xuống (9,6) → (9,8) rồi vào đình (10,8). */
const STRAIGHT_THEN_TURN = makeLevel([
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  'G#########..........',
  '.........#..........',
  '.........#..........',
  '.........#DD........',
  '..........DD........',
  '....................',
  '....................',
]);

afterEach(() => {
  FEATURES.bossPhase2 = true;
  FEATURES.boarEnabled = true;
});

describe('Boss Thuồng luồng con 2 pha (V1-ENM-06, H7)', () => {
  it('chuyển pha đúng ngưỡng: 51% chưa chuyển, ≤ 50% chuyển đúng 1 lần; chu kỳ đẻ giảm 6 s → 3 s', () => {
    const g = new Game(STRAIGHT_THEN_TURN, 'normal');
    g.phase = 'night';
    let phase2Events = 0;
    g.on((e) => { if (e.type === 'bossPhase2') phase2Events++; });
    g.debugSpawn('boss', 1);
    g.step(0.1);
    const boss = g.boss!;
    expect(boss.bossPhase).toBe(1);

    // Đánh còn 51% máu → chưa chuyển pha
    const dmg51 = Math.floor(boss.maxHp * 0.49);
    g.damage(boss, dmg51, { ignoreArmor: true, silent: true });
    expect(boss.bossPhase).toBe(1);
    expect(phase2Events).toBe(0);

    // Đánh xuống 49% máu → chuyển pha 2 đúng 1 lần
    const dmgTo49 = Math.ceil(boss.hp - boss.maxHp * 0.49);
    g.damage(boss, dmgTo49, { ignoreArmor: true, silent: true });
    expect(boss.bossPhase).toBe(2);
    expect(phase2Events).toBe(1);
    expect(boss.broodT).toBeLessThanOrEqual(BOSS_PHASE2.broodIntervalSec);

    // Đánh tiếp vẫn không phát lại sự kiện pha 2
    g.damage(boss, 50, { ignoreArmor: true, silent: true });
    expect(phase2Events).toBe(1);

    // Chu kỳ đẻ ở pha 2 = 3 s (sau 3.1 s phải đẻ thêm 2 Rắn con)
    const before = g.enemies.filter((e) => e.kind === 'snake').length;
    for (let i = 0; i < 190; i++) g.step(DT);
    const after = g.enemies.filter((e) => e.kind === 'snake').length;
    expect(after - before).toBeGreaterThanOrEqual(2);
  });

  it('Gọi trâu vẫn chỉ làm chậm boss ở pha 2, không đẩy/choáng, và sinh hiệu ứng đàn trâu', () => {
    const g = new Game(STRAIGHT_THEN_TURN, 'normal');
    g.phase = 'night';
    g.debugSpawn('boss', 1);
    for (let i = 0; i < 60; i++) g.step(DT);
    const boss = g.boss!;
    g.debugForceBossPhase2();
    expect(boss.bossPhase).toBe(2);

    const used = g.useTrau(Math.floor(boss.x), Math.floor(boss.y));
    expect(used).toBe(true);
    expect(boss.state).toBe('move');
    expect(boss.stunT).toBe(0);
    expect(boss.slowT).toBeGreaterThan(0);
    expect(g.fx.stampedes.length).toBe(1);
    expect(g.fx.stampedes[0].max).toBeLessThanOrEqual(1);
  });

  it('cờ bossPhase2 tắt → boss giữ 1 pha như MVP', () => {
    FEATURES.bossPhase2 = false;
    const g = new Game(STRAIGHT_THEN_TURN, 'normal');
    g.phase = 'night';
    g.debugSpawn('boss', 1);
    g.step(0.1);
    const boss = g.boss!;
    g.damage(boss, Math.ceil(boss.maxHp * 0.6), { ignoreArmor: true, silent: true });
    expect(boss.bossPhase).toBe(1);
  });
});

describe('Quái Lợn lòi (V1-ENM-09, V1-ENM-10, H8)', () => {
  it('đi 6 ô thẳng mất 3/0.9 + 3/(0.9×1.8) giây ±5%, rồi rẽ góc thì khựng 0.3 s và mất đà', () => {
    const g = new Game(STRAIGHT_THEN_TURN, 'normal');
    g.phase = 'night';
    g.debugSpawn('boar', 1);
    g.step(DT); // spawn từ hàng đợi debug
    const boar = g.enemies.find((e) => e.kind === 'boar')!;
    expect(boar.charging).toBe(false);

    // Đếm thời gian đi trọn 6 ô thẳng (từ tâm ô x=0 tới tâm ô x=6)
    let elapsed = 0;
    while (boar.x < 6.5 && elapsed < 15) {
      g.step(DT);
      elapsed += DT;
    }
    const expected = 3 / ENEMIES.boar.speed + 3 / (ENEMIES.boar.speed * BOAR.chargeMul);
    expect(boar.charging).toBe(true);
    expect(Math.abs(elapsed - expected) / expected).toBeLessThan(0.05);

    // Tiếp tục tới khúc cua (9,5) → (9,6): phải mất đà và khựng 0.3 s
    let stumbled = false;
    for (let i = 0; i < 400; i++) {
      g.step(DT);
      if (boar.stumbleT > 0) {
        stumbled = true;
        expect(boar.charging).toBe(false);
        expect(boar.stumbleT).toBeLessThanOrEqual(BOAR.turnStumbleSec);
        break;
      }
    }
    expect(stumbled).toBe(true);
  });

  it('đang lao húc vào luỹ thì trừ 60 máu đúng 1 lần rồi mất đà', () => {
    // Bản đồ có 1 đường vòng rất dài (≥ 20 ô thêm) nên đặt luỹ ở (6,5) hợp lệ nhưng Lợn lòi chọn lao thẳng húc luỹ
    const ramMap = makeLevel([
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
    const g = new Game(ramMap, 'normal');
    expect(g.place('wall', 6, 5).ok).toBe(true);
    const wall = g.structures.find((s) => s.kind === 'wall')!;
    expect(wall.hp).toBe(WALL.hp);

    g.phase = 'night';
    g.debugSpawn('boar', 1);
    g.step(DT);
    const boar = g.enemies.find((e) => e.kind === 'boar')!;

    let enteredBreak = false;
    for (let i = 0; i < 600; i++) {
      g.step(DT);
      if (boar.state === 'break') {
        enteredBreak = true;
        break;
      }
    }
    expect(enteredBreak).toBe(true);
    expect(boar.charging).toBe(false);
    // Sau cú húc -60 (và tối đa 1 tick phá luỹ 30*DT), máu luỹ ≤ 150 - 60 = 90
    expect(wall.hp).toBeLessThanOrEqual(WALL.hp - BOAR.ramDamage);
    expect(wall.hp).toBeGreaterThan(WALL.hp - BOAR.ramDamage - 5);
  });

  it('bị Gọi trâu đẩy khi đang lao → mất đà', () => {
    const g = new Game(STRAIGHT_THEN_TURN, 'normal');
    g.phase = 'night';
    g.debugSpawn('boar', 1);
    g.step(DT);
    const boar = g.enemies.find((e) => e.kind === 'boar')!;
    while (!boar.charging) g.step(DT);
    expect(g.useTrau(Math.floor(boar.x), Math.floor(boar.y))).toBe(true);
    expect(boar.charging).toBe(false);
    expect(boar.straightCount).toBe(0);
  });

  it('buildLevels hỗ trợ 4 tổ hợp độc lập giữa Rắn độc và Lợn lòi (V1-MAP-04, V1-ENM-10)', () => {
    const neither = buildLevels(false, false);
    const boarOnly = buildLevels(false, true);
    const both = buildLevels(true, true);
    expect(neither.flatMap((l) => l.waves).flat().some((x) => x.kind === 'boar')).toBe(false);
    const l3Boar = boarOnly.find((l) => l.id === 3)!.waves[4];
    expect(l3Boar.some((x) => x.kind === 'boar' && x.count === 3)).toBe(true);
    const l4Both = both.find((l) => l.id === 4)!;
    expect(l4Both.waves[3].some((x) => x.kind === 'boar' && x.count === 3)).toBe(true);
    expect(l4Both.waves[5].some((x) => x.kind === 'boar' && x.count === 4)).toBe(true);
    expect(l4Both.waves[4].some((x) => x.kind === 'venom' && x.count === 4)).toBe(true);
  });
});
