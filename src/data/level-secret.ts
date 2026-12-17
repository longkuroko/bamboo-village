/**
 * Dữ liệu Màn Ẩn Cuối — "Đêm Hội Ngọc Vực" (Bảo Vệ Kinh Thành 20×12).
 * Giữ tách biệt khỏi mảng campaign `LEVELS` (1..16) và `SCENES` (1..16)
 * để không ảnh hưởng tiến trình 16 màn chính và các bộ kiểm cảnh quan.
 */
import type { EnemyKind } from './enemies';
import type { LevelDef, WaveGroup } from './levels';
import type { SceneDef } from './scenes';

export const SECRET_LEVEL_ID = 17;

export type MoonPhaseId = 'normal' | 'full' | 'blood';

export interface MoonPhaseInfo {
  id: MoonPhaseId;
  label: string;
  desc: string;
  hpMul: number;
  speedMul: number;
  rewardMul: number;
}

export const MOON_PHASES: Record<MoonPhaseId, MoonPhaseInfo> = {
  normal: {
    id: 'normal',
    label: '🌙 Trăng Thường',
    desc: 'Quái chuẩn 100% · Dựng khung luỹ tre đón từng cửa',
    hpMul: 1.0,
    speedMul: 1.0,
    rewardMul: 1.0,
  },
  full: {
    id: 'full',
    label: '🌕 Trăng Tròn',
    desc: 'Quái +25% máu, +15% tốc · Hạ quái +20% tre',
    hpMul: 1.25,
    speedMul: 1.15,
    rewardMul: 1.2,
  },
  blood: {
    id: 'blood',
    label: '🔴 Huyết Nguyệt',
    desc: 'Quái +40% máu, +22% tốc · Hạ quái +30% tre',
    hpMul: 1.4,
    speedMul: 1.22,
    rewardMul: 1.3,
  },
};

/** Xác định Pha Trăng của Màn Ẩn Cuối theo số đợt (1-based). Màn thường trả null. */
export function secretMoonPhaseForWave(levelId: number, waveNumber: number): MoonPhaseInfo | null {
  if (levelId !== SECRET_LEVEL_ID) return null;
  const w = Math.max(1, waveNumber);
  if (w <= 5) return MOON_PHASES.normal;
  if (w <= 10) return MOON_PHASES.full;
  return MOON_PHASES.blood;
}

/** Gate order matches parseMap's row scan: Ngọ Môn Bắc (0,2)=0, Ngọ Môn Nam (0,9)=1. */
export const SECRET_GATE_NAMES = ['Ngọ Môn Bắc', 'Ngọ Môn Nam'] as const;

export const SECRET_GATE_ALL_NAME = 'Song Môn Ngọ Môn';

export const SECRET_GATE_PRESETS: readonly { label: string; gates: readonly number[] }[] = [
  { label: 'Ngọ Môn Bắc', gates: [0] },
  { label: 'Ngọ Môn Nam', gates: [1] },
  { label: SECRET_GATE_ALL_NAME, gates: [0, 1] },
];

export type GuardianId = 'kimQuy' | 'rongThan' | 'kyLan' | 'phuongHoang';

export interface TulinhStatueDef {
  id: GuardianId;
  name: string;
  corner: string;
  x: number;
  y: number;
  color: string;
  glowColor: string;
  desc: string;
  /** Mốc thời gian Flyview tuần tự (giây) */
  startSec: number;
  landSec: number;
  endSec: number;
  /** Điểm xuất phát trên bầu trời lúc bắt đầu Flyview */
  entryX: number;
  entryY: number;
  /** Sprite gốc quay mặt sang phải hay sang trái */
  nativeFacesRight: boolean;
}

