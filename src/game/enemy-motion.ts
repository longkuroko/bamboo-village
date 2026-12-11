/**
 * Kiểu di chuyển riêng của từng quái (V1-ENM-02) — CHỈ phần vẽ. Trả độ lệch so với vị trí logic;
 * vị trí logic, tốc độ và vùng trúng đạn không đổi. Độ lệch ≤ 0.15 ô (~9.6 px).
 */
import type { EnemyKind } from '../data/enemies';

export interface Motion {
  /** độ lệch vị trí (px thế giới) */
  dx: number;
  dy: number;
  /** xoay thêm quanh tâm (rad) */
  rot: number;
  /** nhân độ mờ (1 = không đổi) */
  alpha: number;
  /** co giãn quanh tâm */
  scale: number;
}

export const NO_MOTION: Motion = { dx: 0, dy: 0, rot: 0, alpha: 1, scale: 1 };
/** Trần độ lệch (px): 0.15 ô × 64 px. */
export const MAX_MOTION_OFFSET_PX = 9.6;

const TAU = Math.PI * 2;
/** Chuột lon ton: ≥ 4 nhịp nhún/giây */
export const RAT_HOP_HZ = 4.5;
/** Ma trơi chập chờn: chu kỳ mờ tỏ 1–2 s */
export const WISP_FADE_PERIOD_SEC = 1.5;
export const WISP_BOB_PERIOD_SEC = 1.3;
/** Cọp chồm "vồ" mỗi 2–3 s, kéo dài ≤ 0.3 s */
export const TIGER_POUNCE_PERIOD_SEC = 2.5;
export const TIGER_POUNCE_SEC = 0.3;

/**
 * @param t       thời gian (giây) đã cộng lệch pha riêng từng con
 * @param angle   hướng đi (rad)
 * @param moving  đang di chuyển (đứng phá luỹ/choáng thì không nhún, không vồ)
 */
export function enemyMotion(kind: EnemyKind, t: number, angle: number, moving: boolean): Motion {
  switch (kind) {
    case 'rat': {
      if (!moving) return NO_MOTION;
      const hop = Math.abs(Math.sin(Math.PI * RAT_HOP_HZ * t));
      return { dx: 0, dy: -hop * 3, rot: Math.sin(TAU * RAT_HOP_HZ * t) * 0.07, alpha: 1, scale: 1 };
    }
    case 'wisp': {
      const fade = 0.5 + 0.5 * Math.sin((TAU * t) / WISP_FADE_PERIOD_SEC);
      return { dx: 0, dy: Math.sin((TAU * t) / WISP_BOB_PERIOD_SEC) * 5, rot: 0, alpha: 0.6 + 0.4 * fade, scale: 1 };
    }
    case 'tiger': {
      if (!moving) return NO_MOTION;
      const phase = t % TIGER_POUNCE_PERIOD_SEC;
      if (phase >= TIGER_POUNCE_SEC) return NO_MOTION;
      const k = Math.sin((Math.PI * phase) / TIGER_POUNCE_SEC);
      return { dx: Math.cos(angle) * 6 * k, dy: Math.sin(angle) * 6 * k - 2 * k, rot: 0, alpha: 1, scale: 1 + 0.12 * k };
    }
    case 'lizard': {
      if (!moving) return NO_MOTION;
      const sway = Math.sin(t * 6.5);
      return { dx: -Math.sin(angle) * sway * 3, dy: Math.cos(angle) * sway * 3, rot: sway * 0.06, alpha: 1, scale: 1 };
    }
    default:
      return NO_MOTION;
  }
}
