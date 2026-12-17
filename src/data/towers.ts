import { FEATURES } from './features';

export type TowerKind = 'archer' | 'catapult' | 'drum' | 'forge' | 'farm' | 'barracks';
export type TrapKind = 'spike' | 'pit' | 'net' | 'flood';
export type BuildKind = TowerKind | TrapKind | 'wall';

export interface TowerLevelStats {
  damage: number;
  range: number;
  /** phát/giây (lò rèn: nhịp/giây) */
  rate: number;
  /** bán kính lan (máy bắn đá) */
  splash?: number;
  /** % tăng tốc đánh (trống đồng) */
  buff?: number;
  /** dame bỏng mỗi giây (lò rèn) */
  burnDps?: number;
  /** sản lượng Lúa mỗi đợt (Ruộng lúa) */
  ricePerWave?: number;
  /** số Dân quân cận chiến (Điếm canh) */
  militiaCount?: number;
  /** máu mỗi Dân quân */
  militiaHp?: number;
  /** thời gian hồi sinh Dân quân (giây) */
  militiaRespawn?: number;
}

export interface TowerDef {
  kind: TowerKind;
  name: string;
  /** tên riêng khi đạt cấp 3 (gộp Đá vào Tre, nâng bằng Tre) */
  tier3Name: string;
  desc: string;
  cost: number;
  upgradeCost: number;
  /** giá nâng cấp từ cấp 2 lên cấp 3 (Tre) */
  upgradeCost3: number;
  targets: 'ground' | 'all' | 'none';
  levels: [TowerLevelStats, TowerLevelStats, TowerLevelStats];
  /** chỉ dành cho máy bắn đá */
  flightSec?: number;
  burnSec?: number;
}

export const TOWERS: Record<TowerKind, TowerDef> = {
  archer: {
    kind: 'archer',
    name: 'Chòi cung nỏ',
    tier3Name: 'Nỏ liên châu',
    desc: 'Chòi tre canh gác, nỏ bắn từng mũi tên trúng một mục tiêu.',
    cost: 50,
    upgradeCost: 60,
    upgradeCost3: 110,
    targets: 'all',
    levels: [
      { damage: 10, range: 3.5, rate: 1.25 },
      { damage: 16, range: 4.0, rate: 1.6 },
      { damage: 22, range: 4.5, rate: 2.2 },
    ],
  },
  catapult: {
    kind: 'catapult',
    name: 'Máy bắn đá',
    tier3Name: 'Pháo đá hộc',
    desc: 'Cần gỗ ném đá vòng cung, nổ trúng cả đám quái mặt đất.',
    cost: 90,
    upgradeCost: 100,
    upgradeCost3: 170,
    targets: 'ground',
    flightSec: 0.6,
    levels: [
      { damage: 30, range: 4.5, rate: 0.4, splash: 1.0 },
      { damage: 50, range: 5.0, rate: 0.5, splash: 1.2 },
      { damage: 75, range: 5.5, rate: 0.6, splash: 1.45 },
    ],
  },
  drum: {
    kind: 'drum',
    name: 'Chòi trống đồng',
    tier3Name: 'Trống hội',
    desc: 'Tiếng trống thúc quân, tăng tốc đánh cho các tháp xung quanh.',
    cost: 70,
    upgradeCost: 80,
    upgradeCost3: 140,
    targets: 'none',
    levels: [
      { damage: 0, range: 2.0, rate: 0, buff: 0.25 },
      { damage: 0, range: 2.5, rate: 0, buff: 0.4 },
      { damage: 0, range: 3.0, rate: 0, buff: 0.55 },
    ],
  },
  forge: {
    kind: 'forge',
    name: 'Lò rèn lửa',
    tier3Name: 'Lò ba ống bễ',
    desc: 'Lò than phả lửa quanh mình, thiêu đốt quái mặt đất trong vùng.',
    cost: 80,
    upgradeCost: 90,
    upgradeCost3: 155,
    targets: 'ground',
    burnSec: 3,
    levels: [
      { damage: 6, range: 2.0, rate: 2, burnDps: 4 },
      { damage: 9, range: 2.5, rate: 2, burnDps: 6 },
      { damage: 13, range: 3.0, rate: 2.2, burnDps: 9 },
    ],
  },
  farm: {
    kind: 'farm',
    name: 'Ruộng lúa',
    tier3Name: 'Ruộng bậc thang',
    desc: 'Canh tác cuối mỗi đợt thu hoạch Lúa để sửa máu đình làng.',
    cost: 65,
    upgradeCost: 75,
    upgradeCost3: 125,
    targets: 'none',
    levels: [
      { damage: 0, range: 0, rate: 0, ricePerWave: 12 },
      { damage: 0, range: 0, rate: 0, ricePerWave: 20 },
      { damage: 0, range: 0, rate: 0, ricePerWave: 32 },
    ],
  },
  barracks: {
    kind: 'barracks',
    name: 'Điếm canh',
    tier3Name: 'Điếm tuần đinh',
    desc: 'Gọi 3 dân quân cầm giáo tre ra đường gần nhất chặn và đánh cận chiến quái đất.',
    cost: 75,
    upgradeCost: 85,
    upgradeCost3: 145,
    targets: 'ground',
    levels: [
      { damage: 9, range: 2.6, rate: 1.0, militiaCount: 3, militiaHp: 90, militiaRespawn: 9 },
      { damage: 14, range: 3.0, rate: 1.15, militiaCount: 3, militiaHp: 145, militiaRespawn: 8 },
      { damage: 21, range: 3.4, rate: 1.3, militiaCount: 3, militiaHp: 220, militiaRespawn: 7 },
    ],
  },
};

