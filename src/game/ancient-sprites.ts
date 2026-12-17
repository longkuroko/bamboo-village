/**
 * Hình vẽ quái, boss cuối & bẫy Vùng 4 — Đình làng cổ (Canvas 2D, phong cách tranh Đông Hồ):
 *  - Cua tướng (`drawCrab`): mai đỏ son – chàm, càng to như cái cuốc giơ che cho Tôm binh quanh mình
 *  - Boss cuối Thuồng luồng (`drawBossDragon`): chúa Vực Ngân thân dài uy nghi, bờm nước & sừng vàng kim (3 pha)
 *  - Ruộng ngập nước / Lũ dâng (`drawFloodTile`): mặt nước bùn xanh chàm, bờ đắp đất & gợn sóng
 * Chỉ vẽ — không đọc/ghi trạng thái trận, 0 DOM.
 */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, ink, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

// ───────────────────────── Ruộng ngập nước & Lũ dâng ─────────────────────────

export function drawFloodTile(ctx: Ctx, cx: number, cy: number, t: number, isSurge = false): void {
  const half = 28;
  ctx.save();
  ctx.fillStyle = isSurge ? 'rgba(30, 51, 80, 0.35)' : '#8E6B3E';
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = isSurge ? 1.5 : 2;
  ctx.beginPath();
  ctx.roundRect(cx - half, cy - half, half * 2, half * 2, 7);
  ctx.fill();
  if (!isSurge) ctx.stroke();

  ctx.fillStyle = isSurge ? 'rgba(47, 75, 110, 0.72)' : '#395A7A';
  ctx.beginPath();
  ctx.roundRect(cx - half + 4, cy - half + 4, (half - 4) * 2, (half - 4) * 2, 5);
  ctx.fill();

  if (!isSurge) {
    ctx.strokeStyle = '#6E8B3D';
    ctx.lineWidth = 2;
    for (const [ox, oy] of [[-13, -10], [12, 11], [-10, 12]]) {
      ctx.beginPath();
      ctx.moveTo(cx + ox, cy + oy);
      ctx.lineTo(cx + ox - 2, cy + oy - 7);
      ctx.moveTo(cx + ox, cy + oy);
      ctx.lineTo(cx + ox + 3, cy + oy - 6);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = 'rgba(242, 227, 198, 0.55)';
  ctx.lineWidth = 1.6;
  const shift = Math.sin(t * 3 + cx * 0.1) * 3;
  for (const dy of [-7, 5]) {
    ctx.beginPath();
    ctx.moveTo(cx - 12 + shift, cy + dy);
    ctx.quadraticCurveTo(cx + shift, cy + dy - 3, cx + 12 + shift, cy + dy);
    ctx.stroke();
  }
  ctx.restore();
}

// ───────────────────────── Cua tướng ─────────────────────────

export function drawCrab(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 6, 20, 9);

  // Vòng hào quang che chắn mờ quanh Cua tướng
  ctx.save();
  ctx.strokeStyle = 'rgba(227, 167, 47, 0.38)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(x, y, 25, 0, TAU);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 3 cặp chân cua hai bên
  for (let k = -1; k <= 1; k++) {
    const lx = k * 5 - 2;
    const kick = Math.sin(walk * 2.2 + k * 1.1) * 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(lx, side * 11);
      ctx.lineTo(lx - 3 + kick * side, side * 19);
      ctx.lineTo(lx - 8 + kick * side, side * 22);
      ink(ctx, 2.4);
    }
  }

  // Hai càng to như cái cuốc giơ phía trước
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(10, side * 13);
    ctx.rotate(side * 0.35 + Math.sin(walk * 1.4) * 0.08 * side);
    ell(ctx, 7, 0, 10, 6.5);
    fillInk(ctx, C('#B33A2B'), 2);
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.lineTo(22, -1);
    ctx.lineTo(14, 4);
    ctx.closePath();
    fillInk(ctx, C('#E3A72F'), 1.8);
    ctx.restore();
  }

  // Mai cua lớn màu đỏ son viền chàm
  ell(ctx, -1, 0, 14, 15);
  fillInk(ctx, C('#8A2A1F'), 2.2);
  ell(ctx, 1, 0, 11.5, 12.5);
  fillInk(ctx, C('#C84B31'), 1.6);
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 7, -1.1, 1.1);
  ctx.stroke();

  // Hai mắt lồi
  for (const sy of [-5, 5]) {
    ell(ctx, 12, sy, 3.2, 3.2);
    fillInk(ctx, C('#FFF8EA'), 1.5);
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(13, sy, 1.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ───────────────────────── Boss cuối: Thuồng luồng (Chúa Vực Ngân) ─────────────────────────

export function drawBossDragon(
  ctx: Ctx,
  trail: number[],
  tile: number,
  t: number,
  flash: number,
  bossPhase: 1 | 2 | 3 = 1,
): void {
  const C = painter(flash);
  const segCount = Math.min(28, Math.floor(trail.length / 2));
  if (segCount === 0) return;

  const px = (i: number) => trail[i * 2] * tile;
  const py = (i: number) => trail[i * 2 + 1] * tile;

  const bodyCol = bossPhase >= 3 ? '#B33A2B' : bossPhase === 2 ? '#1E5B6B' : '#244A68';
  const bellyCol = bossPhase >= 3 ? '#F3CB6B' : '#8CE8D8';
  const crestCol = bossPhase >= 2 ? '#E3A72F' : '#2EA89A';

  for (let i = segCount - 1; i >= 1; i--) {
    const frac = 1 - i / segCount;
    const r = 7 + frac * 11;
    const x = px(i);
    const y = py(i) + Math.sin(t * 4.5 + i * 0.6) * 1.4;
    groundShadow(ctx, x, y + 6, r * 0.9, r * 0.4);
    ell(ctx, x, y, r, r * 0.88);
    fillInk(ctx, C(i % 2 === 0 ? bodyCol : PAL.indigoDark), 2);
    if (i % 3 === 0) {
      ell(ctx, x, y - r * 0.45, r * 0.42, r * 0.35);
      fillInk(ctx, C(crestCol), 1.4);
    }
  }

  const hx = px(0);
  const hy = py(0);
  const ang = segCount > 1 ? Math.atan2(hy - py(1), hx - px(1)) : 0;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  groundShadow(ctx, 0, 8, 22, 10);

  for (const sy of [-12, 12]) {
    ctx.beginPath();
    ctx.moveTo(-6, sy * 0.6);
    ctx.lineTo(-22, sy * 1.25);
    ctx.lineTo(-14, sy * 0.4);
    ctx.closePath();
    fillInk(ctx, C(crestCol), 2);
  }

  for (const sy of [-8, 8]) {
    ctx.beginPath();
    ctx.moveTo(-2, sy);
    ctx.lineTo(-16, sy * 1.8);
    ctx.lineTo(-11, sy * 0.85);
    ctx.closePath();
    fillInk(ctx, C('#E3A72F'), 2);
  }

  ell(ctx, 2, 0, 19, 14);
  fillInk(ctx, C(bodyCol), 2.4);
  ell(ctx, 7, 0, 12, 9.5);
  fillInk(ctx, C(bellyCol), 1.6);

  ctx.strokeStyle = C('#FFF8EA');
  ctx.lineWidth = 2.2;
  for (const sy of [-6, 6]) {
    const wave = Math.sin(t * 5 + sy) * 4;
    ctx.beginPath();
    ctx.moveTo(15, sy);
    ctx.quadraticCurveTo(23, sy * 1.6 + wave, 27, sy * 2.1 - wave);
    ctx.stroke();
  }

  for (const sy of [-6.5, 6.5]) {
    ell(ctx, 8, sy, 4, 3.2);
    fillInk(ctx, C(bossPhase >= 2 ? '#FF6B55' : '#F3CB6B'), 1.5);
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.arc(9.2, sy, 1.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
