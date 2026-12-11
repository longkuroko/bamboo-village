/** Vẽ vật động cảnh quan (V1-SCN-09): nét mực mảnh, màu bảng Đông Hồ; không glow, không gradient. */
import { PAL } from '../../data/palette';
import { AmbientSprite } from './ambient-model';
import { ell, fillInk, line } from './draw-kit';

type Ctx = CanvasRenderingContext2D;

function drawStork(ctx: Ctx, s: AmbientSprite): void {
  const flap = Math.sin(s.phase * 2.2);
  const k = s.size / 22;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(k, k);
  line(ctx, -8, 3, -17, 5, 1.6, PAL.ink); // chân duỗi sau
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3, side * (7 + flap * 4), -8, side * (11 + flap * 5));
    ctx.quadraticCurveTo(1, side * (4 + flap * 2), 5, 0);
    ctx.closePath();
    fillInk(ctx, PAL.white, 1.4);
  }
  ell(ctx, 0, 0, 8, 3.6);
  fillInk(ctx, PAL.white, 1.6);
  line(ctx, 7, -1, 13, -2.5, 1.8, PAL.ink); // cổ
  line(ctx, 13, -2.5, 18, -2, 1.6, PAL.red); // mỏ
  ctx.restore();
}

function drawDuck(ctx: Ctx, s: AmbientSprite): void {
  const k = s.size / 18;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.angle);
  ctx.scale(k, k);
  ctx.strokeStyle = 'rgba(244,241,220,0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(-3, 0, 12 + Math.sin(s.phase) * 1.5, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
  ell(ctx, 0, 0, 7.5, 5);
  fillInk(ctx, PAL.white, 1.5);
  ell(ctx, 7, 0, 3.2, 3);
  fillInk(ctx, PAL.goldLight, 1.4);
  ell(ctx, 10, 0, 2, 1.4);
  fillInk(ctx, PAL.fire, 1);
  ctx.restore();
}

function drawLeaf(ctx: Ctx, s: AmbientSprite, color: string): void {
  ctx.save();
  ctx.globalAlpha = s.alpha;
  ell(ctx, s.x, s.y, s.size * 0.5, s.size * 0.26, s.angle);
  fillInk(ctx, color, 1.1);
  ctx.restore();
}

function drawDust(ctx: Ctx, s: AmbientSprite): void {
  ctx.fillStyle = `rgba(184,149,94,${s.alpha})`;
  for (let k = 0; k < 6; k++) {
    const a = s.angle + k * 1.05;
    const r = s.size * 0.18 + k * s.size * 0.05;
    ctx.beginPath();
    ctx.arc(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.6 - k * 1.5, 1.6 + (5 - k) * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCloudShade(ctx: Ctx, s: AmbientSprite): void {
  ctx.fillStyle = `rgba(42,31,23,${s.alpha})`;
  const w = s.size;
  for (const [dx, dy, rx, ry] of [[0, 0, 0.5, 0.2], [-0.28, 0.07, 0.3, 0.14], [0.3, 0.06, 0.28, 0.13]] as const) {
    ctx.beginPath();
    ctx.ellipse(s.x + dx * w, s.y + dy * w, rx * w, ry * w, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRipple(ctx: Ctx, s: AmbientSprite): void {
  ctx.strokeStyle = `rgba(244,241,220,${s.alpha})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(s.x, s.y, s.size, s.size * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** Vẽ các vật của một lớp (mặt đất hoặc trên cao). */
export function drawAmbientLayer(ctx: Ctx, sprites: readonly AmbientSprite[], layer: 'ground' | 'high'): void {
  for (const s of sprites) {
    if (s.layer !== layer) continue;
    if (s.alpha < 1 && s.kind === 'stork') ctx.globalAlpha = s.alpha;
    switch (s.kind) {
      case 'stork': drawStork(ctx, s); break;
      case 'duck': drawDuck(ctx, s); break;
      case 'dryLeaf': drawLeaf(ctx, s, PAL.thatchDark); break;
      case 'banyanLeaf': drawLeaf(ctx, s, PAL.greenLight); break;
      case 'dust': drawDust(ctx, s); break;
      case 'cloud': drawCloudShade(ctx, s); break;
      case 'ripple': drawRipple(ctx, s); break;
    }
    ctx.globalAlpha = 1;
  }
}
