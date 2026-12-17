import { BOSS_KINDS, BossTier, ENEMIES, EnemyKind } from '../data/enemies';

export type UniquenessScope = 'level' | 'region' | 'campaign';

export interface BossSlotPlan {
  /** Chỉ số đợt 0-based (waveIndex = 2 nghĩa là Đợt 3) */
  waveIndex: number;
  tier: BossTier;
}

export interface AssignedBossSlot extends BossSlotPlan {
  kind: EnemyKind;
  /** Hệ số điều chỉnh máu theo tiến độ màn & mốc đợt (1 = nguyên gốc) */
  hpScale: number;
}

export interface SchedulableLevel {
  id: number;
  region: 1 | 2 | 3 | 4;
  terrainSeed: number;
  waveCount: number;
  /** Ghim cố định một boss vào mốc cuối (vd Màn 4 = 'boss', Màn 8 = 'boss-tiger', Màn 12 = 'boss-catfish') */
  pinnedFinalBoss?: EnemyKind;
}

export interface BossScheduleOptions {
  /** Phạm vi cấm lặp boss: mặc định 'region' (không lặp trong cùng màn và xuyên suốt cả 4 màn trong vùng) */
  scope?: UniquenessScope;
  /** Hạt giống tất định cho thứ tự rút boss */
  seed?: number;
  /** Cờ tắt Lợn lòi / Rắn độc nếu đang tắt feature flag tương ứng */
  venomEnabled?: boolean;
  boarEnabled?: boolean;
}

/** PRNG tất định mulberry32 (cùng công thức với golden-game.test.ts). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Thuật toán chia mốc đợt Boss đều theo tổng số đợt W:
 *  - Không bao giờ đặt Boss ở Đợt 1 (waveIndex = 0).
 *  - Đợt cuối (waveIndex = W - 1) LUÔN là Boss mạnh nhất ('strong').
 *  - Ví dụ: W = 6 → [2 (Đợt 3: weak), 5 (Đợt 6: strong)];
 *           W = 7 → [2 (Đợt 3: weak), 4 (Đợt 5: medium), 6 (Đợt 7: strong)];
 *           W = 8 → [2 (Đợt 3: weak), 5 (Đợt 6: medium), 7 (Đợt 8: strong)];
 *           W = 9 → [2 (Đợt 3: weak), 5 (Đợt 6: medium), 8 (Đợt 9: strong)].
 */
export function computeBossSlots(totalWaves: number): BossSlotPlan[] {
  if (totalWaves <= 0) return [];
  if (totalWaves <= 4) {
    return [{ waveIndex: totalWaves - 1, tier: 'strong' }];
  }
  if (totalWaves <= 6) {
    const mid = Math.max(1, Math.min(totalWaves - 2, Math.round(totalWaves / 2) - 1));
    return [
      { waveIndex: mid, tier: 'weak' },
      { waveIndex: totalWaves - 1, tier: 'strong' },
    ];
  }
  if (totalWaves <= 9) {
    // 3 mốc đều nhau: mốc 1 ở ~1/3 (tối thiểu Đợt 3 với W ≥ 7), mốc 2 ở ~2/3, mốc cuối ở W
    const first = Math.max(2, Math.ceil(totalWaves / 3) - 1);
    const second = Math.max(first + 2, Math.min(totalWaves - 2, Math.round((2 * totalWaves) / 3) - 1));
    return [
      { waveIndex: first, tier: 'weak' },
      { waveIndex: second, tier: 'medium' },
      { waveIndex: totalWaves - 1, tier: 'strong' },
    ];
  }
  // W >= 10 (màn dài / chế độ Vô tận): lặp chu kỳ 3 đợt (weak → medium → strong), đợt cuối luôn là strong
  const slots: BossSlotPlan[] = [];
  const tiers: readonly BossTier[] = ['weak', 'medium', 'strong'];
  let stepIdx = 0;
  for (let w = 2; w < totalWaves - 1; w += 3) {
    slots.push({ waveIndex: w, tier: tiers[stepIdx % tiers.length] });
    stepIdx++;
  }
  slots.push({ waveIndex: totalWaves - 1, tier: 'strong' });
  return slots;
}

