/**
 * Per-guardian summon visuals for the secret level: Kim Quy shell shield, Kỳ Lân tower auras,
 * Phượng Hoàng ember rain, Rồng Thần lightning, Ấn Sơn Hà shockwave, plus screen flash and shake.
 * Pure canvas drawing driven by `TulinhSummonFx` (progress = t / dur); nothing here touches game state.
 */
import { GAME } from '../data/config';
import type { Grid } from './grid';
import type { EffectsProfile } from './effects';
import type { TulinhSummonFx } from './tulinh-system';

type Ctx = CanvasRenderingContext2D;
const T = GAME.tile;
const TAU = Math.PI * 2;
const W = GAME.cols * T;
const H = GAME.rows * T;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/** Deterministic pseudo-random in [0, 1) from an integer seed, so frames are stable. */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Camera shake (CSS px) from the strongest running summon; zero when screen shake is off. */
export function tulinhShakeOffset(fxList: readonly TulinhSummonFx[], profile: EffectsProfile): [number, number] {
  if (!profile.screenShake) return [0, 0];
  let amp = 0;
  let phase = 0;
  for (const fx of fxList) {
    const max = fx.id === 'rongThan' ? 7 : fx.id === 'sonHa' ? 5 : 0;
    const life = fx.id === 'rongThan' ? 0.7 : 0.45;
    if (max === 0 || fx.t >= life) continue;
    const a = max * (1 - fx.t / life);
    if (a > amp) {
      amp = a;
      phase = fx.t;
    }
  }
  if (amp <= 0) return [0, 0];
  return [Math.sin(phase * 95) * amp, Math.cos(phase * 83) * amp * 0.6];
}

function flash(ctx: Ctx, color: string, alpha: number): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Jagged bolt from (x1,y1) to (x2,y2); `seed` keeps its shape stable across frames. */
function bolt(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, seed: number, width: number, alpha: number): void {
  const segs = 9;
  const pts: [number, number][] = [[x1, y1]];
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const len = Math.hypot(nx, ny) || 1;
  for (let k = 1; k < segs; k++) {
    const t = k / segs;
    const j = (hash(seed * 31 + k) - 0.5) * 46 * (1 - Math.abs(t - 0.5) * 0.6);
    pts.push([x1 + (x2 - x1) * t + (nx / len) * j, y1 + (y2 - y1) * t + (ny / len) * j]);
  }
  pts.push([x2, y2]);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const [w, c, a] of [[width * 3.4, 'rgba(76, 212, 192, 0.55)', 0.6], [width, '#F4FFFB', 1]] as const) {
    ctx.globalAlpha = alpha * a;
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  ctx.restore();
}

function hexagon(ctx: Ctx, cx: number, cy: number, r: number, rot: number): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * TAU) / 6;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

