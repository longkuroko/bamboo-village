/**
 * Đình làng mái hai tầng, đầu đao cong (V1-SCN-06) — thay đình MVP ở Màn 4.
 * Cùng vùng 2×2 ô, cùng chữ ký hàm với `drawShrine` (sprites.ts): (x0, y0) = góc trên trái theo pixel.
 * Không vẽ bàn thờ/tượng thờ; mất máu chỉ rung và chớp đỏ, không bao giờ vẽ đổ/cháy/vỡ (`business/story.md` §8).
 */
import { PAL } from '../../data/palette';
import { Ctx, INK, ell, fillInk, groundShadow, ink, line } from './draw-kit';
import { lantern } from '../sprites';

const TILE_DARK = '#5B4136';
const TILE_SHADE = '#3E2A22';

/** Mái cong: các đầu đao hếch lên ở hai mép. `y` = chân mái (mép dưới), `top` = nóc, `half` = nửa bề rộng. */
export function curvedRoof(ctx: Ctx, cx: number, top: number, y: number, topHalf: number, half: number): void {
  const lift = 9;
  ctx.beginPath();
  ctx.moveTo(cx - topHalf, top);
  ctx.lineTo(cx + topHalf, top);
  ctx.quadraticCurveTo(cx + half * 0.8, top + (y - top) * 0.7, cx + half, y - lift);
  ctx.quadraticCurveTo(cx + half + 4, y - lift - 7, cx + half - 3, y - lift - 12);
  ctx.quadraticCurveTo(cx + half - 4, y + 2, cx + half - 14, y + 2);
  ctx.lineTo(cx - half + 14, y + 2);
  ctx.quadraticCurveTo(cx - half + 4, y + 2, cx - half + 3, y - lift - 12);
  ctx.quadraticCurveTo(cx - half - 4, y - lift - 7, cx - half, y - lift);
  ctx.quadraticCurveTo(cx - half * 0.8, top + (y - top) * 0.7, cx - topHalf, top);
  ctx.closePath();
}

/** Roof tile colours: base fill, tile-row stroke and eave trim. */
export interface RoofColors {
  fill: string;
  shade: string;
  eave: string;
}

const DARK_ROOF: RoofColors = { fill: TILE_DARK, shade: TILE_SHADE, eave: PAL.woodLight };

export function tiledRoof(
  ctx: Ctx,
  cx: number,
  top: number,
  y: number,
  topHalf: number,
  half: number,
  colors: RoofColors = DARK_ROOF,
): void {
  curvedRoof(ctx, cx, top, y, topHalf, half);
  ctx.fillStyle = colors.fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  const rows = Math.max(2, Math.round((y - top) / 7));
  for (let r = 0; r < rows; r++) {
    const yy = top + 3 + r * 7;
    for (let k = -10; k <= 10; k++) {
      ctx.beginPath();
      ctx.arc(cx + k * 8 + (r % 2) * 4, yy, 4.2, 0, Math.PI);
      ink(ctx, 1, colors.shade);
    }
  }
  ctx.fillStyle = colors.eave;
  ctx.fillRect(cx - half - 6, y - 6, half * 2 + 12, 5);
  ctx.restore();
  curvedRoof(ctx, cx, top, y, topHalf, half);
  ink(ctx, 3);
}

function ridgeOrnament(ctx: Ctx, cx: number, y: number, half: number): void {
  ctx.beginPath();
  ctx.rect(cx - half, y, half * 2, 6);
  fillInk(ctx, PAL.stoneLight, 2);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * half, y + 2);
    ctx.quadraticCurveTo(cx + s * (half + 9), y - 2, cx + s * (half + 6), y - 11);
    ctx.quadraticCurveTo(cx + s * (half + 2), y - 6, cx + s * (half - 3), y - 3);
    fillInk(ctx, PAL.stoneLight, 2);
  }
}

function columns(ctx: Ctx, cx: number, xs: readonly number[], top: number, bottom: number): void {
  for (const k of xs) {
    ctx.beginPath();
    ctx.rect(cx + k - 3.5, top, 7, bottom - top);
    fillInk(ctx, PAL.red, 2);
  }
}