/** Kiểm tra boss có bị tắt bởi feature flag không. */
function isBossFlagAllowed(kind: EnemyKind, opts: BossScheduleOptions): boolean {
  if (opts.boarEnabled === false && kind === 'boss-silver-boar') return false;
  if (opts.venomEnabled === false && kind === 'boss-python') return false;
  return true;
}

/** Hệ số máu cân bằng cho boss theo màn & bậc (trùm cốt truyện scaleHp=false luôn giữ 1.0). */
function computeBossHpScale(kind: EnemyKind, levelId: number, tier: BossTier): number {
  const def = ENEMIES[kind];
  if (!def.scaleHp) return 1;
  // Màn 1 (hướng dẫn, 200 tre) giảm nhẹ máu boss để người mới vượt qua được
  if (levelId === 1) return tier === 'strong' ? 0.55 : 0.7;
  if (levelId === 2) return tier === 'strong' ? 0.72 : 0.85;
  if (levelId === 3) return tier === 'strong' ? 0.85 : 0.92;
  return 1;
}

/**
 * Rút 1 boss phù hợp từ bể theo nguyên tắc KHÔNG LẶP LẠI (`usedBosses`), có fallback nhiều tầng an toàn.
 */
function pickUniqueBoss(
  level: SchedulableLevel,
  tier: BossTier,
  usedBosses: Set<EnemyKind>,
  reserved: Set<EnemyKind>,
  rng: () => number,
  opts: BossScheduleOptions,
): EnemyKind {
  const allOfTier = BOSS_KINDS.filter((k) => {
    const cfg = ENEMIES[k].boss;
    return !!cfg && cfg.tier === tier && isBossFlagAllowed(k, opts);
  });

  // Ưu tiên 1: đúng vùng, đạt minLevel, chưa dùng, không bị ghim cho màn khác
  let candidates = allOfTier.filter((k) => {
    const cfg = ENEMIES[k].boss!;
    return !usedBosses.has(k) && !reserved.has(k)
      && cfg.regions.includes(level.region)
      && (cfg.minLevel ?? 1) <= level.id;
  });

  // Ưu tiên 2: nới lỏng minLevel nhưng vẫn đúng vùng & không lặp
  if (!candidates.length) {
    candidates = allOfTier.filter((k) => {
      const cfg = ENEMIES[k].boss!;
      return !usedBosses.has(k) && !reserved.has(k) && cfg.regions.includes(level.region);
    });
  }

  // Ưu tiên 3: nới lỏng vùng nhưng tuyệt đối vẫn không lặp
  if (!candidates.length) {
    candidates = allOfTier.filter((k) => !usedBosses.has(k) && !reserved.has(k));
  }

  // Ưu tiên 4 (cực hiếm — vd Vô tận rất dài đã đánh hết 100% bể): cho phép rút bất kỳ boss cùng bậc chưa bị ghim
  if (!candidates.length) {
    candidates = allOfTier.filter((k) => !reserved.has(k));
  }
  if (!candidates.length) {
    candidates = allOfTier;
  }

  const pick = candidates[Math.floor(rng() * candidates.length) % candidates.length];
  usedBosses.add(pick);
  return pick;
}

/**
 * Lập lịch phân bổ Boss cho toàn bộ danh sách màn chơi.
 * - Đảm bảo trong mỗi màn, các boss phân bổ đều theo vòng và vòng cuối là boss mạnh nhất.
 * - Đảm bảo boss đã xuất hiện sẽ KHÔNG xuất hiện lại trong phạm vi `scope` ('level' | 'region' | 'campaign').
 * - Đặt trước toàn bộ Boss ghim cốt truyện (vd Màn 4 = Thuồng luồng con, Màn 8 = Cọp Ba Móng) trước khi rút.
 */
