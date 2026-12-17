/**
 * Điện Thái Hoà — the palace that replaces the village shrine on the secret level (Bảo Vệ Kinh Thành).
 * Same 2×2 tile footprint and signature as `drawShrine` / `drawShrineTwoTier`: (x0, y0) = top-left in pixels.
 * Taking damage only shakes and flashes red; the palace is never drawn burning or broken (`business/story.md` §8).
 */
import { PAL } from '../../data/palette';
import { Ctx, INK, ell, fillInk, groundShadow, ink, line } from './draw-kit';
import { lantern } from '../sprites';
import { RoofColors, curvedRoof, tiledRoof } from './shrine-two-tier';

/** Glazed imperial-yellow roof tiles. */
const GOLD_ROOF: RoofColors = { fill: '#D9A227', shade: '#9C6A12', eave: '#F3CB6B' };
const MARBLE = '#E9E2D0';
const MARBLE_SHADE = '#C7BDA6';
const VERMILION = '#B5392B';
const LACQUER = '#7E2219';

/** Three-step white marble terrace with a central stair ramp. */
function terrace(ctx: Ctx, cx: number, y0: number): void {
  const steps: readonly [number, number, number][] = [
    [64, 104, 12],
    [58, 96, 9],
    [52, 89, 8],
  ];
  for (const [half, top, h] of steps) {
    ctx.beginPath();
    ctx.rect(cx - half, y0 + top, half * 2, h);
    fillInk(ctx, MARBLE, 2.2);
    line(ctx, cx - half + 2, y0 + top + h - 2.5, cx + half - 2, y0 + top + h - 2.5, 1.4, MARBLE_SHADE);
  }
  // balustrade posts along the top step
  for (let k = -48; k <= 48; k += 12) {
    if (Math.abs(k) < 14) continue;
    ctx.beginPath();
    ctx.rect(cx + k - 1.8, y0 + 84, 3.6, 6);
    fillInk(ctx, MARBLE, 1.2);
  }
  // central stair with a carved dragon ramp (ngự đạo)
  ctx.beginPath();
  ctx.moveTo(cx - 13, y0 + 89);
  ctx.lineTo(cx + 13, y0 + 89);
  ctx.lineTo(cx + 17, y0 + 116);
  ctx.lineTo(cx - 17, y0 + 116);
  ctx.closePath();
  fillInk(ctx, MARBLE, 2);
  ctx.beginPath();
  ctx.rect(cx - 5, y0 + 90, 10, 26);
  fillInk(ctx, MARBLE_SHADE, 1.4);
  for (let yy = y0 + 94; yy < y0 + 115; yy += 5) {
    ctx.beginPath();
    ctx.arc(cx, yy, 2.4, 0, Math.PI);
    ink(ctx, 1, '#8F8A7E');
  }
  for (const s of [-1, 1]) {
    line(ctx, cx + s * 9, y0 + 90, cx + s * 12, y0 + 115, 1.2, MARBLE_SHADE);
  }
}

/** Lower hall: vermilion walls, lattice doors, eight lacquered columns. */
function lowerHall(ctx: Ctx, cx: number, y0: number): void {
  ctx.beginPath();
  ctx.rect(cx - 50, y0 + 66, 100, 23);
  fillInk(ctx, VERMILION, 2.2);
  for (const k of [-3, -2, -1, 1, 2, 3]) {
    ctx.beginPath();
    ctx.rect(cx + k * 13 - 4.5, y0 + 70, 9, 15);
    ink(ctx, 1.2, LACQUER);
    line(ctx, cx + k * 13, y0 + 70, cx + k * 13, y0 + 85, 0.9, '#E8B230');
  }
  ctx.beginPath();
  ctx.rect(cx - 9, y0 + 69, 18, 20);
  fillInk(ctx, LACQUER, 1.8);
  line(ctx, cx, y0 + 69, cx, y0 + 89, 1, PAL.gold);
  for (const k of [-48, -35, -22, 22, 35, 48]) {
    ctx.beginPath();
    ctx.rect(cx + k - 3, y0 + 63, 6, 26);
    fillInk(ctx, LACQUER, 1.8);
    ctx.beginPath();
    ctx.rect(cx + k - 3.5, y0 + 63, 7, 3);
    fillInk(ctx, PAL.gold, 1);
  }
}

