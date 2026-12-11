import { PAL } from '../data/palette';

type Ctx = CanvasRenderingContext2D;

const RING_COUNT = 2;
const RING_PERIOD_SEC = 1.6;

/** Gợn nước quanh đầu Thuồng luồng con (V1-ENM-02): hai vành elip nở dần rồi mờ, nét mực mảnh. */
export function drawWaterRipple(ctx: Ctx, x: number, y: number, t: number): void {
  ctx.save();
  ctx.lineWidth = 2;
  for (let k = 0; k < RING_COUNT; k++) {
    const f = (t / RING_PERIOD_SEC + k / RING_COUNT) % 1;
    ctx.globalAlpha = 0.55 * (1 - f);
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 18 + f * 26, 7 + f * 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.waterDark;
    ctx.stroke();
  }
  ctx.restore();
}
