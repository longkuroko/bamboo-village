/** Pure timeline of the Tứ Linh painting reveal (no DOM): guardian entry paths and key moments. */
import type { GuardianId } from '../data/level-secret';

export const W = 560;
export const H = 373;
export const TAU = Math.PI * 2;
export const CX = W / 2;
export const CY = 150;
export const ORDER: readonly GuardianId[] = ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'];

export interface Slot {
  /** final position in the painting */
  x: number;
  y: number;
  /** where the guardian enters from (off canvas) */
  fromX: number;
  fromY: number;
  flip: boolean;
}

export const SLOTS: Record<GuardianId, Slot> = {
  kimQuy: { x: 100, y: 232, fromX: -70, fromY: 360, flip: false },
  kyLan: { x: 460, y: 232, fromX: 630, fromY: 360, flip: true },
  phuongHoang: { x: 106, y: 96, fromX: -70, fromY: -50, flip: false },
  rongThan: { x: 454, y: 96, fromX: 630, fromY: -50, flip: true },
};

export const FLY_START = 0.7;
export const FLY_STAGGER = 0.9;
export const FLY_DUR = 2.3;
/** the moment the last guardian lands; the finale starts here */
export const LAND_ALL = FLY_START + FLY_STAGGER * (ORDER.length - 1) + FLY_DUR;
export const TITLE_DELAY = 0.5;
export const REVEAL_SEC = LAND_ALL + TITLE_DELAY + 0.9;
/** any time past the reveal renders the final painting */
export const FINAL_T = REVEAL_SEC + 10;

export interface Pose {
  x: number;
  y: number;
  scale: number;
  alpha: number;
  /** flight progress 0..1 */
  u: number;
}

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const easeOut = (u: number): number => 1 - (1 - u) ** 3;

/** Guardian pose at time `t` seconds; `null` before it enters. */
export function guardianPose(id: GuardianId, t: number): Pose | null {
  const s = SLOTS[id];
  const start = FLY_START + FLY_STAGGER * ORDER.indexOf(id);
  if (t < start) return null;
  const u = clamp01((t - start) / FLY_DUR);
  const e = easeOut(u);
  const dx = s.x - s.fromX;
  const dy = s.y - s.fromY;
  const len = Math.hypot(dx, dy) || 1;
  // swirl sideways while flying, vanishing as the guardian lands
  const swirl = Math.sin(u * TAU) * 70 * (1 - u);
  return {
    x: s.fromX + dx * e + (-dy / len) * swirl,
    y: s.fromY + dy * e + (dx / len) * swirl,
    scale: 1 + 0.3 * (1 - e),
    alpha: clamp01(u * 5),
    u,
  };
}
