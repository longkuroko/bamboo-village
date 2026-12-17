/**
 * Kiểm thử toàn diện Phase 5 — Vùng 4 "Đình làng cổ" (Màn 13–16):
 *  - 4 bản đồ 20×12 hợp lệ, đường ngắn nhất mỗi cửa ≥ 22 ô, đặt luỹ kéo dài đường, Thuồng luồng ghim ở Màn 16.
 *  - Cua tướng (`crab`): hào quang tăng giáp cho Tôm binh đứng trong bán kính 2.0 ô.
 *  - Bẫy Ruộng ngập nước (`flood`): khoá ở Vùng 1–3, mở ở Vùng 4, làm chậm quái đất, dập Bỏng và tồn tại vĩnh viễn.
 *  - Boss cuối Thuồng luồng (`boss-dragon`): 3 pha (65% / 30% máu), gọi Lũ dâng tạm thời và phát cao trào ≤ 10% máu.
 *  - Save 16 màn tương thích ngược save cũ 12 màn.
 */
import { describe, expect, it } from 'vitest';
import { LEVEL_COUNT, SAVE_KEY, SaveStore, StorageLike } from '../src/core/save';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS, REGIONS } from '../src/data/levels';
import { FLOOD } from '../src/data/towers';
import { Game } from '../src/game/game';
import { idx, parseMap } from '../src/game/grid';

const DT = 1 / 60;
const L = (id: number) => LEVELS.find((l) => l.id === id)!;
const steps = (g: Game): number[] => g.previewPaths().map((p) => p.length - 1);

describe('Bản đồ Vùng 4 — Đình làng cổ (Màn 13–16)', () => {
  it('có đủ 4 vùng và 16 màn chiến dịch (Màn 13–16 thuộc Vùng 4, Thuồng luồng ghim ở Màn 16)', () => {
    expect(REGIONS.map((r) => r.id)).toEqual([1, 2, 3, 4]);
    expect(LEVELS).toHaveLength(16);
    expect(LEVELS.filter((l) => l.region === 4).map((l) => l.id)).toEqual([13, 14, 15, 16]);
    expect(L(16).waves[L(16).waves.length - 1].some((grp) => grp.kind === 'boss-dragon')).toBe(true);
  });

  for (const id of [13, 14, 15, 16]) {
    it(`Màn ${id}: lưới 20×12 hợp lệ, mở cả Gọi trâu & Mưa rào, đường ngắn nhất mỗi cửa ≥ 22 ô`, () => {
      const lv = L(id);
      expect(lv.skills?.trau).toBe(true);
      expect(lv.skills?.rain).toBe(true);
      const grid = parseMap(lv.map);
      expect(grid.kind).toHaveLength(240);
      expect(grid.gates.length).toBeGreaterThanOrEqual(1);
      const s = steps(new Game(lv));
      expect(s.length).toBe(grid.gates.length);
      for (const dist of s) expect(dist).toBeGreaterThanOrEqual(22);
    });
  }

  it('đặt luỹ tre tạo đường vòng tăng độ dài trên cả 4 màn Vùng 4', () => {
    for (const id of [13, 14, 15, 16]) {
      const g = new Game(L(id));
      g.bamboo = 1000;
      const before = steps(g);
      let gained = false;
      for (let i = 0; i < g.grid.kind.length; i++) {
        if (g.grid.kind[i] !== 'road') continue;
        const x = i % 20;
        const y = Math.floor(i / 20);
        if (!g.checkPlace('wall', x, y).ok) continue;
        const after = g.previewPaths(i).map((p) => p.length - 1);
        if (after.some((d, k) => d > before[k])) {
          gained = true;
          break;
        }
      }
      expect(gained, `Màn ${id} phải có ít nhất 1 ô luỹ tăng độ dài đường đi`).toBe(true);
    }
  });
});

