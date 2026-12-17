import { ENEMIES, EnemyKind } from './enemies';
import { FEATURES } from './features';
import { AssignedBossSlot, buildCampaignBossPlan } from '../game/boss-scheduler';
import { MOUNTAIN_LEVELS } from './levels-mountain';
import { RIVER_LEVELS } from './levels-river';
import { ANCIENT_LEVELS } from './levels-ancient';

export type RegionId = 1 | 2 | 3 | 4;

export interface RegionMeta {
  id: RegionId;
  name: string;
  shortName: string;
  rangeLabel: string;
}

export const REGIONS: readonly RegionMeta[] = [
  { id: 1, name: 'Vùng 1 · Đồng bằng', shortName: 'Đồng bằng', rangeLabel: 'Màn 1–4' },
  { id: 2, name: 'Vùng 2 · Núi rừng', shortName: 'Núi rừng', rangeLabel: 'Màn 5–8' },
  { id: 3, name: 'Vùng 3 · Sông nước', shortName: 'Sông nước', rangeLabel: 'Màn 9–12' },
  { id: 4, name: 'Vùng 4 · Đình làng cổ', shortName: 'Đình làng cổ', rangeLabel: 'Màn 13–16' },
];

/**
 * Ký hiệu bản đồ (lưới 20×12):
 *  .  Đất xây (đặt tháp)
 *  #  Đường (quái đất đi; đặt bẫy/luỹ)
 *  =  Cầu gỗ (tính là Đường)
 *  G  Cửa rừng (quái xuất hiện)
 *  D  Đình làng (2×2)
 *  T  Cây   B  Bụi tre   W  Nước/ao   R  Ruộng lúa   H  Nhà tranh   K  Ruộng khô nứt nẻ   (đều là ô Cản)
 */
export interface WaveGroup {
  kind: EnemyKind;
  count: number;
  /** Hệ số máu riêng cho boss theo tiến độ màn (mặc định 1) */
  hpScale?: number;
}

export interface LevelDef {
  id: number;
  region: RegionId;
  /** hạt giống trang trí địa hình — giữ cố định để màn đổi số thứ tự vẫn vẽ y như cũ */
  terrainSeed: number;
  name: string;
  subtitle: string;
  startBamboo: number;
  hpMul: number;
  /**
   * Hệ số máu quái nhân thêm CHỈ ở Ác mộng (mặc định 1). Mỗi màn có ngưỡng thắng riêng, nên một hệ số Ác mộng
   * toàn cục không đưa được mọi màn về khung 10–40% của bot Khá (B1, baseline 15/12/2026).
   */
  nightmareHpMul?: number;
  map: string[];
  /** đợt quái (cột C1 của Bảng W: không có Rắn độc ở Màn 3, 4) */
  waves: WaveGroup[][];
  /** đợt đổi sang cột mặc định có Rắn độc (V1-MAP-04): chỉ số đợt (0-based) → nhóm quái thay thế */
  venomWaves?: Record<number, WaveGroup[]>;
  /** nhóm Lợn lòi cộng thêm khi cờ `boarEnabled` bật (Bảng W, V1-MAP-04 / V1-ENM-10) */
  boarAdd?: Record<number, number>;
  /** đợt bổ sung (chèn trước đợt cuối) khi bật phân bổ Boss đều để đủ nhịp 6–9 đợt */
  scheduleExtraWaves?: WaveGroup[][];
  /** Trùm cốt truyện ghim cố định ở đợt cuối màn */
  pinnedFinalBoss?: EnemyKind;
  /** Lịch các mốc Boss đã phân bổ đều cho màn (sinh bởi BossScheduler) */
  bossSlots?: AssignedBossSlot[];
  /** kỹ năng có ở màn này ngoài Gõ mõ (Gọi trâu từ Màn 3; Mưa rào từ Màn 9) */
  skills?: { trau?: boolean; rain?: boolean };
  /** tên từng cửa rừng theo thứ tự parseMap (vd ['Bắc Môn', 'Tây Môn', 'Đông Môn', 'Nam Môn']) */
  gateNames?: readonly string[];
  /** label shown when every gate is open at once (defaults to a generic text) */
  gateAllName?: string;
  /** danh sách chỉ số cửa mở ở từng đợt (0-based waveIndex → gate indices); thiếu = mở tất cả */
  waveGates?: readonly (readonly number[])[];
  /** ô gợi ý cho hướng dẫn (chỉ Màn 1) */
  tutorial?: { towerTile: [number, number]; wallTile: [number, number] };
}

const w = (...parts: [EnemyKind, number][]): WaveGroup[] => parts.map(([kind, count]) => ({ kind, count }));

