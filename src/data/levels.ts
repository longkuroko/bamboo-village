import type { EnemyKind } from './enemies';
import { FEATURES } from './features';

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
}

export interface LevelDef {
  id: number;
  /** hạt giống trang trí địa hình — giữ cố định để màn đổi số thứ tự vẫn vẽ y như cũ */
  terrainSeed: number;
  name: string;
  subtitle: string;
  startBamboo: number;
  hpMul: number;
  map: string[];
  /** đợt quái (cột C1 của Bảng W: không có Rắn độc ở Màn 3, 4) */
  waves: WaveGroup[][];
  /** đợt đổi sang cột mặc định có Rắn độc (V1-MAP-04): chỉ số đợt (0-based) → nhóm quái thay thế */
  venomWaves?: Record<number, WaveGroup[]>;
  /** kỹ năng có ở màn này ngoài Gõ mõ (V1-SKL-01: Gọi trâu ở Màn 3, 4) */
  skills?: { trau?: boolean };
  /** ô gợi ý cho hướng dẫn (chỉ Màn 1) */
  tutorial?: { towerTile: [number, number]; wallTile: [number, number] };
}

const w = (...parts: [EnemyKind, number][]): WaveGroup[] => parts.map(([kind, count]) => ({ kind, count }));

const BASE_LEVELS: LevelDef[] = [
  {
    id: 1,
    terrainSeed: 1,
    name: 'Bờ ruộng đầu làng',
    subtitle: 'Một cửa rừng · 5 đợt',
    startBamboo: 200,
    hpMul: 1.0,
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
    tutorial: { towerTile: [6, 7], wallTile: [9, 8] },
  },
  {
    id: 2,
    terrainSeed: 2,
    name: 'Bến sông',
    subtitle: 'Hai cửa rừng · 7 đợt',
    startBamboo: 250,
    hpMul: 1.2,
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
    terrainSeed: 5,
    name: 'Cánh đồng khô',
    subtitle: 'Hai cửa rừng · 6 đợt',
    skills: { trau: true },
    startBamboo: 300,
    hpMul: 1.2,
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
      w(['wisp', 10], ['lizard', 5], ['tiger', 4]),
      w(['rat', 25], ['lizard', 3], ['tiger', 5]),
    ],
    venomWaves: {
      3: w(['rat', 15], ['venom', 6]),
      5: w(['rat', 20], ['venom', 6], ['tiger', 5]),
    },
  },
  {
    // Gò đình: bản đồ, đợt, số liệu Màn 3 MVP sau chỉnh (tre 350, ×1.25) — nay là Màn 4.
    id: 4,
    terrainSeed: 3,
    name: 'Gò đình',
    subtitle: 'Hai cửa rừng · 8 đợt · Boss',
    skills: { trau: true },
    startBamboo: 350,
    hpMul: 1.25,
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
  },
];

/**
 * Dựng danh sách màn theo cờ Rắn độc (V1-MAP-04, V1-SNK-05): bật → đợt mặc định có Rắn độc; tắt (cờ C1)
 * → cột C1, không còn Rắn độc. Chỉ đổi dữ liệu đợt, không đổi logic.
 */
export function buildLevels(venomEnabled: boolean): LevelDef[] {
  return BASE_LEVELS.map((l) => {
    if (!venomEnabled || !l.venomWaves) return { ...l, venomWaves: undefined };
    const overrides = l.venomWaves;
    return { ...l, waves: l.waves.map((grp, i) => overrides[i] ?? grp), venomWaves: undefined };
  });
}

export const LEVELS: LevelDef[] = buildLevels(FEATURES.venomSnakeEnabled);
