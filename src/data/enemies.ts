export type EnemyKind =
  | 'rat'
  | 'wisp'
  | 'tiger'
  | 'lizard'
  | 'boss'
  | 'snake'
  | 'venom'
  | 'boar'
  | 'bear'
  | 'wasp'
  | 'boss-tiger'
  | 'shrimp'
  | 'boss-catfish'
  // ── Vùng 4: Đình làng cổ (Màn 13–16) ──
  | 'crab'
  | 'boss-dragon'
  // ── Bể Boss 3 bậc mới (Yếu / Vừa / Mạnh) ──
  | 'boss-rat-king'
  | 'boss-water-snake'
  | 'boss-rock-lizard'
  | 'boss-wasp-scout'
  | 'boss-silver-boar'
  | 'boss-great-wisp'
  | 'boss-wasp-queen'
  | 'boss-stone-bear'
  | 'boss-python'
  | 'boss-alpha-bear'
  | 'boss-iron-tiger'
  // ── 4 Trùm Độc Quyền Màn Ẩn Cuối (Đêm Hội Ngọc Vực) ──
  | 'boss-ancient-tree'
  | 'boss-mask-white'
  | 'boss-mask-red'
  | 'boss-nine-tail';

export type BossTier = 'weak' | 'medium' | 'strong';

export type BossAbility =
  | { type: 'spawnBrood'; kind: EnemyKind; intervalSec: number; count: number; onDeath?: number }
  | { type: 'auraHaste'; radius: number; speedMul: number; targetKind?: EnemyKind }
  | { type: 'ramBreakWall'; straightTiles: number; chargeMul: number; stumbleSec: number }
  | { type: 'leapWall'; cooldownSec: number }
  | { type: 'stunMilitia'; cooldownSec: number; radius: number; stunSec: number; minPhase?: number }
  | { type: 'mudDisableTower'; cooldownSec: number; radius: number; disableSec: number; minPhase?: number }
  | { type: 'floodSurge'; cooldownSec: number; tileCount: number; durationSec: number; minPhase?: number }
  | { type: 'quakeBreakWalls'; cooldownSec: number; radius: number; wallDamage: number; stunSec?: number; minPhase?: number }
  | { type: 'rallyAllies'; cooldownSec: number; durationSec: number; speedMul: number; dmgReduce: number; minPhase?: number }
  | { type: 'splitOnDeath'; kind: EnemyKind; count: number };

export interface BossPhaseDef {
  hpRatio: number;
  speedMul?: number;
  breakRateMul?: number;
  armorOverride?: number;
  abilityCdMul?: number;
}

export interface BossConfig {
  tier: BossTier;
  /** Các vùng chiến dịch mà boss có thể xuất hiện (1 = Đồng bằng, 2 = Núi rừng, 3 = Sông nước, 4 = Đình làng cổ) */
  regions: readonly (1 | 2 | 3 | 4)[];
  /** Màn tối thiểu được phép xuất hiện (tránh boss bay/quá nặng rơi vào Màn 1) */
  minLevel?: number;
  /** Ghim cố định làm Trùm cuối của một màn cốt truyện (vd 4 = Thuồng luồng con, 8 = Cọp Ba Móng) */
  pinnedLevel?: number;
  /** true = miễn nhiễm đẩy lùi Gọi trâu (chỉ làm chậm) và không bị Dân quân chặn đứng */
  unstoppable: boolean;
  /** Số ô đẩy lùi tối đa khi trúng Gọi trâu (áp dụng khi unstoppable = false) */
  pushCapTiles?: number;
  /** Thời gian choáng sau khi bị đẩy lùi (giây) */
  pushStunSec?: number;
  /** Các mốc chuyển pha (mảng giảm dần theo hpRatio, vd [0.5] cho 2 pha) */
  phases?: readonly BossPhaseDef[];
  abilities: readonly BossAbility[];
}

