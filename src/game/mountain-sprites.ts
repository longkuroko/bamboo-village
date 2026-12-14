/**
 * Hình vẽ quái & boss Vùng 2 — Núi rừng (Canvas 2D, phong cách tranh Đông Hồ):
 *  - Gấu ngựa (`drawBear`): thân nâu đen chắc nịch, vầng trăng kem trên ngực, hai tai tròn
 *  - Ong vò vẽ (`drawWasp`): quái bay sọc vàng hoè - đen than, đôi cánh kem rung nhanh
 *  - Boss Cọp Ba Móng (`drawBossTiger`): cọp chúa lớn vằn đậm, sẹo trán, vòng bẫy sắt đứt + 3 móng trắng nổi bật
 * Chỉ vẽ — không đọc/ghi trạng thái trận.
 */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
type Leg = [number, number, number];
const INK = PAL.ink;

// ───────────────────────── Gấu ngựa ─────────────────────────

const BEAR_FUR = '#3A2D25';
const BEAR_MUZZLE = '#B08A64';

export function drawBear(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 7, 23, 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.3);
  // 4 bàn chân to có vuốt
  for (const [lx, ly, ph] of [[12, -14, 0], [12, 14, Math.PI], [-12, -13, Math.PI], [-12, 13, 0]] as Leg[]) {
    const px = lx + Math.sin(walk * 1.3 + ph) * 4;
    ell(ctx, px, ly, 6.2, 4.8);
    fillInk(ctx, C('#2A1F17'), 2);
  }
  // đuôi tròn nhỏ
  ell(ctx, -20, sw * 1.5, 4.2, 3.6);
  fillInk(ctx, C(BEAR_FUR), 1.8);
  // thân tròn vạm vỡ
  ell(ctx, -1, 0, 21, 15.5);
  fillInk(ctx, C(BEAR_FUR), 2.8);
  // vầng trăng kem đặc trưng của Gấu ngựa trên vai/ngực
  ctx.beginPath();
  ctx.arc(8, 0, 8.5, -1.05, 1.05);
  ctx.arc(4.5, 0, 6.5, 1.05, -1.05, true);
  ctx.closePath();
  fillInk(ctx, C(PAL.white), 1.4);
  // đầu gấu tròn
  ell(ctx, 18, 0, 11, 10.5);
  fillInk(ctx, C('#44352B'), 2.6);
  // hai tai tròn
  for (const s of [-1, 1]) {
    ell(ctx, 13, s * 10, 4.6, 4.4);
    fillInk(ctx, C(BEAR_FUR), 2);
    ell(ctx, 13, s * 10, 2, 2);
    ctx.fillStyle = C(BEAR_MUZZLE);
    ctx.fill();
  }
  // mõm sáng + mũi đen
  ell(ctx, 25, 0, 5.5, 5);
  fillInk(ctx, C(BEAR_MUZZLE), 1.8);
  ell(ctx, 29, 0, 2.5, 3);
  ctx.fillStyle = INK;
  ctx.fill();
  // mắt tròn cau có
  for (const s of [-1, 1]) {
    ell(ctx, 20, s * 4.2, 2, 1.8);
    ctx.fillStyle = PAL.white;
    ctx.fill();
    ell(ctx, 20.6, s * 4.2, 1.1, 1.1);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  ctx.restore();
}

// ───────────────────────── Ong vò vẽ (bay) ─────────────────────────

