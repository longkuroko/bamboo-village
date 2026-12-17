import { describe, expect, it } from 'vitest';
import { ENEMIES, EnemyKind, bossTierOf } from '../src/data/enemies';
import { LEVELS, buildLevels } from '../src/data/levels';
import {
  assignBossesForLevel,
  buildCampaignBossPlan,
  computeBossSlots,
} from '../src/game/boss-scheduler';

describe('Thuật toán phân bổ mốc Boss theo vòng (computeBossSlots)', () => {
  it('màn 9 đợt → mốc đều tại Đợt 3 (Yếu), Đợt 6 (Vừa), Đợt 9 (Mạnh)', () => {
    const slots = computeBossSlots(9);
    expect(slots).toEqual([
      { waveIndex: 2, tier: 'weak' },
      { waveIndex: 5, tier: 'medium' },
      { waveIndex: 8, tier: 'strong' },
    ]);
  });

  it('mọi số đợt W ∈ [4..15] đều không đặt Boss ở Đợt 1 và Đợt cuối luôn là Boss Mạnh nhất', () => {
    for (let w = 4; w <= 15; w++) {
      const slots = computeBossSlots(w);
      expect(slots.length).toBeGreaterThanOrEqual(1);
      expect(slots[0].waveIndex).toBeGreaterThanOrEqual(1);
      expect(slots[slots.length - 1]).toEqual({ waveIndex: w - 1, tier: 'strong' });
      for (let i = 1; i < slots.length; i++) {
        expect(slots[i].waveIndex).toBeGreaterThan(slots[i - 1].waveIndex);
      }
    }
  });
});

describe('Thuật toán rút Boss không lặp lại (BossScheduler)', () => {
  it('tất cả 8 màn trong LEVELS đều có Boss rải đều các vòng, đợt cuối là Boss mạnh và không trùng trong cùng màn', () => {
    for (const lv of LEVELS) {
      const slots = lv.bossSlots ?? [];
      expect(slots.length, `Màn ${lv.id} có ít nhất 2 mốc boss`).toBeGreaterThanOrEqual(2);
      const lastSlot = slots[slots.length - 1];
      expect(lastSlot.waveIndex).toBe(lv.waves.length - 1);
      expect(lastSlot.tier).toBe('strong');
      // Kiểm tra đúng boss có mặt ở cuối wave tương ứng (đi sau các quái thường)
      for (const s of slots) {
        const wave = lv.waves[s.waveIndex];
        expect(wave.some((g) => g.kind === s.kind)).toBe(true);
        expect(wave[wave.length - 1].kind).toBe(s.kind);
        expect(bossTierOf(ENEMIES[s.kind])).toBe(s.tier);
      }
      // Không lặp trong cùng màn
      const kinds = slots.map((s) => s.kind);
      expect(new Set(kinds).size).toBe(kinds.length);
    }
  });

  it('không lặp lại bất kỳ Boss nào xuyên suốt cả 4 màn trong cùng một Vùng (Vùng 1–4)', () => {
    for (const regionId of [1, 2, 3, 4] as const) {
      const regionLevels = LEVELS.filter((l) => l.region === regionId);
      const seen: EnemyKind[] = [];
      for (const lv of regionLevels) {
        for (const s of lv.bossSlots ?? []) seen.push(s.kind);
      }
      expect(seen.length).toBeGreaterThanOrEqual(11);
      expect(new Set(seen).size, `Vùng ${regionId} không được lặp boss`).toBe(seen.length);
    }
  });

  it('giữ nguyên Boss cốt truyện ghim ở đợt cuối Màn 4 (Thuồng luồng con), Màn 8 (Cọp Ba Móng), Màn 12 (Cá Trê Tinh) và Màn 16 (Thuồng luồng)', () => {
    const l4 = LEVELS.find((l) => l.id === 4)!;
    const l8 = LEVELS.find((l) => l.id === 8)!;
    const l12 = LEVELS.find((l) => l.id === 12)!;
    const l16 = LEVELS.find((l) => l.id === 16)!;
    expect(l4.waves[l4.waves.length - 1].some((g) => g.kind === 'boss')).toBe(true);
    expect(l8.waves[l8.waves.length - 1].some((g) => g.kind === 'boss-tiger')).toBe(true);
    expect(l12.waves[l12.waves.length - 1].some((g) => g.kind === 'boss-catfish')).toBe(true);
    expect(l16.waves[l16.waves.length - 1].some((g) => g.kind === 'boss-dragon')).toBe(true);
    // Đảm bảo boss ghim không xuất hiện sớm ở các đợt trước
    for (let i = 0; i < l4.waves.length - 1; i++) {
      expect(l4.waves[i].some((g) => g.kind === 'boss')).toBe(false);
    }
    for (let i = 0; i < l8.waves.length - 1; i++) {
      expect(l8.waves[i].some((g) => g.kind === 'boss-tiger')).toBe(false);
    }
    for (let i = 0; i < l12.waves.length - 1; i++) {
      expect(l12.waves[i].some((g) => g.kind === 'boss-catfish')).toBe(false);
    }
    for (let i = 0; i < l16.waves.length - 1; i++) {
      expect(l16.waves[i].some((g) => g.kind === 'boss-dragon')).toBe(false);
    }
  });

  it('tất định: gọi buildLevels / buildCampaignBossPlan nhiều lần với cùng seed ra kết quả giống hệt', () => {
    const a = buildLevels(true, true, true);
    const b = buildLevels(true, true, true);
    expect(a.map((l) => l.bossSlots)).toEqual(b.map((l) => l.bossSlots));

    const schedInput = a.map((l) => ({
      id: l.id, region: l.region, terrainSeed: l.terrainSeed, waveCount: l.waves.length, pinnedFinalBoss: l.pinnedFinalBoss,
    }));
    const p1 = buildCampaignBossPlan(schedInput, { scope: 'region', seed: 42 });
    const p2 = buildCampaignBossPlan(schedInput, { scope: 'region', seed: 42 });
    expect([...p1.entries()]).toEqual([...p2.entries()]);
  });

  it('assignBossesForLevel tôn trọng tập usedBosses truyền vào và không rút trùng', () => {
    const used = new Set<EnemyKind>(['boss-rat-king', 'boss-silver-boar']);
    const slots = assignBossesForLevel(
      { id: 3, region: 1, terrainSeed: 5, waveCount: 9 },
      used,
      { seed: 123, venomEnabled: true, boarEnabled: true },
    );
    expect(slots).toHaveLength(3);
    expect(slots.some((s) => s.kind === 'boss-rat-king')).toBe(false);
    expect(slots.some((s) => s.kind === 'boss-silver-boar')).toBe(false);
    expect(new Set(slots.map((s) => s.kind)).size).toBe(3);
  });
});
