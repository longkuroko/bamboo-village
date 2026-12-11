import { describe, expect, it } from 'vitest';
import { PAL } from '../src/data/palette';
import {
  MIN_RIM_CONTRAST, NIGHT_HALO_COLOR, NIGHT_RIM_COLOR, contrastRatio, hexToRgb, nightGround, relativeLuminance,
} from '../src/game/night-contrast';

const rim = hexToRgb(NIGHT_RIM_COLOR);
/** Màu nền ô Đường, Cản (cỏ, ruộng), nước/cầu, sân đình trong `terrain.ts`. */
const GROUND = [PAL.road, '#D8D29A', '#A9B968', '#CDB07A', '#D9C79E', PAL.water];

describe('Tương phản quái ban đêm (V1-ENM-03)', () => {
  it('công thức WCAG: đen/trắng = 21', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 5);
  });

  it('viền sáng bằng hoặc sáng hơn ánh trăng #A9C6E8 (V1-FIX-01)', () => {
    expect(relativeLuminance(rim)).toBeGreaterThanOrEqual(relativeLuminance(hexToRgb(PAL.moon)));
  });

  it('viền sáng nằm cạnh vòng mực: tương phản ≥ 3:1 bất kể nền sáng tới đâu (gần đèn, trong quầng)', () => {
    expect(contrastRatio(rim, hexToRgb(NIGHT_HALO_COLOR))).toBeGreaterThanOrEqual(MIN_RIM_CONTRAST);
  });

  it('nền ban đêm không có đèn: viền sáng vẫn ≥ 3:1 trên mọi loại ô', () => {
    for (const c of GROUND) {
      expect(contrastRatio(rim, nightGround(hexToRgb(c)))).toBeGreaterThanOrEqual(MIN_RIM_CONTRAST);
    }
  });
});