export function buildCampaignBossPlan(
  levels: readonly SchedulableLevel[],
  opts: BossScheduleOptions = {},
): Map<number, AssignedBossSlot[]> {
  const scope: UniquenessScope = opts.scope ?? 'region';
  const baseSeed = opts.seed ?? 20261214;
  const plan = new Map<number, AssignedBossSlot[]>();

  // Nhóm các màn theo phạm vi không lặp
  const groups: SchedulableLevel[][] = [];
  if (scope === 'campaign') {
    groups.push([...levels]);
  } else if (scope === 'region') {
    const byRegion = new Map<number, SchedulableLevel[]>();
    for (const lv of levels) {
      const arr = byRegion.get(lv.region) ?? [];
      arr.push(lv);
      byRegion.set(lv.region, arr);
    }
    for (const arr of byRegion.values()) groups.push(arr);
  } else {
    for (const lv of levels) groups.push([lv]);
  }

  for (const group of groups) {
    const used = new Set<EnemyKind>();
    // Thu thập mọi boss bị ghim trong nhóm này để không bao giờ rút nhầm ở màn trước đó
    const pinnedByLevel = new Map<number, EnemyKind>();
    const reserved = new Set<EnemyKind>();
    for (const lv of group) {
      const pinned = lv.pinnedFinalBoss
        ?? BOSS_KINDS.find((k) => ENEMIES[k].boss?.pinnedLevel === lv.id);
      if (pinned) {
        pinnedByLevel.set(lv.id, pinned);
        reserved.add(pinned);
      }
    }

    for (const lv of group) {
      const rng = mulberry32(baseSeed ^ (lv.id * 2654435761) ^ (lv.terrainSeed * 40503));
      const rawSlots = computeBossSlots(lv.waveCount);
      const assigned: AssignedBossSlot[] = [];
      const pinnedFinal = pinnedByLevel.get(lv.id);

      for (let i = 0; i < rawSlots.length; i++) {
        const slot = rawSlots[i];
        const isLast = i === rawSlots.length - 1;
        let kind: EnemyKind;
        if (isLast && pinnedFinal) {
          kind = pinnedFinal;
          used.add(kind);
        } else {
          kind = pickUniqueBoss(lv, slot.tier, used, reserved, rng, opts);
        }
        assigned.push({
          ...slot,
          kind,
          hpScale: computeBossHpScale(kind, lv.id, slot.tier),
        });
      }
      plan.set(lv.id, assigned);
    }
  }

  return plan;
}

/**
 * Rút lịch Boss cho 1 màn đơn lẻ (dùng cho test hoặc chạy màn tuỳ biến).
 */
export function assignBossesForLevel(
  level: SchedulableLevel,
  usedBosses: Set<EnemyKind> = new Set(),
  opts: BossScheduleOptions = {},
): AssignedBossSlot[] {
  const rng = mulberry32((opts.seed ?? 20261214) ^ (level.id * 2654435761));
  const rawSlots = computeBossSlots(level.waveCount);
  const pinnedFinal = level.pinnedFinalBoss
    ?? BOSS_KINDS.find((k) => ENEMIES[k].boss?.pinnedLevel === level.id);
  const reserved = new Set<EnemyKind>(pinnedFinal ? [pinnedFinal] : []);
  const out: AssignedBossSlot[] = [];

  for (let i = 0; i < rawSlots.length; i++) {
    const slot = rawSlots[i];
    const isLast = i === rawSlots.length - 1;
    let kind: EnemyKind;
    if (isLast && pinnedFinal) {
      kind = pinnedFinal;
      usedBosses.add(kind);
    } else {
      kind = pickUniqueBoss(level, slot.tier, usedBosses, reserved, rng, opts);
    }
    out.push({
      ...slot,
      kind,
      hpScale: computeBossHpScale(kind, level.id, slot.tier),
    });
  }
  return out;
}
