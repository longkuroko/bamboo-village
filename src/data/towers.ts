export type TowerKind = 'archer' | 'catapult' | 'drum' | 'forge';
export type TrapKind = 'spike' | 'pit';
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
}

export interface TowerDef {
  kind: TowerKind;
  name: string;
  desc: string;
  cost: number;
  upgradeCost: number;
  targets: 'ground' | 'all' | 'none';
  levels: [TowerLevelStats, TowerLevelStats];
  /** chỉ dành cho máy bắn đá */
  flightSec?: number;
  burnSec?: number;
}

export const TOWERS: Record<TowerKind, TowerDef> = {
  archer: {
    kind: 'archer',
    name: 'Chòi cung nỏ',
    desc: 'Chòi tre canh gác, nỏ bắn từng mũi tên trúng một mục tiêu.',
    cost: 50,
    upgradeCost: 60,
    targets: 'all',
    levels: [
      { damage: 10, range: 3.5, rate: 1.25 },
      { damage: 16, range: 4.0, rate: 1.6 },
    ],
  },
  catapult: {
    kind: 'catapult',
    name: 'Máy bắn đá',
    desc: 'Cần gỗ ném đá vòng cung, nổ trúng cả đám quái mặt đất.',
    cost: 90,
    upgradeCost: 100,
    targets: 'ground',
    flightSec: 0.6,
    levels: [
      { damage: 30, range: 4.5, rate: 0.4, splash: 1.0 },
      { damage: 50, range: 5.0, rate: 0.5, splash: 1.2 },
    ],
  },
  drum: {
    kind: 'drum',
    name: 'Chòi trống đồng',
    desc: 'Tiếng trống thúc quân, tăng tốc đánh cho các tháp xung quanh.',
    cost: 70,
    upgradeCost: 80,
    targets: 'none',
    levels: [
      { damage: 0, range: 2.0, rate: 0, buff: 0.25 },
      { damage: 0, range: 2.5, rate: 0, buff: 0.4 },
    ],
  },
  forge: {
    kind: 'forge',
    name: 'Lò rèn lửa',
    desc: 'Lò than phả lửa quanh mình, thiêu đốt quái mặt đất trong vùng.',
    cost: 80,
    upgradeCost: 90,
    targets: 'ground',
    burnSec: 3,
    levels: [
      { damage: 6, range: 2.0, rate: 2, burnDps: 4 },
      { damage: 9, range: 2.5, rate: 2, burnDps: 6 },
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

/** Thứ tự trên thanh xây dựng. */
export const BUILD_ORDER: BuildKind[] = ['archer', 'catapult', 'drum', 'forge', 'spike', 'pit', 'wall'];

export function buildCost(kind: BuildKind): number {
  if (kind === 'spike') return SPIKE.cost;
  if (kind === 'pit') return PIT.cost;
  if (kind === 'wall') return WALL.cost;
  return TOWERS[kind].cost;
}

export function buildName(kind: BuildKind): string {
  if (kind === 'spike') return SPIKE.name;
  if (kind === 'pit') return PIT.name;
  if (kind === 'wall') return WALL.name;
  return TOWERS[kind].name;
}

export function isTowerKind(kind: BuildKind): kind is TowerKind {
  return kind === 'archer' || kind === 'catapult' || kind === 'drum' || kind === 'forge';
}