export function drawWasp(ctx: Ctx, x: number, y: number, angle: number, t: number, flash: number): void {
  const C = painter(flash);
  const hover = Math.sin(t * 7) * 4;
  const cy = y - 16 + hover;
  groundShadow(ctx, x, y + 6, 10, 4, 0.16);
  ctx.save();
  ctx.translate(x, cy);
  ctx.rotate(angle);
  const flutter = Math.sin(t * 30) * 0.28;
  // đôi cánh kem rung nhanh
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.rotate(s * (0.45 + flutter));
    ell(ctx, -2, s * 12, 12, 4.5, s * 0.2);
    fillInk(ctx, C(PAL.white), 1.8);
    line(ctx, -8, s * 11, 5, s * 13, 1, INK);
    ctx.restore();
  }
  // bụng sọc vàng hoè – đen than + ngòi nhọn
  ell(ctx, -10, 0, 11.5, 6.8);
  fillInk(ctx, C(PAL.gold), 2.4);
  for (const sx of [-15, -10, -5]) {
    line(ctx, sx, -5.5, sx, 5.5, 3.2, INK);
  }
  ctx.beginPath();
  ctx.moveTo(-21, -2);
  ctx.lineTo(-27, 0);
  ctx.lineTo(-21, 2);
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
  // ngực đậm + đầu vàng
  ell(ctx, 3, 0, 6.2, 5.8);
  fillInk(ctx, C('#2A1F17'), 2.2);
  ell(ctx, 11, 0, 5, 5.2);
  fillInk(ctx, C(PAL.gold), 2);
  // mắt & râu cong
  for (const s of [-1, 1]) {
    ell(ctx, 12.5, s * 2.6, 1.8, 2.2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(15, s * 2);
    ctx.quadraticCurveTo(20, s * 6, 18, s * 9);
    ink(ctx, 1.4);
  }
  ctx.restore();
}

// ───────────────────────── Boss Cọp Ba Móng (Màn 8) ─────────────────────────

export function drawBossTiger(
  ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number, enraged = false,
): void {
  const C = painter(flash);
  const coat = enraged ? '#C94B26' : '#D87624';
  const paw = enraged ? '#DF6A3C' : '#E9A14D';
  groundShadow(ctx, x, y + 10, 34, 12, 0.25);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(1.38, 1.38);
  const sw = Math.sin(walk * (enraged ? 2.4 : 1.5));
  // đuôi dày cong đầu kem
  const tailPath = (): void => {
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.bezierCurveTo(-30, sw * 9, -38, -sw * 9, -46, sw * 6);
  };
  tailPath();
  ink(ctx, 10.5);
  tailPath();
  ink(ctx, 6.5, C(coat));
  ell(ctx, -46, sw * 6, 3.8, 3.8);
  fillInk(ctx, C('#FFF3DC'), 2);
  // 4 chân to; chân trước trái mang vòng bẫy sắt đứt + 3 móng trắng nổi bật
  for (const [lx, ly, ph, shackled] of [
    [14, -15, 0, true], [14, 15, Math.PI, false], [-14, -14, Math.PI, false], [-14, 14, 0, false],
  ] as [number, number, number, boolean][]) {
    const px = lx + Math.sin(walk * (enraged ? 2.4 : 1.5) + ph) * 5;
    ell(ctx, px, ly, 7.2, 5.2);
    fillInk(ctx, C(paw), 2.2);
    if (shackled) {
      // vòng sắt bẫy đứt (chi tiết cốt truyện Màn 8)
      line(ctx, px - 3, ly - 5, px - 3, ly + 5, 3.2, '#4A4640');
      for (const cy of [-2.4, 0, 2.4]) {
        line(ctx, px + 5.5, ly + cy, px + 9.5, ly + cy, 1.8, PAL.white);
      }
    }
  }
  // thân cọp chúa vạm vỡ + vằn đậm
  ell(ctx, 2, 0, 24, 15.5);
  fillInk(ctx, C(coat), 3);
  for (const sx of [-11, -3, 5, 12]) {
    line(ctx, sx, -13, sx - 2, -4, 3.2, INK);
    line(ctx, sx, 13, sx - 2, 4, 3.2, INK);
  }
  // bờm cổ trắng kem + đầu uy nghi
  ell(ctx, 18, 0, 12, 14);
  fillInk(ctx, C('#FFF3DC'), 2.2);
  ell(ctx, 23, 0, 12, 11.5);
  fillInk(ctx, C(coat), 2.8);
  for (const s of [-1, 1]) {
    ell(ctx, 17, s * 10.5, 4.4, 3.8);
    fillInk(ctx, C(coat), 2);
    ell(ctx, 26, s * 4.5, 3.2, 2.6);
    fillInk(ctx, enraged ? '#FFCC33' : '#FFF8EA', 1.4);
    ell(ctx, 27, s * 4.5, 1.2, 1.6);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  // vết sẹo trán đặc trưng
  line(ctx, 19, -4, 24, 3, 2, PAL.red);
  ell(ctx, 33, 0, 3, 4);
  fillInk(ctx, C('#B33A2B'), 1.5);
  ctx.restore();
}