export interface EnemyDef {
  kind: EnemyKind;
  name: string;
  shortName: string;
  hp: number;
  armor: number;
  /** ô/giây */
  speed: number;
  reward: number;
  shrineDamage: number;
  /** máu luỹ phá được mỗi giây; 0 = không phá luỹ */
  breakRate: number;
  flying: boolean;
  /** quái nhỏ: hố chông giết ngay */
  small: boolean;
  burnImmune: boolean;
  /** áp dụng hệ số máu của màn */
  scaleHp: boolean;
  /** bán kính hình vẽ (ô) — dùng cho trúng đạn / vẽ */
  radius: number;
  /**
   * Luồn qua luỹ (Rắn độc, Mãng xà, Rắn nước): chi phí tìm đường của ô luỹ còn máu; không bao giờ phá luỹ,
   * trong ô luỹ đi chậm theo wallSpeedMul. Không đặt = quái thường (phá luỹ theo breakRate).
   */
  wallCost?: number;
  wallSpeedMul?: number;
  /**
   * Lội qua ô Nước `W` (Tôm binh): chi phí tìm đường qua ô nước và hệ số tốc khi lội dưới nước.
   * Không đặt = quái đất bình thường (không đi được vào ô Nước).
   */
  waterCost?: number;
  waterSpeedMul?: number;
  /** Hệ số giảm sát thương từ mũi tên / cọc nhọn khi da trơn ở Pha 1 (Cá Trê Tinh = 0.65). */
  slipperyArrowMul?: number;
  /** Hào quang tăng giáp cho đồng đội đi bộ quanh mình (Cua tướng). */
  shieldAuraRadius?: number;
  shieldArmorBonus?: number;
  /** true với mọi loại trùm (Yếu / Vừa / Mạnh) */
  isBoss?: boolean;
  /** cấu hình chi tiết bậc boss, pha và kỹ năng */
  boss?: BossConfig;
  /** loại quái con boss gọi định kỳ / khi bị hạ (giữ để hiển thị/tương thích ngược) */
  broodKind?: EnemyKind;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  rat: {
    kind: 'rat', name: 'Chuột đồng khổng lồ', shortName: 'Chuột',
    hp: 30, armor: 0, speed: 1.6, reward: 3, shrineDamage: 1, breakRate: 5,
    flying: false, small: true, burnImmune: false, scaleHp: true, radius: 0.26,
  },
  wisp: {
    kind: 'wisp', name: 'Ma trơi', shortName: 'Ma trơi',
    hp: 45, armor: 0, speed: 1.1, reward: 5, shrineDamage: 1, breakRate: 0,
    flying: true, small: false, burnImmune: false, scaleHp: true, radius: 0.26,
  },
  tiger: {
    kind: 'tiger', name: 'Cọp rừng', shortName: 'Cọp',
    hp: 220, armor: 0, speed: 0.9, reward: 12, shrineDamage: 3, breakRate: 40,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.36,
  },
  lizard: {
    kind: 'lizard', name: 'Thằn lằn đá', shortName: 'Thằn lằn',
    hp: 160, armor: 6, speed: 0.7, reward: 10, shrineDamage: 2, breakRate: 10,
    flying: false, small: false, burnImmune: true, scaleHp: true, radius: 0.34,
  },
  snake: {
    kind: 'snake', name: 'Rắn con', shortName: 'Rắn',
    hp: 20, armor: 0, speed: 1.4, reward: 1, shrineDamage: 1, breakRate: 5,
    flying: false, small: true, burnImmune: false, scaleHp: false, radius: 0.22,
  },
  // Bảng R (requirement v1.0).
  venom: {
    kind: 'venom', name: 'Rắn độc', shortName: 'Rắn độc',
    hp: 70, armor: 0, speed: 1.0, reward: 6, shrineDamage: 2, breakRate: 0,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.26,
    wallCost: 2, wallSpeedMul: 0.5,
  },
  // Bảng L (requirement v1.0, H8): lao nhanh trên đường thẳng, khựng ở khúc cua, húc luỹ −60 khi đang lao.
  boar: {
    kind: 'boar', name: 'Lợn lòi', shortName: 'Lợn lòi',
    hp: 140, armor: 2, speed: 0.9, reward: 10, shrineDamage: 2, breakRate: 30,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.34,
  },
  // ── Vùng 2: Núi rừng (Màn 5–8) ──
  bear: {
    kind: 'bear', name: 'Gấu ngựa', shortName: 'Gấu ngựa',
    hp: 260, armor: 3, speed: 0.78, reward: 14, shrineDamage: 3, breakRate: 45,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.38,
  },
  wasp: {
    kind: 'wasp', name: 'Ong vò vẽ', shortName: 'Ong vò vẽ',
    hp: 42, armor: 0, speed: 1.4, reward: 6, shrineDamage: 1, breakRate: 0,
    flying: true, small: true, burnImmune: false, scaleHp: true, radius: 0.24,
  },
  // ── Vùng 3: Sông nước (Màn 9–12) ──
  shrimp: {
    kind: 'shrimp', name: 'Tôm binh', shortName: 'Tôm binh',
    hp: 115, armor: 2, speed: 1.05, reward: 8, shrineDamage: 2, breakRate: 25,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.3,
    waterCost: 1.35, waterSpeedMul: 0.78,
  },
  // ── Vùng 4: Đình làng cổ (Màn 13–16) ──
  crab: {
    kind: 'crab', name: 'Cua tướng', shortName: 'Cua tướng',
    hp: 290, armor: 5, speed: 0.72, reward: 15, shrineDamage: 3, breakRate: 42,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.38,
    waterCost: 1.3, waterSpeedMul: 0.8,
    shieldAuraRadius: 2.0, shieldArmorBonus: 4,
  },

