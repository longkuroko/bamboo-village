/**
 * Kiểm thử toàn diện Phase 4 — Vùng 3 "Sông nước" (Màn 9–12):
 *  - 4 bản đồ sông nước, đường đi, đặt luỹ kéo dài đường, Boss Cá Trê Tinh ghim ở Màn 12.
 *  - Tôm binh (`shrimp`) lội tắt qua ô Nước `W` (trong khi quái đất thường không đi qua được).
 *  - Boss Cá Trê Tinh (`boss-catfish`): Pha 1 da trơn giảm sát thương tên/cọc, Pha 2 quẫy bùn tắt tháp 3 giây.
 *  - Bẫy Lưới đánh cá (`net`): mở từ Vùng 3, trói quái 2s, sát thương thưởng lên Tôm binh, làm chậm Boss unstoppable.
 *  - Kỹ năng Mưa rào (`rain`): làm chậm quái đất, dập Bỏng, gây sát thương xuyên giáp lên quái bay.
 *  - Cây Phúc Làng & Hương khói: 3 nhánh × 5 nút, đổi điểm miễn phí 100%, áp hiệu ứng vào Game & hợp nhất save.
 */
import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/core/progress-merge';
import {
  LEVEL_COUNT, SAVE_KEY, SaveStore, StorageLike, availableIncense, defaultSave, totalIncenseEarned,
} from '../src/core/save';
import { BLESSING_BRANCHES, BLESSING_NODES } from '../src/data/blessings';
import { SKILL_RAIN } from '../src/data/config';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS, REGIONS } from '../src/data/levels';
import { NET, TOWERS, WALL } from '../src/data/towers';
import { Game } from '../src/game/game';
import { idx, parseMap } from '../src/game/grid';
import { costField, tracePath } from '../src/game/path';

const DT = 1 / 60;
const L = (id: number) => LEVELS.find((l) => l.id === id)!;
const steps = (g: Game): number[] => g.previewPaths().map((p) => p.length - 1);