const LOWLAND_LEVELS: LevelDef[] = [
  {
    id: 1,
    region: 1,
    terrainSeed: 1,
    name: 'Bờ ruộng đầu làng',
    subtitle: 'Một cửa rừng · 5 đợt',
    startBamboo: 200,
    hpMul: 1.0,
    nightmareHpMul: 1.76,
    map: [
      'TT.....T.....WWWBTBT',
      'T.............W.BTTB',
      'G#####............BT',
      '.....#.............B',
      '.....#.######.......',
      '.....#.#RRRR#.###DD.',
      '.....#.#RRRR#.#..DD.',
      '.....#.#RRRR#.#.....',
      '.....##########.....',
      '...T..........T.WWWW',
      'HH..........T...WWWW',
      'HHT.....TT......WWWW',
    ],
    waves: [
      w(['rat', 8]),
      w(['rat', 12]),
      w(['rat', 10], ['wisp', 4]),
      w(['rat', 12], ['tiger', 2]),
      w(['rat', 15], ['wisp', 6], ['tiger', 3]),
    ],
    scheduleExtraWaves: [w(['rat', 12], ['wisp', 4], ['tiger', 2])],
    tutorial: { towerTile: [6, 7], wallTile: [9, 8] },
  },
  {
    id: 2,
    region: 1,
    terrainSeed: 2,
    name: 'Bến sông',
    subtitle: 'Hai cửa rừng · 7 đợt',
    startBamboo: 250,
    hpMul: 0.91,
    nightmareHpMul: 1.22,
    map: [
      'TT....TT..WW...BTBTT',
      'T.........WW....BTTB',
      'G#########==##......',
      '..#RRRR#..WW.#......',
      '..#RRRR#..WW.#......',
      '..######..WW.####DD.',
      '..........WW.#...DD.',
      '.....T....WW.#......',
      '..........WW.#....T.',
      'G#########==##......',
      '...#RRRR#.WW......WW',
      'TH.######.WW....TWWW',
    ],
    waves: [
      w(['rat', 12]),
      w(['rat', 8], ['lizard', 3]),
      w(['rat', 10], ['wisp', 8]),
      w(['rat', 10], ['tiger', 4]),
      w(['lizard', 5], ['wisp', 8]),
      w(['rat', 20], ['tiger', 4]),
      w(['wisp', 10], ['lizard', 6], ['tiger', 5]),
    ],
  },
  {
    // V1-MAP-02: lưới 20×12, 2 cửa rừng, 6 đợt. Đường ngắn nhất: cửa trái 22 ô, cửa phải 23 ô.
    // Luỹ trên đoạn (5..9,1) → cửa trái +8 ô (vòng qua ruộng khô); luỹ ở (7,9) → cửa phải +8 ô.
    // Đợt: cột "C1" Bảng W (chưa có Rắn độc — xem status.md).
    id: 3,
    region: 1,
    terrainSeed: 5,
    name: 'Cánh đồng khô',
    subtitle: 'Hai cửa rừng · 6 đợt',
    skills: { trau: true },
    startBamboo: 300,
    hpMul: 1.02,
    nightmareHpMul: 1.18,
    map: [
      'TT..T...H..T..TBBTBT',
      'G###############..BT',
      '....#KKKKK#....#...B',
      '.T..#KKKKK#..T.#....',
      '....#KKKKK#....#..T.',
      'H...#######....#....',
      'HH.............#...T',
      '..T....T.......#DD..',
      '...#############DD..',
      'T..#KKK#........T...',
      '...################G',
      'TT..H..KKKK...TT..TT',
    ],
    waves: [
      w(['rat', 14]),
      w(['rat', 10], ['lizard', 4]),
      w(['wisp', 8], ['tiger', 4]),
      w(['rat', 15], ['lizard', 4]),
      w(['wisp', 6], ['lizard', 3], ['tiger', 2]),
      w(['rat', 25], ['lizard', 3], ['tiger', 5]),
    ],
    venomWaves: {
      3: w(['rat', 15], ['venom', 6]),
      5: w(['rat', 20], ['venom', 6], ['tiger', 5]),
    },
    boarAdd: { 4: 2 },
    scheduleExtraWaves: [
      w(['rat', 18], ['wisp', 8], ['tiger', 4]),
      w(['rat', 20], ['lizard', 5], ['tiger', 4]),
    ],
  },
  {
    // Gò đình: bản đồ, đợt, số liệu Màn 3 MVP sau chỉnh (tre 350, ×1.25) — nay là Màn 4.
    id: 4,
    region: 1,
    terrainSeed: 3,
    name: 'Gò đình',
    subtitle: 'Hai cửa rừng · 8 đợt · Boss',
    skills: { trau: true },
    startBamboo: 350,
    hpMul: 0.98,
    nightmareHpMul: 1.18,
    map: [
      'TT..BB....TT....BTTB',
      'G####...H.......TBBT',
      '....#.########....TB',
      '....#.#..#..T#......',
      '.####.#..#...######.',
      '.#..#.#..DD..#.#..#.',
      '.#..#.#..DD..#.#..#.',
      '.######.T.#..#.####.',
      '......#...#..#.#....',
      '......########.#....',
      'WWW....RRR.....####G',
      'WWWT...RRR..TT....TT',
    ],
    waves: [
      w(['rat', 15]),
      w(['rat', 10], ['lizard', 4]),
      w(['wisp', 12], ['tiger', 4]),
      w(['rat', 25], ['lizard', 4]),
      w(['wisp', 10], ['tiger', 6]),
      w(['rat', 15], ['lizard', 8], ['tiger', 6]),
      w(['rat', 30], ['wisp', 12]),
      w(['boss', 1], ['rat', 10], ['tiger', 4]),
    ],
    venomWaves: {
      4: w(['wisp', 10], ['tiger', 6], ['venom', 4]),
      6: w(['rat', 30], ['wisp', 12], ['venom', 6]),
    },
    boarAdd: { 3: 3, 5: 4 },
    pinnedFinalBoss: 'boss',
    scheduleExtraWaves: [w(['rat', 22], ['lizard', 6], ['tiger', 5])],
  },
];