  // ═══════════════════════════ BOSS BẬC 1 — YẾU (weak) ═══════════════════════════

  'boss-rat-king': {
    kind: 'boss-rat-king', name: 'Chuột Chúa Kho Thóc', shortName: 'Chuột Chúa',
    hp: 360, armor: 0, speed: 1.05, reward: 45, shrineDamage: 4, breakRate: 18,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.38,
    isBoss: true,
    boss: {
      tier: 'weak', regions: [1, 2, 3, 4], minLevel: 1, unstoppable: false, pushCapTiles: 2, pushStunSec: 0.6,
      abilities: [{ type: 'auraHaste', radius: 2.2, speedMul: 1.2, targetKind: 'rat' }],
    },
  },
  'boss-water-snake': {
    kind: 'boss-water-snake', name: 'Rắn Nước Khổng Lồ', shortName: 'Rắn Nước',
    hp: 340, armor: 0, speed: 0.92, reward: 45, shrineDamage: 4, breakRate: 0,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.36,
    wallCost: 2, wallSpeedMul: 0.45,
    isBoss: true, broodKind: 'snake',
    boss: {
      tier: 'weak', regions: [1, 2, 3, 4], minLevel: 1, unstoppable: false, pushCapTiles: 2, pushStunSec: 0.6,
      abilities: [{ type: 'spawnBrood', kind: 'snake', intervalSec: 7, count: 1 }],
    },
  },
  'boss-rock-lizard': {
    kind: 'boss-rock-lizard', name: 'Thằn Lằn Đá Già', shortName: 'Thằn Lằn Già',
    hp: 400, armor: 7, speed: 0.64, reward: 50, shrineDamage: 4, breakRate: 22,
    flying: false, small: false, burnImmune: true, scaleHp: true, radius: 0.4,
    isBoss: true,
    boss: {
      tier: 'weak', regions: [1, 2, 3, 4], minLevel: 1, unstoppable: false, pushCapTiles: 2, pushStunSec: 0.6,
      abilities: [],
    },
  },
  'boss-wasp-scout': {
    kind: 'boss-wasp-scout', name: 'Ong Thợ Chúa', shortName: 'Ong Thợ Chúa',
    hp: 240, armor: 0, speed: 1.05, reward: 45, shrineDamage: 4, breakRate: 0,
    flying: true, small: false, burnImmune: false, scaleHp: true, radius: 0.34,
    isBoss: true, broodKind: 'wasp',
    boss: {
      tier: 'weak', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: false, pushCapTiles: 2, pushStunSec: 0.6,
      abilities: [{ type: 'spawnBrood', kind: 'wasp', intervalSec: 6.5, count: 1 }],
    },
  },

  // ═══════════════════════════ BOSS BẬC 2 — VỪA (medium) ═══════════════════════════