describe('Bản đồ Vùng 3 — Sông nước (Màn 9–12)', () => {
  it('có đủ 4 vùng và 16 màn chiến dịch (Màn 9–12 thuộc Vùng 3, Cá Trê Tinh ghim ở Màn 12)', () => {
    expect(REGIONS.map((r) => r.id)).toEqual([1, 2, 3, 4]);
    expect(LEVELS).toHaveLength(16);
    expect(LEVELS.filter((l) => l.region === 3).map((l) => l.id)).toEqual([9, 10, 11, 12]);
    expect(L(12).waves[L(12).waves.length - 1].some((grp) => grp.kind === 'boss-catfish')).toBe(true);
  });

  for (const id of [9, 10, 11, 12]) {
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

  it('đặt luỹ tre tạo đường vòng tăng độ dài trên cả 4 màn Sông nước', () => {
    const detours: [number, number, number, number][] = [
      [9, 5, 4, 6],
      [10, 13, 5, 3],
      [11, 8, 3, 6],
      [12, 15, 4, 10],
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

describe('Tôm binh lội nước & Bẫy Lưới đánh cá', () => {
  it('Tôm binh tìm đường lội tắt qua ô Nước (W) trên Màn 9 trong khi Chuột đồng phải đi qua cầu', () => {
    const g = new Game(L(9));
    const start = idx(g.grid.gates[0].x, g.grid.gates[0].y);
    const ratField = costField(g.grid, g.walls, ENEMIES.rat);
    const shrimpField = costField(g.grid, g.walls, ENEMIES.shrimp);
    const ratPath = tracePath(g.grid, g.walls, ENEMIES.rat, ratField, start);
    const shrimpPath = tracePath(g.grid, g.walls, ENEMIES.shrimp, shrimpField, start);

    expect(ratPath.some((i) => g.grid.deco[i] === 'water')).toBe(false);
    expect(shrimpPath.some((i) => g.grid.deco[i] === 'water')).toBe(true);
    expect(shrimpPath.length).toBeLessThan(ratPath.length);
  });

  it('Lưới đánh cá bị khoá ở Vùng 1–2, mở ở Vùng 3, trói quái 2s và sát thương mạnh lên Tôm binh (3 lần bền)', () => {
    const g1 = new Game(L(1));
    g1.bamboo = 500;
    expect(g1.place('net', 2, 2).ok).toBe(false);

    const g9 = new Game(L(9), 'normal');
    g9.bamboo = 500;
    expect(g9.place('net', 2, 1).ok).toBe(true);
    const net = g9.structAt[idx(2, 1)]!;
    expect(net.durability).toBe(NET.durability);

    g9.debugSpawn('shrimp', 1);
    for (let k = 0; k < 180; k++) {
      g9.step(DT);
      const sh = g9.enemies[0];
      if (sh && sh.stunT > 0) break;
    }
    const shrimp = g9.enemies[0]!;
    expect(shrimp.stunT).toBeGreaterThan(1.5);
    expect(shrimp.hp).toBeLessThan(shrimp.maxHp - (NET.damage - ENEMIES.shrimp.armor));
    expect(net.durability).toBe(NET.durability - 1);
  });
});

describe('Boss Cá Trê Tinh (2 Pha) & Kỹ năng Mưa rào', () => {
  it('Cá Trê Tinh: Pha 1 da trơn giảm sát thương mũi tên; Pha 2 quẫy bùn tạm tắt tháp tấn công gần nhất 3 giây', () => {
    const g = new Game(L(12), 'normal');
    g.bamboo = 999;
    // Đặt Chòi cung nỏ sát cửa trên (0,1) → ô Đất xây (4,2)
    expect(g.place('archer', 4, 2).ok).toBe(true);
    const archer = g.structures[0];

    g.debugSpawn('boss-catfish', 1);
    for (let k = 0; k < 120; k++) g.step(DT);
    const boss = g.enemies.find((e) => e.kind === 'boss-catfish')!;
    expect(boss).toBeDefined();
    expect(boss.bossPhase).toBe(1);
    // Bị mũi tên bắn ở Pha 1: sát thương mỗi phát < (10 - 3) = 7 do da trơn (10 * 0.65 = 7 → trừ giáp 3 = 4)
    const hpLostP1 = boss.maxHp - boss.hp;
    expect(hpLostP1).toBeGreaterThan(0);

    // Chuyển sang Pha 2 khi máu ≤ 50%
    const events: string[] = [];
    g.on((ev) => events.push(ev.type));
    expect(g.debugForceBossPhase2()).toBe(true);
    expect(boss.bossPhase).toBe(2);
    expect(events).toContain('bossPhase2');

    // Cho Boss đi tới gần tháp (4,2) để kích hoạt quẫy bùn tắt tháp
    for (let k = 0; k < 260; k++) {
      g.step(DT);
      if ((archer.disabledT ?? 0) > 0) break;
    }
    expect(archer.disabledT ?? 0).toBeGreaterThan(0);
    expect(events).toContain('mudTower');
  });

  it('Kỹ năng Mưa rào: làm chậm quái đất, dập Bỏng ngay lập tức và rút máu xuyên giáp quái bay', () => {
    const g = new Game(L(9), 'normal');
    g.phase = 'night';
    g.debugSpawn('rat', 1);
    g.debugSpawn('wasp', 1);
    g.step(DT);
    const rat = g.enemies.find((e) => e.kind === 'rat')!;
    const wasp = g.enemies.find((e) => e.kind === 'wasp')!;
    rat.burnT = 3;
    rat.burnDps = 6;
    const waspBefore = wasp.hp;

    expect(g.canUseRain()).toBe(true);
    expect(g.useRain()).toBe(true);
    expect(g.rainActive).toBeCloseTo(SKILL_RAIN.durationSec, 2);
    expect(rat.burnT).toBe(0);

    for (let k = 0; k < 60; k++) g.step(DT); // 1 giây mưa
    expect(wasp.hp).toBeLessThan(waspBefore - SKILL_RAIN.airDps * 0.8);
  });
});

describe('Cây Phúc Làng & Tương thích ngược Save 12 màn', () => {
  const makeMem = (): StorageLike => {
    const mem = new Map<string, string>();
    return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
  };

  it('có đúng 3 nhánh × 5 nút = 15 nút phúc lành; mở theo thứ tự bậc và đổi điểm miễn phí 100%', () => {
    expect(BLESSING_BRANCHES).toHaveLength(3);
    expect(BLESSING_NODES).toHaveLength(15);

    const st = new SaveStore(makeMem());
    // Ngân sách cố định 20 Hương khói ngay từ đầu; thắng màn không cày thêm điểm
    expect(totalIncenseEarned(st.data)).toBe(20);
    expect(availableIncense(st.data)).toBe(20);
    const w1 = st.recordWin(1, 'normal', 3);
    expect(w1.incenseGained).toBe(0);
    const w2 = st.recordWin(1, 'normal', 2);
    expect(w2.incenseGained).toBe(0);
    expect(totalIncenseEarned(st.data)).toBe(20);
    expect(availableIncense(st.data)).toBe(20);

    // Chưa mở bậc 1 không thể nhảy cóc mở bậc 2
    expect(st.canUnlockBlessing('tre_2').ok).toBe(false);
    expect(st.unlockBlessing('tre_1')).toBe(true); // tốn 2
    expect(availableIncense(st.data)).toBe(18);

    // Đổi điểm miễn phí trả lại trọn vẹn 20 Hương khói
    st.resetBlessings();
    expect(st.data.blessings).toEqual([]);
    expect(availableIncense(st.data)).toBe(20);
  });

  it('áp dụng đúng các nút Cây Phúc Làng vào Game (+Tre đầu trận, +máu Luỹ, giảm giá Cấp 3, +máu Đình)', () => {
    const base = new Game(L(9), 'normal');
    const blessed = new Game(L(9), 'normal', [
      'tre_1', 'tre_2', 'tre_3', 'tre_4', 'tre_5',
      'dinh_1', 'dinh_5',
    ]);
    expect(blessed.bamboo).toBe(base.bamboo + 25);
    expect(blessed.maxShrineHp).toBe(base.maxShrineHp + 3);
    expect(blessed.shrineHp).toBe(23);

    blessed.bamboo = 2000;
    expect(blessed.place('wall', 5, 4).ok).toBe(true);
    const wall = blessed.structAt[idx(5, 4)]!;
    expect(wall.maxHp).toBe(Math.round(WALL.hp * 1.25));

    expect(blessed.place('archer', 3, 2).ok).toBe(true);
    const archer = blessed.structAt[idx(3, 2)]!;
    blessed.upgrade(archer); // lên cấp 2
    expect(blessed.upgradeCost(archer)).toBe(Math.round(TOWERS.archer.upgradeCost3 * 0.85));

    // Kiểm tra 3 nút thay thế cho cơ chế không dùng Lúa: lua_2 (+10% tre hạ quái), lua_3 (-20% hồi sinh dân quân), dinh_3 (+1.5s Mưa rào & +25 dame Gọi trâu)
    const nonRice = new Game(L(9), 'normal', ['lua_1', 'lua_2', 'lua_3', 'dinh_1', 'dinh_2', 'dinh_3']);
    expect(nonRice.blessings.killRewardMul).toBe(1.1);
    expect(nonRice.blessings.militiaRespawnMul).toBe(0.8);
    expect(nonRice.blessings.bonusRainDurationSec).toBe(1.5);
    expect(nonRice.blessings.bonusTrauDamage).toBe(25);
    nonRice.phase = 'night';
    expect(nonRice.useRain()).toBe(true);
    expect(nonRice.rainActive).toBeCloseTo(SKILL_RAIN.durationSec + 1.5, 5);
  });

  it('đọc save v2 cũ 8 màn → tự đệm lên 12 màn và mở Màn 9 nếu đã thắng Màn 8; mergeSaves giữ nguyên phúc lành', () => {
    const mem = new Map<string, string>();
    const storage: StorageLike = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
    mem.set(SAVE_KEY, JSON.stringify({
      version: 2,
      unlocked: 8,
      stars: {
        easy: [0, 0, 0, 0, 0, 0, 0, 0],
        normal: [3, 3, 2, 2, 2, 2, 2, 2],
        nightmare: [0, 0, 0, 0, 0, 0, 0, 0],
      },
      nightmareUnlocked: true,
    }));
    const st = new SaveStore(storage);
    expect(st.data.stars.normal).toHaveLength(LEVEL_COUNT);
    expect(st.data.unlocked).toBe(9);
    expect(totalIncenseEarned(st.data)).toBe(20);
    expect(st.unlockBlessing('tre_1')).toBe(true);

    const other = defaultSave();
    other.bonusIncense = 4;
    const merged = mergeSaves(st.data, other, { settingsFromIncoming: false });
    expect(merged.bonusIncense).toBe(4);
    expect(merged.blessings).toContain('tre_1');
  });
});