export interface TrapDef {
  kind: TrapKind | 'wall';
  name: string;
  desc: string;
  cost: number;
}

export const SPIKE = {
  kind: 'spike' as const,
  name: 'Cọc nhọn',
  desc: 'Cọc tre vót nhọn, đâm mỗi con quái bước qua cho tới khi gãy.',
  cost: 30,
  damage: 15,
  durability: 8,
};

export const PIT = {
  kind: 'pit' as const,
  name: 'Hố chông',
  desc: 'Hố ngụy trang dùng một lần: quái nhỏ sập chết ngay, quái lớn trọng thương.',
  cost: 40,
  damage: 120,
};

export const WALL = {
  kind: 'wall' as const,
  name: 'Luỹ tre',
  desc: 'Bụi tre dày chắn đường, buộc quái đi vòng hoặc dừng lại phá.',
  cost: 20,
  hp: 150,
};

export const NET = {
  kind: 'net' as const,
  name: 'Lưới đánh cá',
  desc: 'Lưới sợi gai bà Nhàn đan: trói chân quái đất 2 giây (bắt Tôm binh đau gấp bội), dùng được 3 lần.',
  cost: 35,
  damage: 12,
  shrimpDamage: 28,
  durability: 3,
  rootSec: 2.0,
  bossSlowSec: 2.5,
};

export const FLOOD = {
  kind: 'flood' as const,
  name: 'Ruộng ngập nước',
  desc: 'Tháo bờ cho nước tràn qua đường: làm quái đi bộ lội bùn chậm 45% và dập ngay hiệu ứng Bỏng, tồn tại vĩnh viễn.',
  cost: 45,
  slowMul: 0.55,
  waterEnemySlowMul: 0.85,
};

/** Thứ tự trên thanh xây dựng (giữ phím 1–9 cho công trình cũ, phím 0 cho mục thứ 10). */
export const BUILD_ORDER: BuildKind[] = ['archer', 'catapult', 'drum', 'forge', 'spike', 'pit', 'wall', 'farm', 'barracks', 'net', 'flood'];

/** Công trình đang bật theo cờ dữ liệu (Ruộng lúa phụ thuộc cờ `riceRepair`). */
export function isBuildEnabled(kind: BuildKind): boolean {
  return kind !== 'farm' || FEATURES.riceRepair;
}

/** Thanh xây dựng thực tế (đã lọc công trình bị tắt) — phím 1..N đánh theo danh sách này. */
export function activeBuildOrder(): BuildKind[] {
  return BUILD_ORDER.filter(isBuildEnabled);
}

/** Công trình mở khoá từ Vùng 2 (Núi rừng, Màn 5+). */
export function isRegion2Build(kind: BuildKind): boolean {
  return kind === 'farm' || kind === 'barracks';
}

/** Bẫy mở khoá từ Vùng 3 (Sông nước, Màn 9+). */
export function isRegion3Build(kind: BuildKind): boolean {
  return kind === 'net';
}

/** Bẫy mở khoá từ Vùng 4 (Đình làng cổ, Màn 13+). */
export function isRegion4Build(kind: BuildKind): boolean {
  return kind === 'flood';
}

export function buildCost(kind: BuildKind): number {
  if (kind === 'spike') return SPIKE.cost;
  if (kind === 'pit') return PIT.cost;
  if (kind === 'net') return NET.cost;
  if (kind === 'flood') return FLOOD.cost;
  if (kind === 'wall') return WALL.cost;
  return TOWERS[kind].cost;
}

export function buildName(kind: BuildKind): string {
  if (kind === 'spike') return SPIKE.name;
  if (kind === 'pit') return PIT.name;
  if (kind === 'net') return NET.name;
  if (kind === 'flood') return FLOOD.name;
  if (kind === 'wall') return WALL.name;
  return TOWERS[kind].name;
}

export function isTowerKind(kind: BuildKind): kind is TowerKind {
  return kind === 'archer' || kind === 'catapult' || kind === 'drum' || kind === 'forge' || kind === 'farm' || kind === 'barracks';
}