  'boss-silver-boar': {
    kind: 'boss-silver-boar', name: 'Heo Rừng Nanh Bạc', shortName: 'Heo Nanh Bạc',
    hp: 540, armor: 3, speed: 0.86, reward: 75, shrineDamage: 6, breakRate: 45,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.42,
    isBoss: true,
    boss: {
      tier: 'medium', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: false, pushCapTiles: 1, pushStunSec: 0.45,
      phases: [{ hpRatio: 0.5, speedMul: 1.15 }],
      abilities: [{ type: 'ramBreakWall', straightTiles: 4, chargeMul: 1.9, stumbleSec: 1.2 }],
    },
  },
  'boss-great-wisp': {
    kind: 'boss-great-wisp', name: 'Lửa Ma Trơi Lớn', shortName: 'Ma Trơi Lớn',
    hp: 400, armor: 0, speed: 0.85, reward: 75, shrineDamage: 6, breakRate: 0,
    flying: true, small: false, burnImmune: false, scaleHp: true, radius: 0.38,
    isBoss: true, broodKind: 'wisp',
    boss: {
      tier: 'medium', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: false, pushCapTiles: 1, pushStunSec: 0.45,
      phases: [{ hpRatio: 0.5, speedMul: 1.2 }],
      abilities: [{ type: 'splitOnDeath', kind: 'wisp', count: 3 }],
    },
  },
  'boss-wasp-queen': {
    kind: 'boss-wasp-queen', name: 'Chúa Ong Vò Vẽ', shortName: 'Chúa Ong',
    hp: 440, armor: 0, speed: 0.84, reward: 80, shrineDamage: 6, breakRate: 0,
    flying: true, small: false, burnImmune: false, scaleHp: true, radius: 0.4,
    isBoss: true, broodKind: 'wasp',
    boss: {
      tier: 'medium', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: false, pushCapTiles: 1, pushStunSec: 0.45,
      phases: [{ hpRatio: 0.5, speedMul: 1.25, abilityCdMul: 0.65 }],
      abilities: [{ type: 'spawnBrood', kind: 'wasp', intervalSec: 6, count: 2, onDeath: 2 }],
    },
  },
  'boss-stone-bear': {
    kind: 'boss-stone-bear', name: 'Gấu Chúa Đá Tảng', shortName: 'Gấu Đá Tảng',
    hp: 580, armor: 8, speed: 0.62, reward: 85, shrineDamage: 6, breakRate: 55,
    flying: false, small: false, burnImmune: true, scaleHp: true, radius: 0.44,
    isBoss: true,
    boss: {
      tier: 'medium', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: false, pushCapTiles: 1, pushStunSec: 0.45,
      phases: [{ hpRatio: 0.4, armorOverride: 4, breakRateMul: 1.35 }],
      abilities: [{ type: 'stunMilitia', cooldownSec: 6, radius: 1.5, stunSec: 1.5 }],
    },
  },

  // ═══════════════════════════ BOSS BẬC 3 — MẠNH (strong) ═══════════════════════════

