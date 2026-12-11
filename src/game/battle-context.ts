import type { DifficultyDef } from '../data/difficulty';
import type { LevelDef } from '../data/levels';
import type { Fx } from './fx';
import type { Grid } from './grid';
import type { WallInfo } from './path';
import type { Enemy, GameEvent, Phase, Structure } from './types';

export interface DamageOptions {
  ignoreArmor?: boolean;
  silent?: boolean;
}

/**
 * Phần trạng thái/việc của trận mà các hệ thống con (kỹ năng, tháp, quái, xây dựng) cần từ `Game`.
 * Các hệ thống phụ thuộc interface này thay vì lớp `Game` cụ thể (đảo phụ thuộc).
 */
export interface BattleContext {
  readonly level: LevelDef;
  readonly diff: DifficultyDef;
  readonly grid: Grid;
  readonly fx: Fx;
  readonly walls: WallInfo;
  readonly structAt: (Structure | undefined)[];
  readonly structures: Structure[];
  readonly enemies: Enemy[];
  readonly phase: Phase;
  readonly waveIndex: number;
  bamboo: number;
  allocId(): number;
  emit(e: GameEvent): void;
  damage(e: Enemy, raw: number, opts?: DamageOptions): void;
  kill(e: Enemy, reward: boolean): void;
  /** Quái chạm đình: trừ máu đình, có thể thua. */
  reachShrine(e: Enemy): void;
  removeStructure(s: Structure): void;
}
