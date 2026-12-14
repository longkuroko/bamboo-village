/** Test đơn vị cho các khối tách từ game.ts: WaveSpawner, SkillSystem, BuildingSystem, Navigator, geometry. */
import { describe, expect, it } from 'vitest';
import { SKILL_TRAU } from '../src/data/config';
import { LEVELS } from '../src/data/levels';
import { Game } from '../src/game/game';
import { turnToward } from '../src/game/geometry';
import { BOSS_ENTRANCE_GAP_SEC, WaveSpawner } from '../src/game/wave-spawner';

const level = (id: number) => LEVELS.find((l) => l.id === id)!;

describe('WaveSpawner', () => {
  it('xếp lệnh theo nhóm, chia luân phiên cửa rừng, nhả đúng hạn', () => {
    const sp = new WaveSpawner();
    sp.begin([{ kind: 'rat', count: 3 }, { kind: 'tiger', count: 1 }], 2);
    expect(sp.pending).toBe(true);
    const first = sp.takeDue(0.0);
    expect(first.map((o) => [o.kind, o.gate])).toEqual([['rat', 0]]);
    const next = sp.takeDue(0.5); // Chuột cách nhau 0.5 s
    expect(next.map((o) => o.gate)).toEqual([1]);
    const rest = sp.takeDue(10);
    expect(rest.map((o) => o.kind)).toEqual(['rat', 'tiger']);
    expect(sp.pending).toBe(false);
  });

  it('mọi Boss (Thuồng luồng con, Cọp Ba Móng…) luôn xuất hiện SAU toàn bộ quái thường trong cùng đợt', () => {
    for (const bossKind of ['boss', 'boss-tiger'] as const) {
      const sp = new WaveSpawner();
      sp.begin([{ kind: bossKind, count: 1 }, { kind: 'rat', count: 3 }, { kind: 'tiger', count: 2 }], 2);
      const all = sp.takeDue(100);
      expect(all.map((o) => o.kind)).toEqual(['rat', 'rat', 'rat', 'tiger', 'tiger', bossKind]);
      const lastRegular = all[all.length - 2];
      const bossOrder = all[all.length - 1];
      expect(bossOrder.at - lastRegular.at).toBeGreaterThanOrEqual(BOSS_ENTRANCE_GAP_SEC);
    }
  });

  it('hàng đợi debug độc lập hàng đợi đợt', () => {
    const sp = new WaveSpawner();
    sp.queueDebug('snake', 2, 0.1);
    expect(sp.takeDebugDue(0.0).length).toBe(1);
    expect(sp.takeDebugDue(0.11).length).toBe(1);
    expect(sp.pending).toBe(false);
    sp.queueDebug('rat', 3, 1);
    sp.clearDebug();
    expect(sp.takeDebugDue(5)).toEqual([]);
  });
});

describe('SkillSystem (qua Game)', () => {
  it('Gõ mõ chỉ dùng được ban đêm và có hồi chiêu', () => {
    const g = new Game(level(1));
    expect(g.canUseMo()).toBe(false);
    g.phase = 'night';
    expect(g.useMo()).toBe(true);
    expect(g.moActive).toBeGreaterThan(0);
    expect(g.canUseMo()).toBe(false);
    g.debugResetCooldowns();
    expect(g.canUseMo()).toBe(true);
  });

  it('Gọi trâu chỉ có ở màn bật cờ và đặt hồi chiêu 40 s', () => {
    expect(new Game(level(1)).hasTrau).toBe(false);
    const g = new Game(level(3));
    g.phase = 'night';
    expect(g.useTrau(5, 5)).toBe(true);
    expect(g.trauCd).toBe(SKILL_TRAU.cooldownSec);
    expect(g.useTrau(5, 5)).toBe(false);
  });
});

describe('BuildingSystem (qua Game)', () => {
  it('đặt rồi bán trước đợt 1 hoàn đủ tre; đặt luỹ làm đường dài ra', () => {
    const g = new Game(level(1));
    const before = g.bamboo;
    const pathBefore = g.previewPaths()[0].length;
    expect(g.place('wall', 9, 8).ok).toBe(true);
    expect(g.previewPaths()[0].length).toBeGreaterThan(pathBefore);
    const s = g.structAt[8 * 20 + 9]!;
    g.sell(s);
    expect(g.bamboo).toBe(before);
    expect(g.previewPaths()[0].length).toBe(pathBefore);
  });

  it('không đặt tháp lên ô Đường', () => {
    const g = new Game(level(1));
    expect(g.checkPlace('archer', 9, 8).ok).toBe(false);
  });
});

describe('geometry.turnToward', () => {
  it('đi đường ngắn nhất qua ±π và không vượt quá bước', () => {
    expect(turnToward(3.0, -3.0, 0.1)).toBeCloseTo(3.1, 5);
    expect(turnToward(0, 1, 5)).toBe(1);
  });
});