  boss: {
    kind: 'boss', name: 'Thuồng luồng con', shortName: 'Thuồng luồng',
    hp: 2500, armor: 3, speed: 0.45, reward: 150, shrineDamage: 10, breakRate: 60,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.5,
    isBoss: true, broodKind: 'snake',
    boss: {
      tier: 'strong', regions: [1], pinnedLevel: 4, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.3, abilityCdMul: 0.5 }],
      abilities: [{ type: 'spawnBrood', kind: 'snake', intervalSec: 6, count: 2, onDeath: 4 }],
    },
  },
  'boss-tiger': {
    kind: 'boss-tiger', name: 'Cọp Ba Móng', shortName: 'Cọp Ba Móng',
    hp: 2200, armor: 3, speed: 0.48, reward: 180, shrineDamage: 10, breakRate: 70,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.48,
    isBoss: true,
    boss: {
      tier: 'strong', regions: [2], pinnedLevel: 8, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.3, breakRateMul: 1.25, abilityCdMul: 0.75 }],
      abilities: [
        { type: 'leapWall', cooldownSec: 7.5 },
        { type: 'stunMilitia', cooldownSec: 6.5, radius: 1.6, stunSec: 1.4, minPhase: 2 },
      ],
    },
  },
  'boss-catfish': {
    kind: 'boss-catfish', name: 'Cá Trê Tinh', shortName: 'Cá Trê Tinh',
    hp: 2550, armor: 3, speed: 0.48, reward: 200, shrineDamage: 10, breakRate: 68,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.5,
    slipperyArrowMul: 0.65,
    isBoss: true, broodKind: 'shrimp',
    boss: {
      tier: 'strong', regions: [3], pinnedLevel: 12, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.28, breakRateMul: 1.2, abilityCdMul: 0.7 }],
      abilities: [
        { type: 'spawnBrood', kind: 'shrimp', intervalSec: 7.5, count: 2, onDeath: 3 },
        { type: 'mudDisableTower', cooldownSec: 6.5, radius: 3.2, disableSec: 3.0, minPhase: 2 },
      ],
    },
  },
  'boss-dragon': {
    kind: 'boss-dragon', name: 'Thuồng luồng', shortName: 'Thuồng luồng',
    hp: 3400, armor: 4, speed: 0.44, reward: 300, shrineDamage: 12, breakRate: 72,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.56,
    isBoss: true, broodKind: 'shrimp',
    boss: {
      tier: 'strong', regions: [4], pinnedLevel: 16, unstoppable: true,
      phases: [
        { hpRatio: 0.65, speedMul: 1.2, abilityCdMul: 0.75 },
        { hpRatio: 0.3, speedMul: 1.38, breakRateMul: 1.65, abilityCdMul: 0.55 },
      ],
      abilities: [
        { type: 'spawnBrood', kind: 'shrimp', intervalSec: 7.5, count: 2, onDeath: 3 },
        { type: 'floodSurge', cooldownSec: 8, tileCount: 3, durationSec: 12, minPhase: 2 },
        { type: 'stunMilitia', cooldownSec: 7, radius: 1.8, stunSec: 1.4, minPhase: 3 },
      ],
    },
  },
  'boss-iron-tiger': {
    kind: 'boss-iron-tiger', name: 'Cọp Rừng Chúa', shortName: 'Cọp Chúa',
    hp: 980, armor: 2, speed: 0.68, reward: 130, shrineDamage: 10, breakRate: 58,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.45,
    isBoss: true,
    boss: {
      tier: 'strong', regions: [1, 2, 3, 4], minLevel: 1, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.25, breakRateMul: 1.2 }],
      abilities: [{ type: 'leapWall', cooldownSec: 9 }],
    },
  },
  'boss-python': {
    kind: 'boss-python', name: 'Mãng Xà Rừng Sâu', shortName: 'Mãng Xà',
    hp: 1050, armor: 2, speed: 0.62, reward: 135, shrineDamage: 10, breakRate: 0,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.44,
    wallCost: 2, wallSpeedMul: 0.35,
    isBoss: true, broodKind: 'venom',
    boss: {
      tier: 'strong', regions: [1, 2, 3, 4], minLevel: 2, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.25, abilityCdMul: 0.6 }],
      abilities: [{ type: 'spawnBrood', kind: 'venom', intervalSec: 7, count: 1, onDeath: 2 }],
    },
  },
  'boss-alpha-bear': {
    kind: 'boss-alpha-bear', name: 'Sơn Lâm Hắc Hùng', shortName: 'Hắc Hùng',
    hp: 1180, armor: 4, speed: 0.56, reward: 140, shrineDamage: 10, breakRate: 65,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.46,
    isBoss: true,
    boss: {
      tier: 'strong', regions: [1, 2, 3, 4], minLevel: 1, unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.2, breakRateMul: 1.25 }],
      abilities: [
        { type: 'auraHaste', radius: 2.6, speedMul: 1.15 },
        { type: 'stunMilitia', cooldownSec: 7, radius: 1.6, stunSec: 1.2 },
      ],
    },
  },
  // ── 4 Trùm Độc Quyền Màn Ẩn Cuối (regions: [] → BossScheduler chiến dịch không bao giờ rút) ──
  'boss-ancient-tree': {
    kind: 'boss-ancient-tree', name: 'Mộc Tinh Cổ Thụ', shortName: 'Mộc Tinh',
    hp: 1650, armor: 5, speed: 0.48, reward: 180, shrineDamage: 10, breakRate: 70,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.48,
    isBoss: true,
    boss: {
      tier: 'weak', regions: [], unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.18, breakRateMul: 1.35, abilityCdMul: 0.72 }],
      abilities: [
        { type: 'mudDisableTower', cooldownSec: 7.5, radius: 3.0, disableSec: 3.2 },
        { type: 'quakeBreakWalls', cooldownSec: 8, radius: 2.6, wallDamage: 130, stunSec: 1.5, minPhase: 2 },
      ],
    },
  },
  'boss-mask-white': {
    kind: 'boss-mask-white', name: 'Bạch Diện Ma Tuồng', shortName: 'Bạch Diện',
    hp: 1550, armor: 2, speed: 0.82, reward: 160, shrineDamage: 10, breakRate: 45,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.44,
    slipperyArrowMul: 0.7,
    isBoss: true, broodKind: 'wisp',
    boss: {
      tier: 'medium', regions: [], unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.25, abilityCdMul: 0.65 }],
      abilities: [
        { type: 'spawnBrood', kind: 'wisp', intervalSec: 7.5, count: 2, onDeath: 2 },
        { type: 'stunMilitia', cooldownSec: 6.5, radius: 2.0, stunSec: 1.6 },
      ],
    },
  },
  'boss-mask-red': {
    kind: 'boss-mask-red', name: 'Hồng Diện Ma Tuồng', shortName: 'Hồng Diện',
    hp: 1800, armor: 5, speed: 0.64, reward: 165, shrineDamage: 10, breakRate: 80,
    flying: false, small: false, burnImmune: true, scaleHp: false, radius: 0.46,
    isBoss: true,
    boss: {
      tier: 'medium', regions: [], unstoppable: true,
      phases: [{ hpRatio: 0.5, speedMul: 1.2, breakRateMul: 1.3, abilityCdMul: 0.7 }],
      abilities: [
        { type: 'auraHaste', radius: 3.2, speedMul: 1.25 },
        { type: 'quakeBreakWalls', cooldownSec: 8.5, radius: 2.2, wallDamage: 110, stunSec: 1.2, minPhase: 2 },
      ],
    },
  },
  'boss-nine-tail': {
    kind: 'boss-nine-tail', name: 'Cửu Vĩ Yêu Hồ', shortName: 'Cửu Vĩ Hồ',
    hp: 3600, armor: 4, speed: 0.68, reward: 350, shrineDamage: 20, breakRate: 75,
    flying: false, small: false, burnImmune: true, scaleHp: false, radius: 0.5,
    isBoss: true, broodKind: 'wisp',
    boss: {
      tier: 'strong', regions: [], unstoppable: true,
      phases: [
        { hpRatio: 0.65, speedMul: 1.18, breakRateMul: 1.25, abilityCdMul: 0.8 },
        { hpRatio: 0.30, speedMul: 1.36, breakRateMul: 1.5, abilityCdMul: 0.62 },
      ],
      abilities: [
        { type: 'rallyAllies', cooldownSec: 9.5, durationSec: 5, speedMul: 1.2, dmgReduce: 0.2 },
        { type: 'mudDisableTower', cooldownSec: 8, radius: 3.2, disableSec: 2.8 },
        { type: 'quakeBreakWalls', cooldownSec: 8.5, radius: 2.6, wallDamage: 140, stunSec: 1.2, minPhase: 2 },
        { type: 'spawnBrood', kind: 'wisp', intervalSec: 8, count: 2, onDeath: 3 },
      ],
    },
  },
};