describe('Cua tướng, Ruộng ngập nước & Boss cuối Thuồng luồng 3 Pha', () => {
  it('Cua tướng tăng giáp cho Tôm binh đứng gần trong bán kính 2.0 ô', () => {
    const g = new Game(L(13), 'normal');
    g.phase = 'night';
    g.debugSpawn('shrimp', 1);
    g.step(DT);
    const shrimp = g.enemies.find((e) => e.kind === 'shrimp')!;
    const hp0 = shrimp.hp;
    g.damage(shrimp, 20, { silent: true });
    const dmgAlone = hp0 - shrimp.hp;
    expect(dmgAlone).toBe(20 - ENEMIES.shrimp.armor);

    g.debugSpawn('crab', 1);
    g.step(DT);
    const crab = g.enemies.find((e) => e.kind === 'crab')!;
    crab.x = shrimp.x + 0.5;
    crab.y = shrimp.y;
    const hp1 = shrimp.hp;
    g.damage(shrimp, 20, { silent: true });
    const dmgNearCrab = hp1 - shrimp.hp;
    expect(dmgNearCrab).toBe(20 - (ENEMIES.shrimp.armor + ENEMIES.crab.shieldArmorBonus!));
  });

  it('Ruộng ngập nước khoá ở Vùng 1–3, mở ở Vùng 4, làm chậm quái đất, dập Bỏng và tồn tại vĩnh viễn', () => {
    const r3 = new Game(L(12));
    r3.bamboo = 500;
    const r3Road = r3.grid.kind.findIndex((k) => k === 'road');
    expect(r3.place('flood', r3Road % 20, Math.floor(r3Road / 20)).ok).toBe(false);

    const g = new Game(L(13), 'normal');
    g.bamboo = 500;
    // Ô (2, 1) là đường ngay sau cửa (0, 1)
    expect(g.place('flood', 2, 1).ok).toBe(true);
    const floodStruct = g.structAt[idx(2, 1)]!;
    expect(floodStruct.kind).toBe('flood');

    g.phase = 'night';
    g.debugSpawn('rat', 1);
    g.step(DT);
    const rat = g.enemies.find((e) => e.kind === 'rat')!;
    rat.burnT = 3;
    rat.burnDps = 5;
    for (let k = 0; k < 240; k++) {
      g.step(DT);
      if (rat.burnT === 0 && rat.x > 2.5) break;
    }
    expect(rat.burnT).toBe(0);
    // Tồn tại vĩnh viễn sau khi quái đi qua
    expect(g.structAt[idx(2, 1)]).toBe(floodStruct);
    expect(FLOOD.slowMul).toBeLessThan(1);
  });

  it('Thuồng luồng chuyển đủ 3 pha (65% và 30% máu), gọi Lũ dâng ở Pha 2 và phát cao trào ≤ 10% máu', () => {
    const g = new Game(L(16), 'normal');
    g.phase = 'night';
    g.debugSpawn('boss-dragon', 1);
    g.step(DT);
    const dragon = g.enemies.find((e) => e.kind === 'boss-dragon')!;
    expect(dragon.bossPhase).toBe(1);

    const events: string[] = [];
    g.on((ev) => events.push(ev.type));

    // Hạ xuống ≤ 65% → Pha 2
    g.damage(dragon, dragon.maxHp * 0.4, { ignoreArmor: true, silent: true });
    expect(dragon.bossPhase).toBe(2);
    expect(events).toContain('bossPhase2');

    // Chờ Boss kích hoạt Lũ dâng ở Pha 2
    for (let k = 0; k < 500; k++) {
      g.step(DT);
      if (g.floodTimers.size > 0) break;
    }
    expect(g.floodTimers.size).toBeGreaterThan(0);
    expect(events).toContain('floodSurge');

    // Hạ xuống ≤ 30% → Pha 3
    g.damage(dragon, dragon.maxHp * 0.4, { ignoreArmor: true, silent: true });
    expect(dragon.bossPhase).toBe(3);
    expect(events).toContain('bossPhase3');

    // Hạ xuống ≤ 10% → Cao trào trả Ngọc Vực
    g.damage(dragon, dragon.maxHp * 0.16, { ignoreArmor: true, silent: true });
    expect(events).toContain('bossClimax');
  });

  it('tương thích ngược save v2 cũ 12 màn → tự đệm 16 màn và mở Màn 13 nếu đã thắng Màn 12', () => {
    const mem = new Map<string, string>();
    const storage: StorageLike = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
    mem.set(SAVE_KEY, JSON.stringify({
      version: 2,
      unlocked: 12,
      stars: {
        easy: new Array(12).fill(0),
        normal: [3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
        nightmare: new Array(12).fill(0),
      },
      nightmareUnlocked: true,
    }));
    const st = new SaveStore(storage);
    expect(st.data.stars.normal).toHaveLength(LEVEL_COUNT);
    expect(LEVEL_COUNT).toBe(16);
    expect(st.data.unlocked).toBe(13);
    expect(st.data.storySeen.level16).toBe(false);
    expect(st.data.storySeen.ending4).toBe(false);
    expect(st.data.enemyCardsSeen.crab).toBe(false);
  });
});
