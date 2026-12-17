/**
 * Dữ liệu 4 màn Vùng 3 — "Sông nước" (Màn 9–12).
 * Mở ra sau khi qua Vùng 2 Núi rừng: giới thiệu kỹ năng Mưa rào, bẫy Lưới đánh cá,
 * quái lội nước Tôm binh và Trùm vùng Cá Trê Tinh.
 */
import type { EnemyKind } from './enemies';
import type { LevelDef, WaveGroup } from './levels';

const w = (...parts: [EnemyKind, number][]): WaveGroup[] => parts.map(([kind, count]) => ({ kind, count }));

export const RIVER_LEVELS: LevelDef[] = [
  {
    // Màn 9: 1 cửa sông, 6 đợt — đường bộ 26 ô (đặt luỹ ở (5,4) kéo dài thành 34 ô);
    // dải nước nông (6..9,2) cho Tôm binh lội tắt sang bờ bên kia.
    id: 9,
    region: 3,
    terrainSeed: 21,
    name: 'Bãi bồi',
    subtitle: 'Một cửa sông · 6 đợt',
    skills: { trau: true, rain: true },
    startBamboo: 580,
    hpMul: 1.21,
    nightmareHpMul: 2.16,
    map: [
      'TTB....WW....TT..BTT',
      'G#####.WW.........BT',
      '.....#WWWW#######..T',
      '.#####.WW..#....#...',
      '.#...#.WW..#....#...',
      '.#...##==###....#DD.',
      '.#...#.WW..#....#DD.',
      '.#...#.WW..#.RR.#...',
      '.#####.WW..######...',
      'TT.....WW..........T',
      'TTHH...WW....TT...BT',
      'TTHHT..WW...TTTT.BTT',
    ],
    waves: [
      w(['rat', 14], ['shrimp', 4]),
      w(['shrimp', 6], ['wisp', 6]),
      w(['shrimp', 7], ['tiger', 4], ['wasp', 6]),
      w(['rat', 18], ['shrimp', 8], ['bear', 2]),
      w(['shrimp', 9], ['lizard', 5], ['wasp', 8]),
      w(['shrimp', 10], ['bear', 3], ['wasp', 10]),
    ],
    venomWaves: {
      4: w(['shrimp', 9], ['venom', 5], ['wasp', 8]),
    },
    boarAdd: { 3: 3 },
    scheduleExtraWaves: [w(['shrimp', 8], ['rat', 16], ['wasp', 8])],
  },
  {
    // Màn 10: 2 cửa sông, 7 đợt — hai cầu đò qua sông Ngân (cửa trên 23 ô, cửa dưới 22 ô);
    // luỹ ở (13,5) hoặc (8,3) uốn đường qua hai cánh sân đình; khúc nông (6..7,1) cho Tôm binh lội qua.
    id: 10,
    region: 3,
    terrainSeed: 22,
    name: 'Bến đò bà Nhàn',
    subtitle: 'Hai cửa sông · 7 đợt',
    skills: { trau: true, rain: true },
    startBamboo: 460,
    hpMul: 1.15,
    nightmareHpMul: 1.4,
    map: [
      'TTB...WW....TT...BTT',
      'T.####WW########..BT',
      'G##..#WW.#.....#...T',
      '..#..#==##.RRR.####.',
      '..####WW...RRR.#..#.',
      '.....#WW...#####DD#.',
      '.....#WW...#....DD#.',
      '..####WW...#.RRR..#.',
      '..#..#==####.RRR.##.',
      'G##..#WW...#######.T',
      'T.####WW.........HBT',
      'TTHH..WW....TT..HBTT',
    ],
    waves: [
      w(['rat', 16], ['shrimp', 5]),
      w(['shrimp', 7], ['lizard', 4]),
      w(['wasp', 10], ['shrimp', 7]),
      w(['bear', 3], ['shrimp', 8], ['rat', 14]),
      w(['wisp', 10], ['shrimp', 9], ['tiger', 4]),
      w(['shrimp', 10], ['bear', 4], ['wasp', 10]),
      w(['shrimp', 12], ['bear', 4], ['wasp', 12]),
    ],
    venomWaves: {
      4: w(['wisp', 8], ['shrimp', 9], ['venom', 5]),
      6: w(['shrimp', 11], ['bear', 4], ['venom', 6]),
    },
    boarAdd: { 3: 3, 5: 3 },
  },
  {
    // Màn 11: 2 cửa sông, 7 đợt — đầm sậy hai nhánh cầu (cửa trên 24 ô, cửa dưới 23 ô);
    // luỹ ở (8,3) hoặc (7,8) cộng +8 ô; đầm nước (7..12,2) cho Tôm binh băng qua bãi sậy.
    id: 11,
    region: 3,
    terrainSeed: 23,
    name: 'Bãi sậy',
    subtitle: 'Hai cửa sông · 7 đợt',
    skills: { trau: true, rain: true },
    startBamboo: 430,
    hpMul: 0.91,
    nightmareHpMul: 1.66,
    map: [
      'TTB...WW....WW...BTT',
      'G######W....W#####BT',
      '......#WWWWWW#...#.T',
      '..#####=####=#...#..',
      '..#....W...#W..DD#..',
      '..#....W...#W..DD#..',
      '..#####=####=#...#..',
      '......#W...#W#...#..',
      '..#####=####.#####..',
      '......#W...TT.....BT',
      'G######W...TT....BTT',
      'TTBB..WW...TTT..BBTT',
    ],
    waves: [
      w(['shrimp', 7], ['rat', 14]),
      w(['shrimp', 8], ['wasp', 8]),
      w(['bear', 3], ['shrimp', 8], ['lizard', 4]),
      w(['wasp', 12], ['shrimp', 9]),
      w(['bear', 4], ['shrimp', 10], ['tiger', 4]),
      w(['rat', 22], ['shrimp', 10], ['bear', 4]),
      w(['shrimp', 12], ['bear', 5], ['wasp', 14]),
    ],
    venomWaves: {
      3: w(['wasp', 10], ['shrimp', 8], ['venom', 5]),
      5: w(['shrimp', 10], ['bear', 4], ['venom', 6]),
    },
    boarAdd: { 2: 3, 4: 4 },
  },
  {
    // Màn 12: 2 cửa sông đối xứng, 8 đợt · Boss Cá Trê Tinh — mỗi cửa 28 ô (luỹ ở (15,4)/(4,7) kéo lên 45 ô);
    // Tôm binh lội dọc lạch nước (6,2) và (13,9) rút xuống còn 23 ô.
    id: 12,
    region: 3,
    terrainSeed: 24,
    name: 'Cửa vực',
    subtitle: 'Hai cửa sông · 8 đợt · Boss',
    skills: { trau: true, rain: true },
    startBamboo: 600,
    hpMul: 0.74,
    nightmareHpMul: 2.72,
    map: [
      'TTBB.WWW....WWW.BBTT',
      'G#####=######=####BT',
      '......W......W...#.T',
      '.#####=######=####..',
      '.#....B......B.#....',
      '.#####=##DD##=##....',
      '....##=##DD##=#####.',
      '....#.B......B....#.',
      '..####=######=#####.',
      'T.#...W......W......',
      'TB####=######=#####G',
      'TTBB.WWW....WWW.BBTT',
    ],
    waves: [
      w(['shrimp', 8], ['rat', 16]),
      w(['shrimp', 8], ['lizard', 5]),
      w(['wasp', 12], ['shrimp', 8]),
      w(['bear', 4], ['shrimp', 10]),
      w(['wasp', 12], ['bear', 4], ['shrimp', 8]),
      w(['rat', 24], ['lizard', 6], ['shrimp', 10]),
      w(['wasp', 14], ['bear', 5], ['shrimp', 10]),
      w(['boss-catfish', 1], ['shrimp', 6], ['wasp', 8]),
    ],
    venomWaves: {
      4: w(['wasp', 12], ['shrimp', 8], ['venom', 5]),
      6: w(['wasp', 14], ['bear', 4], ['venom', 6]),
    },
    boarAdd: { 3: 3, 5: 4 },
    pinnedFinalBoss: 'boss-catfish',
    scheduleExtraWaves: [w(['shrimp', 10], ['bear', 4], ['wasp', 10])],
  },
];
