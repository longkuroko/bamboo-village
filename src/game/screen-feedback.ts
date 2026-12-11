/** Phản hồi khung trận khi đình mất máu (V1-VIS-03): rung ≤ 4 px/≤ 150 ms và viền đỏ son ≤ 300 ms. */
import type { EffectsProfile } from './effects';

export const SHAKE_MAX_PX = 4;
export const SHAKE_SEC = 0.15;
export const BORDER_SEC = 0.3;
const SHAKE_HZ = 38;

/**
 * Độ lệch (px CSS) của khung trận. Chỉ phụ thuộc thời gian kể từ lần trừ máu gần nhất nên nhiều lần
 * trừ máu liên tiếp không cộng dồn quá SHAKE_MAX_PX.
 */
export function shakeOffset(sinceHit: number, fx: EffectsProfile): [number, number] {
  if (!fx.screenShake || sinceHit < 0 || sinceHit >= SHAKE_SEC) return [0, 0];
  const amp = SHAKE_MAX_PX * (1 - sinceHit / SHAKE_SEC);
  const ph = sinceHit * SHAKE_HZ;
  return [Math.sin(ph * Math.PI) * amp, Math.cos(ph * Math.PI * 1.3) * amp * 0.5];
}

/** Độ đậm viền đỏ son (0 = ẩn): nháy khi bình thường, hiện tĩnh khi giảm hiệu ứng. */
export function borderAlpha(sinceHit: number, fx: EffectsProfile): number {
  if (sinceHit < 0 || sinceHit >= BORDER_SEC) return 0;
  if (!fx.borderBlink) return 0.9;
  const fade = 1 - sinceHit / BORDER_SEC;
  return (Math.floor(sinceHit / 0.06) % 2 === 0 ? 0.95 : 0.45) * fade;
}