/** Upper storey with the gilded name plaque. */
function upperHall(ctx: Ctx, cx: number, y0: number): void {
  ctx.beginPath();
  ctx.rect(cx - 30, y0 + 30, 60, 19);
  fillInk(ctx, VERMILION, 2.2);
  for (const k of [-21, -12, 12, 21]) {
    ctx.beginPath();
    ctx.rect(cx + k - 3, y0 + 33, 6, 13);
    ink(ctx, 1.1, LACQUER);
  }
  for (const k of [-29, 29]) {
    ctx.beginPath();
    ctx.rect(cx + k - 3, y0 + 28, 6, 22);
    fillInk(ctx, LACQUER, 1.6);
  }
  // name plaque: lacquer board, gold frame, three gold glyph marks
  ctx.beginPath();
  ctx.rect(cx - 13, y0 + 33, 26, 12);
  fillInk(ctx, '#1E3A5F', 1.8);
  ctx.beginPath();
  ctx.rect(cx - 11, y0 + 35, 22, 8);
  ink(ctx, 1, PAL.gold);
  for (const k of [-6, 0, 6]) {
    ell(ctx, cx + k, y0 + 39, 1.8, 2.2);
    ctx.fillStyle = PAL.goldLight;
    ctx.fill();
  }
}

/** Ridge with two dragons facing a flaming pearl (lưỡng long chầu nguyệt). */
function dragonRidge(ctx: Ctx, cx: number, y: number, half: number, t: number): void {
  ctx.beginPath();
  ctx.rect(cx - half, y, half * 2, 5);
  fillInk(ctx, '#E8B230', 2);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * half, y + 3);
    ctx.quadraticCurveTo(cx + s * (half + 10), y - 1, cx + s * (half + 6), y - 12);
    ctx.quadraticCurveTo(cx + s * (half + 1), y - 6, cx + s * (half - 4), y - 2);
    fillInk(ctx, '#E8B230', 1.8);
    // small dragon body curling toward the pearl
    ctx.beginPath();
    ctx.moveTo(cx + s * (half - 6), y);
    ctx.quadraticCurveTo(cx + s * (half - 12), y - 9, cx + s * 9, y - 4);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#3FA88E';
    ctx.stroke();
  }
  const glow = 0.75 + 0.25 * Math.sin(t * 3);
  ctx.save();
  ctx.globalAlpha = 0.35 * glow;
  ell(ctx, cx, y - 6, 9, 9);
  ctx.fillStyle = '#FFD86B';
  ctx.fill();
  ctx.restore();
  ell(ctx, cx, y - 6, 5, 5);
  fillInk(ctx, PAL.goldLight, 1.8);
  ell(ctx, cx, y - 6, 2, 2);
  ctx.fillStyle = PAL.red;
  ctx.fill();
}

export function drawPalaceThaiHoa(ctx: Ctx, x0: number, y0: number, t: number, hitT: number): void {
  const hit = hitT < 0.45 ? 1 - hitT / 0.45 : 0;
  const shake = hit > 0 ? Math.sin(t * 70) * 3 * hit : 0;
  const cx = x0 + 64 + shake;
  groundShadow(ctx, cx, y0 + 118, 70, 13, 0.28);
  terrace(ctx, cx, y0);
  lowerHall(ctx, cx, y0);
  tiledRoof(ctx, cx, y0 + 46, y0 + 72, 44, 70, GOLD_ROOF);
  upperHall(ctx, cx, y0);
  tiledRoof(ctx, cx, y0 + 10, y0 + 33, 22, 48, GOLD_ROOF);
  dragonRidge(ctx, cx, y0 + 6, 22, t);
  lantern(ctx, cx - 52, y0 + 76, 1);
  lantern(ctx, cx + 52, y0 + 76, 1);
  if (hit > 0) {
    ctx.globalAlpha = 0.45 * hit;
    ctx.fillStyle = '#FF2A10';
    curvedRoof(ctx, cx, y0 + 46, y0 + 72, 44, 70);
    ctx.fill();
    curvedRoof(ctx, cx, y0 + 10, y0 + 33, 22, 48);
    ctx.fill();
    ctx.fillRect(cx - 50, y0 + 66, 100, 23);
    ctx.globalAlpha = 1;
  }
}