/** Tất cả các loại quái trong game theo thứ tự khai báo. */
export const ALL_ENEMY_KINDS: readonly EnemyKind[] = Object.keys(ENEMIES) as EnemyKind[];

/** Danh sách toàn bộ Boss theo bậc sức mạnh. */
export const BOSS_KINDS: readonly EnemyKind[] = ALL_ENEMY_KINDS.filter((k) => !!ENEMIES[k].boss);

export function bossTierOf(def: EnemyDef): BossTier | null {
  return def.boss?.tier ?? (def.isBoss ? 'strong' : null);
}

export function isUnstoppableBoss(def: EnemyDef): boolean {
  return !!def.boss?.unstoppable || (!!def.isBoss && !def.boss);
}

export const BOSS_TIER_LABEL: Record<BossTier, string> = {
  weak: 'Tiểu trùm',
  medium: 'Trung trùm',
  strong: 'Trùm cuối',
};

/** Thông số luật lao & húc luỹ của Lợn lòi (Bảng L, V1-ENM-09). */
export const BOAR = {
  straightTiles: 3,
  chargeMul: 1.8,
  turnStumbleSec: 0.3,
  ramDamage: 60,
} as const;

/** Boss đẻ rắn (giữ để tương thích ngược) */
export const BOSS_BROOD = { periodic: 2, onDeath: 4 } as const;

/** Boss Thuồng luồng con pha 2 (V1-ENM-06, H7): máu ≤ 50% → tăng tốc, đẻ rắn nhanh gấp đôi. */
export const BOSS_PHASE2 = {
  hpRatio: 0.5,
  speedMul: 1.3,
  broodIntervalSec: 3,
} as const;