/** Four guardian pillars in front of the Thái Hoà palace (thứ tự Flyview: Kim Quy → Kỳ Lân → Phượng Hoàng → Rồng Thần). */
export const SECRET_STATUES: readonly TulinhStatueDef[] = [
  {
    id: 'kimQuy',
    name: 'Trụ Kim Quy',
    corner: 'Tây Bắc',
    x: 13,
    y: 3,
    color: '#58D6B8',
    glowColor: 'rgba(88, 214, 184, 0.92)',
    desc: 'Kim Quy trấn Tây Bắc — giáp ngọc bền bỉ giữ vững nền đình.',
    startSec: 0.55,
    landSec: 2.40,
    endSec: 2.70,
    entryX: 1.0,
    entryY: 1.2,
    nativeFacesRight: true,
  },
  {
    id: 'kyLan',
    name: 'Trụ Kỳ Lân',
    corner: 'Tây Nam',
    x: 13,
    y: 8,
    color: '#F0B93A',
    glowColor: 'rgba(240, 185, 58, 0.94)',
    desc: 'Kỳ Lân trấn Tây Nam — bước chân cát tường ban phúc tháp canh.',
    startSec: 2.70,
    landSec: 4.55,
    endSec: 4.85,
    entryX: 1.2,
    entryY: 10.6,
    nativeFacesRight: false,
  },
  {
    id: 'phuongHoang',
    name: 'Trụ Phượng Hoàng',
    corner: 'Đông Nam',
    x: 18,
    y: 8,
    color: '#E85432',
    glowColor: 'rgba(232, 84, 50, 0.94)',
    desc: 'Phượng Hoàng trấn Đông Nam — ngọn lửa son soi sáng khắp bốn phương.',
    startSec: 4.85,
    landSec: 6.70,
    endSec: 7.00,
    entryX: 18.8,
    entryY: 10.5,
    nativeFacesRight: false,
  },
  {
    id: 'rongThan',
    name: 'Trụ Rồng Thần',
    corner: 'Đông Bắc',
    x: 18,
    y: 3,
    color: '#4CD4C0',
    glowColor: 'rgba(76, 212, 192, 0.95)',
    desc: 'Rồng Thần trấn Đông Bắc — hô phong gọi sấm vang rền đêm hội.',
    startSec: 7.00,
    landSec: 8.85,
    endSec: 9.15,
    entryX: 18.6,
    entryY: 1.3,
    nativeFacesRight: false,
  },
];

const sw = (...parts: [EnemyKind, number, number?][]): WaveGroup[] =>
  parts.map(([kind, count, hpScale]) => (hpScale !== undefined ? { kind, count, hpScale } : { kind, count }));

