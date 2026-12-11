/**
 * Hình vẽ Rắn độc (V1-SNK-01, V1-ENM-01/02): thân dài hơn Rắn con ≥ 1.5 lần, khoang vàng hoè xen đen than
 * (gợi rắn cạp nong), đầu tam giác dẹt, mắt vàng. Chỉ vẽ — không đọc/ghi trạng thái trận.
 */
import { PAL } from '../data/palette';
import { ell, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;

/** Số điểm vệt đường dùng để vẽ (Rắn con dùng 12; 0.05 ô/điểm → thân ≈ 1 ô, dài hơn Rắn con 1.67 lần). */
export const VENOM_BODY_POINTS = 20;
const BODY_OUTLINE = 13;
const BODY_WIDTH = 8.5;
const BAND_DASH: [number, number] = [5, 4];
/** sóng uốn thân: dài hơn và nhẹ hơn Rắn con (Rắn độc chậm) */
const WAVE_AMPLITUDE_PX = 3;
const WAVE_SPEED = 4.5;
const WAVE_PHASE_PER_POINT = 0.5;
const BELLY = '#D9B55A';

/**
 * @param trail vệt toạ độ ô (x, y xen kẽ), điểm đầu là đầu rắn
 * @param tile  kích thước ô (px)
 */
export function drawVenom(
  ctx: Ctx, trail: number[], tile: number, t: number, flash: number, ox: number, oy: number,
): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, VENOM_BODY_POINTS);
  if (n < 2) return;
  const pts = bodyPoints(trail, n, tile, t, ox, oy);
  groundShadow(ctx, pts[0][0], pts[0][1] + 4, 10, 4, 0.18);
  strokePath(ctx, pts, BODY_OUTLINE, PAL.ink);
  strokePath(ctx, pts, BODY_WIDTH, C(PAL.inkSoft));
  ctx.lineCap = 'butt';
  ctx.setLineDash(BAND_DASH);
  ctx.lineDashOffset = -t * 6;
  strokePath(ctx, pts, BODY_WIDTH, C(PAL.gold), 'butt');
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
  strokePath(ctx, pts.slice(-4), 3, C(BELLY));
  drawHead(ctx, pts, t, C);
}

function bodyPoints(trail: number[], n: number, tile: number, t: number, ox: number, oy: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const x = (trail[k * 2] + ox) * tile;
    const y = (trail[k * 2 + 1] + oy) * tile;
    const k2 = Math.min(n - 1, k + 1);
    const k1 = Math.max(0, k - 1);
    // sóng uốn vuông góc hướng thân, tăng dần về đuôi
    const dx = (trail[k1 * 2] - trail[k2 * 2]) * tile;
    const dy = (trail[k1 * 2 + 1] - trail[k2 * 2 + 1]) * tile;
    const len = Math.hypot(dx, dy) || 1;
    const wob = Math.sin(t * WAVE_SPEED - k * WAVE_PHASE_PER_POINT) * WAVE_AMPLITUDE_PX * (0.35 + 0.65 * (k / n));
    pts.push([x - (dy / len) * wob, y + (dx / len) * wob]);
  }
  return pts;
}

function strokePath(
  ctx: Ctx, pts: [number, number][], width: number, color: string, cap: CanvasLineCap = 'round',
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Đầu tam giác dẹt, mắt vàng, lưỡi đỏ son thè theo nhịp. */
function drawHead(ctx: Ctx, pts: [number, number][], t: number, C: (c: string) => string): void {
  const [hx, hy] = pts[0];
  const a = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const at = (f: number, s: number): [number, number] => [hx + cos * f - sin * s, hy + sin * f + cos * s];
  const tip = at(9, 0);
  const left = at(-4, 7);
  const right = at(-4, -7);
  if (Math.sin(t * 3.5) > 0.2) {
    const [x0, y0] = at(8, 0);
    const [x1, y1] = at(14, 0);
    line(ctx, x0, y0, x1, y1, 1.3, PAL.red);
  }
  ctx.beginPath();
  ctx.moveTo(tip[0], tip[1]);
  ctx.lineTo(left[0], left[1]);
  ctx.lineTo(right[0], right[1]);
  ctx.closePath();
  ctx.fillStyle = C(PAL.inkSoft);
  ctx.fill();
  ink(ctx, 2.2);
  for (const s of [-1, 1]) {
    const [ex, ey] = at(1.5, s * 3.2);
    ell(ctx, ex, ey, 1.6, 1.3, a);
    ctx.fillStyle = C(PAL.gold);
    ctx.fill();
  }
}