export function drawShrineTwoTier(ctx: Ctx, x0: number, y0: number, t: number, hitT: number): void {
  const hit = hitT < 0.45 ? 1 - hitT / 0.45 : 0;
  const shake = hit > 0 ? Math.sin(t * 70) * 3 * hit : 0;
  const cx = x0 + 64 + shake;
  groundShadow(ctx, cx, y0 + 116, 66, 13, 0.25);
  // nền đá hai bậc
  ctx.beginPath();
  ctx.moveTo(cx - 56, y0 + 94);
  ctx.lineTo(cx + 56, y0 + 94);
  ctx.lineTo(cx + 62, y0 + 106);
  ctx.lineTo(cx - 62, y0 + 106);
  ctx.closePath();
  fillInk(ctx, PAL.stoneLight, 2.5);
  ctx.beginPath();
  ctx.rect(cx - 62, y0 + 106, 124, 9);
  fillInk(ctx, PAL.stone, 2.5);
  ctx.beginPath();
  ctx.rect(cx - 14, y0 + 106, 28, 10);
  fillInk(ctx, PAL.stoneLight, 2);
  line(ctx, cx - 14, y0 + 111, cx + 14, y0 + 111, 1.2, INK);
  // tường tầng dưới: gỗ, cửa bức bàn, cột đỏ
  ctx.beginPath();
  ctx.rect(cx - 52, y0 + 72, 104, 22);
  fillInk(ctx, PAL.wood, 2.2);
  for (const k of [-3, -2, -1, 1, 2, 3]) {
    ctx.beginPath();
    ctx.rect(cx + k * 14 - 5, y0 + 76, 10, 15);
    ink(ctx, 1.2, PAL.woodDark);
  }
  ctx.beginPath();
  ctx.rect(cx - 8, y0 + 75, 16, 19);
  fillInk(ctx, '#3A2516', 1.8);
  columns(ctx, cx, [-50, -26, 26, 50], y0 + 68, y0 + 94);
  // mái tầng 1
  tiledRoof(ctx, cx, y0 + 52, y0 + 78, 44, 68);
  // tường tầng trên: thu nhỏ, cửa chấn song
  ctx.beginPath();
  ctx.rect(cx - 30, y0 + 34, 60, 19);
  fillInk(ctx, PAL.wood, 2.2);
  for (const k of [-16, -5.5, 5.5, 16]) {
    ctx.beginPath();
    ctx.rect(cx + k - 3.5, y0 + 37, 7, 13);
    ink(ctx, 1.1, PAL.woodDark);
    line(ctx, cx + k, y0 + 37, cx + k, y0 + 50, 1, PAL.woodDark);
  }
  columns(ctx, cx, [-30, 30], y0 + 32, y0 + 54);
  ctx.beginPath();
  ctx.rect(cx - 12, y0 + 40, 24, 10);
  fillInk(ctx, PAL.red, 1.8);
  ctx.beginPath();
  ctx.rect(cx - 9, y0 + 42.5, 18, 5);
  ink(ctx, 1, PAL.gold);
  // mái tầng 2 (nóc)
  tiledRoof(ctx, cx, y0 + 12, y0 + 36, 22, 46);
  ridgeOrnament(ctx, cx, y0 + 8, 22);
  ell(ctx, cx, y0 + 4, 6, 6);
  fillInk(ctx, PAL.gold, 2);
  ell(ctx, cx, y0 + 4, 2.6, 2.6);
  ctx.fillStyle = PAL.red;
  ctx.fill();
  // đèn lồng dưới hai đầu mái tầng 1
  lantern(ctx, cx - 50, y0 + 80, 1);
  lantern(ctx, cx + 50, y0 + 80, 1);
  if (hit > 0) {
    ctx.globalAlpha = 0.45 * hit;
    ctx.fillStyle = '#FF2A10';
    curvedRoof(ctx, cx, y0 + 52, y0 + 78, 44, 68);
    ctx.fill();
    curvedRoof(ctx, cx, y0 + 12, y0 + 36, 22, 46);
    ctx.fill();
    ctx.fillRect(cx - 52, y0 + 72, 104, 22);
    ctx.globalAlpha = 1;
  }
}