export const SECRET_LEVEL: LevelDef = {
  id: SECRET_LEVEL_ID,
  region: 4,
  terrainSeed: 1707,
  name: 'Đêm Hội Ngọc Vực',
  subtitle: '15 đợt · 3 Pha Trăng · Bảo Vệ Kinh Thành',
  startBamboo: 520,
  hpMul: 1.0,
  skills: { trau: true, rain: true },
  gateNames: SECRET_GATE_NAMES,
  gateAllName: SECRET_GATE_ALL_NAME,
  waveGates: [
    [0],    // Wave 1: Ngọ Môn Bắc
    [1],    // Wave 2: Ngọ Môn Nam
    [0, 1], // Wave 3: both gates
    [0],    // Wave 4: Ngọ Môn Bắc
    [0, 1], // Wave 5: both gates (phase-1 boss)
    [1],    // Wave 6: Ngọ Môn Nam (Full Moon opens)
    [0, 1], // Wave 7
    [0, 1], // Wave 8 (escorted boss)
    [0],    // Wave 9: Ngọ Môn Bắc
    [0, 1], // Wave 10 (twin masks)
    [1],    // Wave 11: Ngọ Môn Nam (Blood Moon opens)
    [0, 1], // Wave 12
    [0, 1], // Wave 13
    [0, 1], // Wave 14
    [0, 1], // Wave 15 (final boss)
  ],
  bossSlots: [
    { waveIndex: 4, tier: 'weak', kind: 'boss-ancient-tree', hpScale: 1.0 },
    { waveIndex: 7, tier: 'medium', kind: 'boss-catfish', hpScale: 1.0 },
    { waveIndex: 9, tier: 'medium', kind: 'boss-mask-red', hpScale: 1.0 },
    { waveIndex: 11, tier: 'strong', kind: 'boss-iron-tiger', hpScale: 1.1 },
    { waveIndex: 13, tier: 'strong', kind: 'boss-alpha-bear', hpScale: 1.05 },
    { waveIndex: 14, tier: 'strong', kind: 'boss-nine-tail', hpScale: 1.0 },
  ],
  // Legend: . build land, # road, = bridge, W water (lotus lake / moat), X citadel wall,
  // S guardian pillar, D Thái Hoà palace (2x2), G Ngọ Môn gate.
  map: [
    'XXXXXXXXXXXXXXXXXXXX',
    'X####.#####W.......X',
    'G#..#.#...#WXXXXXXXX',
    'X#..#.#...#WXS....SX',
    'X#..###...#=######.X',
    'X#WWWWWWWW#WX.#DD#.X',
    'X#WWWWWWWW#WX.#DD#.X',
    'X#..###...#=######.X',
    'X#..#.#...#WXS....SX',
    'G#..#.#...#WXXXXXXXX',
    'X####.#####W.......X',
    'XXXXXXXXXXXXXXXXXXXX',
  ],
  waves: [
    // Pha 1 — Trăng Thường (Đợt 1–5)
    sw(['rat', 12], ['lizard', 4]),
    sw(['rat', 10], ['tiger', 6], ['wisp', 4]),
    sw(['lizard', 8], ['venom', 6], ['shrimp', 6]),
    sw(['boar', 6], ['bear', 4], ['wasp', 8]),
    sw(['bear', 5], ['lizard', 8], ['wasp', 8], ['boss-ancient-tree', 1, 1.0]),
    // Pha 2 — Trăng Tròn (Đợt 6–10)
    sw(['shrimp', 10], ['crab', 4], ['wisp', 8]),
    sw(['tiger', 10], ['venom', 8], ['boar', 6]),
    sw(['crab', 5], ['shrimp', 12], ['wisp', 10], ['boss-catfish', 1, 1.0]),
    sw(['bear', 6], ['boar', 8], ['wasp', 12], ['venom', 8]),
    sw(['tiger', 10], ['crab', 6], ['wasp', 10], ['boss-mask-white', 1, 1.0], ['boss-mask-red', 1, 1.0]),
    // Pha 3 — Huyết Nguyệt (Đợt 11–15)
    sw(['boar', 10], ['bear', 8], ['crab', 6], ['wasp', 12]),
    sw(['venom', 12], ['tiger', 12], ['shrimp', 14], ['boss-iron-tiger', 1, 1.1]),
    sw(['crab', 8], ['bear', 8], ['boar', 10], ['wisp', 14]),
    sw(['venom', 12], ['wasp', 16], ['crab', 8], ['bear', 8], ['boss-alpha-bear', 1, 1.05], ['boss-great-wisp', 1, 1.05]),
    sw(['tiger', 12], ['crab', 8], ['venom', 10], ['wasp', 14], ['boss-nine-tail', 1, 1.0]),
  ],
};

export const SECRET_SCENE: SceneDef = {
  levelId: SECRET_LEVEL_ID,
  shrineStyle: 'palace',
  accentKinds: [],
  decor: [],
  ambient: ['ripple'],
  palette: {
    buildTile: '#8A9862',
    roadTile: '#C4B395',
    blockGround: '#6C7D5A',
    accent: '#E8B230',
    accentAlt: '#C83E2B',
    shadowInk: '#1B2A4A',
    paddy: '#6E8550',
    dryfield: '#9E8560',
    crack: '#2A1F17',
    plaza: '#D5C6A8',
    foliage: '#46613A',
    foliageDark: '#2F462A',
  },
};
