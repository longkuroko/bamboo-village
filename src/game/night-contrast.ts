/**
 * Hằng số và phép đo tương phản ban đêm (V1-ENM-03). Dùng chung cho lớp ánh sáng (render) và test:
 * viền ánh trăng quanh quái + vòng mực ngoài cùng, để viền đọc được cả trên ô sáng (gần đèn, tháp, đình).
 */
import { PAL } from '../data/palette';

/** Viền sáng quái ban đêm: sáng hơn ánh trăng `#A9C6E8` (V1-FIX-01). */
export const NIGHT_RIM_COLOR = '#C6DAF2';
export const NIGHT_RIM_CSS_PX = 2.5;
/** Vòng mực mảnh ngoài viền sáng: viền luôn nằm cạnh màu tối dù nền bị đèn làm sáng. */
export const NIGHT_HALO_COLOR: string = PAL.ink;
export const NIGHT_HALO_CSS_PX = 1.5;
/** Ngưỡng tương phản WCAG tối thiểu giữa viền và nền ngay cạnh (V1-ENM-03). */
export const MIN_RIM_CONTRAST = 3;

/** Phủ ánh trăng xanh (multiply) và lớp tối (bị đèn khoét) — đúng như `Renderer.drawLighting`. */
export const NIGHT_MOON_TINT = { rgb: [118, 146, 214], alpha: 0.52 } as const;
export const NIGHT_DARK_LAYER = { rgb: [10, 18, 48], alpha: 0.44 } as const;

type Rgb = readonly [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channelLinear(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance([r, g, b]: Rgb): number {
  return 0.2126 * channelLinear(r) + 0.7152 * channelLinear(g) + 0.0722 * channelLinear(b);
}

/** Tỉ lệ tương phản WCAG 2.x giữa hai màu (1–21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Màu nền sau lớp đêm đầy đủ (night = 1), ở chỗ không có đèn. */
export function nightGround(base: Rgb): Rgb {
  const out = base.map((v, i) => {
    const tinted = v * (1 - NIGHT_MOON_TINT.alpha + (NIGHT_MOON_TINT.alpha * NIGHT_MOON_TINT.rgb[i]) / 255);
    return tinted * (1 - NIGHT_DARK_LAYER.alpha) + NIGHT_DARK_LAYER.rgb[i] * NIGHT_DARK_LAYER.alpha;
  });
  return out as unknown as Rgb;
}