const BASE_LEVELS: LevelDef[] = [...LOWLAND_LEVELS, ...MOUNTAIN_LEVELS, ...RIVER_LEVELS, ...ANCIENT_LEVELS];

/**
 * Dựng danh sách màn theo cờ Rắn độc, Lợn lòi và lịch phân bổ Boss đều (V1-MAP-04, V1-SNK-05, V1-ENM-10).
 * Khi `bossScheduleEnabled = false`, giữ nguyên dữ liệu đợt gốc (tương thích hoàn toàn với các test Bảng W cũ).
 * Khi `bossScheduleEnabled = true`, tự động mở rộng nhịp đợt (6–9 đợt) và phân bổ Boss theo 3 bậc Yếu → Vừa → Mạnh,
 * đảm bảo không lặp lại Boss trong cùng vùng và đợt cuối luôn có Boss mạnh nhất.
 */
export function buildLevels(
  venomEnabled: boolean,
  boarEnabled = false,
  bossScheduleEnabled = false,
): LevelDef[] {
  const assembled = BASE_LEVELS.map((l) => {
    let waves = l.waves.map((grp, i) => {
      const base = venomEnabled && l.venomWaves?.[i] ? l.venomWaves[i] : grp;
      const boars = boarEnabled ? l.boarAdd?.[i] : undefined;
      return boars ? [...base, { kind: 'boar' as const, count: boars }] : base.map((g) => ({ ...g }));
    });
    if (bossScheduleEnabled && l.scheduleExtraWaves?.length) {
      // Chèn đợt đệm ngay trước đợt cuối để giữ nguyên tính chất đợt cuối (hộ tống Trùm)
      const tail = waves[waves.length - 1];
      waves = [...waves.slice(0, -1), ...l.scheduleExtraWaves.map((grp) => grp.map((g) => ({ ...g }))), tail];
    }
    return { ...l, waves, venomWaves: undefined, boarAdd: undefined, scheduleExtraWaves: undefined };
  });

  if (!bossScheduleEnabled) return assembled;

  const bossPlan = buildCampaignBossPlan(
    assembled.map((l) => ({
      id: l.id,
      region: l.region,
      terrainSeed: l.terrainSeed,
      waveCount: l.waves.length,
      pinnedFinalBoss: l.pinnedFinalBoss,
    })),
    { scope: 'region', venomEnabled, boarEnabled },
  );

  return assembled.map((l) => {
    const slots = bossPlan.get(l.id) ?? [];
    // Gỡ boss cũ viết cứng (nếu có) trước khi chèn đúng lịch phân bổ để không bao giờ bị trùng boss
    const waves = l.waves.map((grp) => grp.filter((g) => !ENEMIES[g.kind].isBoss));
    for (const slot of slots) {
      waves[slot.waveIndex] = [
        ...waves[slot.waveIndex],
        { kind: slot.kind, count: 1, hpScale: slot.hpScale },
      ];
    }
    const gatePart = l.subtitle.split('·')[0].trim();
    const subtitle = `${gatePart} · ${waves.length} đợt · ${slots.length} Boss`;
    return { ...l, waves, bossSlots: slots, subtitle };
  });
}

export const LEVELS: LevelDef[] = buildLevels(
  FEATURES.venomSnakeEnabled,
  FEATURES.boarEnabled,
  FEATURES.bossScheduleEnabled,
);