/** Rồng Thần: sky-white flash, a thunderclap bolt to every enemy hit, teal shockwave. */
function drawDragon(ctx: Ctx, fx: TulinhSummonFx, k: number, scx: number, scy: number, reduced: boolean): void {
  flash(ctx, '#DFFFF8', k < 0.12 ? 0.7 * (1 - k / 0.12) : 0);
  if (!reduced) flash(ctx, '#0B2A3A', k > 0.05 && k < 0.5 ? 0.18 * (1 - k / 0.5) : 0);
  const strike = clamp01(1 - k / 0.55);
  const targets = fx.targets ?? [];
  const cap = reduced ? 4 : 18;
  for (let i = 0; i < Math.min(targets.length, cap); i++) {
    const t = targets[i];
    const tx = t.x * T;
    const ty = t.y * T;
    // staggered: bolts land one after another during the first 0.25 of the effect
    const delay = (i / cap) * 0.25;
    const local = clamp01((k - delay) / 0.12);
    if (local <= 0 || strike <= 0) continue;
    bolt(ctx, tx + (hash(i + 7) - 0.5) * 90, -10, tx, ty, Math.round(fx.dur * 100) + i, 3.2, strike);
    ctx.save();
    ctx.globalAlpha = strike * 0.8;
    const g = ctx.createRadialGradient(tx, ty, 2, tx, ty, 34);
    g.addColorStop(0, 'rgba(244, 255, 251, 0.95)');
    g.addColorStop(1, 'rgba(76, 212, 192, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty, 34, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // wide teal shockwave from the palace
  ctx.save();
  ctx.globalAlpha = clamp01(1 - k) * 0.8;
  ctx.strokeStyle = '#4CD4C0';
  ctx.lineWidth = 8 * (1 - k * 0.7);
  ctx.beginPath();
  ctx.arc(scx, scy, (1 + easeOut(k) * 11) * T, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** Phượng Hoàng: orange wash and a diagonal rain of embers across the whole field. */
function drawPhoenix(ctx: Ctx, k: number, reduced: boolean): void {
  flash(ctx, '#FF7A3C', k < 0.2 ? 0.28 * (1 - k / 0.2) : 0);
  const n = reduced ? 16 : 56;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const start = hash(i + 1) * 0.55;
    const p = clamp01((k - start) / 0.45);
    if (p <= 0 || p >= 1) continue;
    const x0 = hash(i + 100) * (W + 260) - 130;
    const x = x0 - p * 150;
    const y = -30 + p * (H + 60);
    const len = 22 + hash(i + 200) * 26;
    ctx.globalAlpha = (1 - p) * 0.95;
    const g = ctx.createLinearGradient(x, y, x + len * 0.55, y - len);
    g.addColorStop(0, '#FFF1B8');
    g.addColorStop(0.35, '#FF9A3C');
    g.addColorStop(1, 'rgba(232, 84, 50, 0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len * 0.55, y - len);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, TAU);
    ctx.fillStyle = '#FFF1B8';
    ctx.fill();
  }
  ctx.restore();
}

/** Kim Quy: hexagonal shell plates ripple outward from the palace in teal and gold. */
function drawTortoise(ctx: Ctx, k: number, scx: number, scy: number, reduced: boolean): void {
  flash(ctx, '#58D6B8', k < 0.15 ? 0.2 * (1 - k / 0.15) : 0);
  const rings = reduced ? 2 : 4;
  ctx.save();
  for (let ring = 0; ring < rings; ring++) {
    const p = clamp01(k * 1.25 - ring * 0.12);
    if (p <= 0) continue;
    const r = (1 + easeOut(p) * 4.2) * T * (0.75 + ring * 0.28);
    const cells = 6 + ring * 3;
    for (let c = 0; c < cells; c++) {
      const a = (c / cells) * TAU + ring * 0.3;
      ctx.globalAlpha = (1 - p) * 0.85;
      hexagon(ctx, scx + Math.cos(a) * r, scy + Math.sin(a) * r, 15 - ring * 1.6, a);
      ctx.fillStyle = ring % 2 ? 'rgba(243, 203, 107, 0.35)' : 'rgba(88, 214, 184, 0.35)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = ring % 2 ? '#F3CB6B' : '#8CE8D8';
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Kỳ Lân: a golden pulse blooms over every tower that gets the buff, with rising sparks. */
function drawQilin(ctx: Ctx, fx: TulinhSummonFx, k: number, reduced: boolean): void {
  flash(ctx, '#F3CB6B', k < 0.15 ? 0.16 * (1 - k / 0.15) : 0);
  const targets = fx.targets ?? [];
  ctx.save();
  targets.forEach((t, i) => {
    const x = (t.x + 0.5) * T;
    const y = (t.y + 0.5) * T;
    const p = clamp01(k * 1.3);
    ctx.globalAlpha = (1 - p) * 0.9;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 20 + p * 26);
    g.addColorStop(0, 'rgba(255, 244, 196, 0.85)');
    g.addColorStop(1, 'rgba(240, 185, 58, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 20 + p * 26, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#F0B93A';
    ctx.beginPath();
    ctx.arc(x, y, 10 + easeOut(p) * 30, 0, TAU);
    ctx.stroke();
    if (reduced) return;
    for (let s = 0; s < 3; s++) {
      const sx = x + (hash(i * 3 + s) - 0.5) * 34;
      const sy = y - p * (30 + hash(i + s) * 30) - s * 6;
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4, 0, TAU);
      ctx.fillStyle = '#FFF1B8';
      ctx.fill();
    }
  });
  ctx.restore();
}

/** Ấn Sơn Hà: red-gold shockwave rings and a crimson flash as the seal lands. */
function drawSeal(ctx: Ctx, k: number, scx: number, scy: number): void {
  flash(ctx, '#C83E2B', k < 0.15 ? 0.3 * (1 - k / 0.15) : 0);
  ctx.save();
  for (let ring = 0; ring < 3; ring++) {
    const p = clamp01(k * 1.4 - ring * 0.14);
    if (p <= 0) continue;
    ctx.globalAlpha = (1 - p) * 0.9;
    ctx.strokeStyle = ring === 1 ? '#F3CB6B' : '#C83E2B';
    ctx.lineWidth = 7 * (1 - p * 0.6);
    ctx.beginPath();
    ctx.arc(scx, scy, (1 + easeOut(p) * 6.6) * T, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws the guardian-specific layer for one running summon; call before the guardian sprite. */
export function drawGuardianBurst(ctx: Ctx, fx: TulinhSummonFx, grid: Grid, profile: EffectsProfile): void {
  const k = clamp01(fx.t / fx.dur);
  const scx = grid.shrineCenter.x * T;
  const scy = grid.shrineCenter.y * T;
  const reduced = profile.reduced;
  switch (fx.id) {
    case 'rongThan': drawDragon(ctx, fx, k, scx, scy, reduced); break;
    case 'phuongHoang': drawPhoenix(ctx, k, reduced); break;
    case 'kimQuy': drawTortoise(ctx, k, scx, scy, reduced); break;
    case 'kyLan': drawQilin(ctx, fx, k, reduced); break;
    case 'sonHa': drawSeal(ctx, k, scx, scy); break;
  }
}
