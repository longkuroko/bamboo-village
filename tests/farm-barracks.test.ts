/**
 * Kiểm thử Ruộng lúa + Tài nguyên Lúa + Sửa đình và Điếm canh + 3 Dân quân cận chiến (Vùng 2).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GAME, RICE } from '../src/data/config';
import { FEATURES } from '../src/data/features';
import { LEVELS } from '../src/data/levels';
import { TOWERS, activeBuildOrder } from '../src/data/towers';
import { Game } from '../src/game/game';

const DT = 1 / 60;
const L = (id: number) => LEVELS.find((l) => l.id === id)!;

describe('Cờ riceRepair tắt (mặc định v1.0): không có Ruộng lúa / Sửa đình', () => {
  it('ẩn Ruộng khỏi thanh xây, không đặt được, Lúa = 0, không sửa đình; Điếm canh vẫn dùng được', () => {
    expect(FEATURES.riceRepair).toBe(false);
    expect(activeBuildOrder()).not.toContain('farm');
    expect(activeBuildOrder()).toContain('barracks');
    const g = new Game(L(5));
    expect(g.hasEconomy).toBe(true);
    expect(g.hasRiceRepair).toBe(false);
    expect(g.rice).toBe(0);
    g.bamboo = 999;
    expect(g.place('farm', 6, 2).ok).toBe(false);
    expect(g.place('barracks', 6, 2).ok).toBe(true);
    g.rice = 100;
    g.shrineHp = GAME.shrineHp - 5;
    expect(g.canRepairShrine()).toBe(false);
    expect(g.repairShrine()).toBe(false);
  });
});

describe('Ruộng lúa, Tài nguyên Lúa & Sửa đình (Vùng 2+)', () => {
  const prev = FEATURES.riceRepair;
  beforeEach(() => { FEATURES.riceRepair = true; });
  afterEach(() => { FEATURES.riceRepair = prev; });
  it('Vùng 1 khoá Ruộng & Điếm canh, Lúa = 0; Vùng 2 mở sẵn với Lúa khởi đầu', () => {
    const g1 = new Game(L(1));
    expect(g1.hasEconomy).toBe(false);
    expect(g1.rice).toBe(0);
    g1.bamboo = 999;
    expect(g1.place('farm', 6, 3).ok).toBe(false);
    expect(g1.place('barracks', 6, 3).ok).toBe(false);

    const g5 = new Game(L(5));
    expect(g5.hasEconomy).toBe(true);
    expect(g5.rice).toBe(RICE.startRice);
  });

  it('Ruộng lúa nâng cấp 1 → 2 → 3 (Ruộng bậc thang) và thu hoạch Lúa cuối đợt', () => {
    const g = new Game(L(5));
    g.bamboo = 2000;
    expect(g.place('farm', 6, 2).ok).toBe(true);
    const farm = g.structures[0];
    expect(g.upgrade(farm).ok).toBe(true);
    expect(g.upgrade(farm).ok).toBe(true);
    expect(farm.level).toBe(3);
    expect(TOWERS.farm.tier3Name).toBe('Ruộng bậc thang');

    let harvested = 0;
    g.on((e) => { if (e.type === 'harvest') harvested += e.rice; });
    const before = g.rice;
    g.pressWave();
    // Dọn sạch đợt 1 để kích hoạt waveClear
    for (let k = 0; k < 60 * 15; k++) {
      g.step(DT);
      g.debugKillAll();
      if (harvested > 0) break;
    }
    const expected = TOWERS.farm.levels[2].ricePerWave!;
    expect(harvested).toBe(expected);
    expect(g.rice).toBe(before + expected);
  });

  it('Sửa đình tốn 25 lúa hồi +3 máu (tối đa 20), có hồi chiêu 10 s và từ chối khi đầy máu', () => {
    const g = new Game(L(5));
    g.rice = 100;
    expect(g.canRepairShrine()).toBe(false);
    expect(g.repairShrine()).toBe(false);

    g.shrineHp = 15;
    let healed = 0;
    g.on((e) => { if (e.type === 'repair') healed += e.heal; });
    expect(g.repairShrine()).toBe(true);
    expect(g.shrineHp).toBe(18);
    expect(healed).toBe(3);
    expect(g.rice).toBe(100 - RICE.repairCost);
    expect(g.repairCd).toBe(RICE.repairCooldownSec);
    // Đang hồi chiêu → không sửa ngay được
    expect(g.repairShrine()).toBe(false);

    // Chạy hết hồi chiêu → sửa lần 2 chỉ hồi tối đa về 20 (không vượt trần)
    for (let k = 0; k < 60 * (RICE.repairCooldownSec + 1); k++) g.step(DT);
    expect(g.repairShrine()).toBe(true);
    expect(g.shrineHp).toBe(GAME.shrineHp);
    expect(healed).toBe(5);
  });
});

describe('Điếm canh & 3 Dân quân cận chiến (Vùng 2+)', () => {
  it('đặt Điếm canh gọi đúng 3 Dân quân; nâng cấp tăng máu tối đa; bán thì thu hồi sạch', () => {
    const g = new Game(L(5));
    g.bamboo = 2000;
    expect(g.place('barracks', 6, 2).ok).toBe(true);
    const b = g.structures[0];
    expect(g.militia).toHaveLength(3);
    expect(g.militiaAliveFor(b.id)).toEqual([3, 3]);
    expect(g.militia[0].maxHp).toBe(TOWERS.barracks.levels[0].militiaHp);

    expect(g.upgrade(b).ok).toBe(true);
    expect(g.militia[0].maxHp).toBe(TOWERS.barracks.levels[1].militiaHp);
    expect(g.upgrade(b).ok).toBe(true);
    expect(g.militia[0].maxHp).toBe(TOWERS.barracks.levels[2].militiaHp);

    g.sell(b);
    expect(g.militia).toHaveLength(0);
  });

  it('Dân quân chặn và hạ quái mặt đất trên đường gần nhất, bỏ qua quái bay', () => {
    const g = new Game(L(5));
    g.bamboo = 2000;
    // Ô (4,2) ngay sát khúc đường (0..5,1) và (5,2..3) của Màn 5
    expect(g.place('barracks', 4, 2).ok).toBe(true);
    g.phase = 'night';
    g.debugSpawn('rat', 1);
    let engaged = false;
    let killed = false;
    for (let k = 0; k < 60 * 12; k++) {
      g.step(DT);
      const rat = g.enemies[0];
      if (rat && rat.engagedBy !== null) engaged = true;
      if (!rat || rat.dead) {
        if (k > 10) {
          killed = true;
          break;
        }
      }
    }
    expect(engaged).toBe(true);
    expect(killed).toBe(true);

    // Ong vò vẽ (bay) không bao giờ bị Dân quân chặn
    g.debugSpawn('wasp', 1);
    for (let k = 0; k < 60 * 6; k++) {
      g.step(DT);
      for (const e of g.enemies) if (e.kind === 'wasp') expect(e.engagedBy).toBeNull();
    }
  });

  it('Dân quân ngã xuống sẽ hồi sinh đủ máu sau thời gian hồi sinh', () => {
    const g = new Game(L(5));
    g.bamboo = 2000;
    expect(g.place('barracks', 4, 2).ok).toBe(true);
    const unit = g.militia[0];
    unit.dead = true;
    unit.hp = 0;
    unit.respawnT = 2;
    expect(g.militiaAliveFor(g.structures[0].id)).toEqual([2, 3]);
    for (let k = 0; k < 60 * 2.5; k++) g.step(DT);
    expect(unit.dead).toBe(false);
    expect(unit.hp).toBe(unit.maxHp);
    expect(g.militiaAliveFor(g.structures[0].id)).toEqual([3, 3]);
  });
});
