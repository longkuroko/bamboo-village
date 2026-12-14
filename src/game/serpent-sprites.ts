/**
 * Hình vẽ Rắn con và boss Thuồng luồng con (V1-ENM-01): thân bám vệt đường.
 * Rắn con: thân mảnh thon dần về đuôi nhọn, đầu tròn nhỏ. Boss: rồng nước đốt to, hai cặp vây lá và vây lưng đỏ
 * nhô khỏi thân, sừng vàng + râu đỏ. Chỉ vẽ — không đọc/ghi trạng thái trận.
 */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
const INK = PAL.ink;

const SNAKE_POINTS = 12;
const SNAKE_MAX_WIDTH = 9;
const SNAKE_OUTLINE_EXTRA = 4;
const SNAKE_TAIL_MIN_WIDTH = 1.2;
const BOSS_POINTS = 26;
/** Đốt thứ k có vây lưng đỏ (k > 0) / cặp vây lá hai bên. */
const BOSS_DORSAL_EVERY = 3;
const BOSS_FIN_SEGMENTS = [4, 9];

/** Rắn con: thân bám theo vệt đường đã đi. */
export function drawSnake(ctx: Ctx, trail: number[], T: number, t: number, flash: number, ox: number, oy: number): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, SNAKE_POINTS);
  if (n < 2) return;
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const wob = Math.sin(t * 9 - k * 0.9) * 2.2 * (k / n);
    pts.push([(trail[k * 2] + ox) * T + wob, (trail[k * 2 + 1] + oy) * T + wob]);
  }
  groundShadow(ctx, pts[0][0], pts[0][1] + 4, 8, 4, 0.18);
  strokeTapered(ctx, pts, SNAKE_MAX_WIDTH + SNAKE_OUTLINE_EXTRA, INK);
  strokeTapered(ctx, pts, SNAKE_MAX_WIDTH, C('#5E8A3A'));
  ctx.setLineDash([3, 5]);
  strokePolyline(ctx, pts, 2.5, C('#E3C24A'));
  ctx.setLineDash([]);
  drawSnakeHead(ctx, pts, t, C);
}

/** Vẽ từng đoạn với bề rộng giảm dần từ đầu (k = 0) tới đuôi → đuôi nhọn. */
function strokeTapered(ctx: Ctx, pts: [number, number][], maxWidth: number, color: string): void {
  const n = pts.length;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let k = 1; k < n; k++) {
    ctx.beginPath();
    ctx.moveTo(pts[k - 1][0], pts[k - 1][1]);
    ctx.lineTo(pts[k][0], pts[k][1]);
    const taper = 1 - (k / n) * 0.8;
    ctx.lineWidth = Math.max(SNAKE_TAIL_MIN_WIDTH, maxWidth * taper);
    ctx.stroke();
  }
}

function strokePolyline(ctx: Ctx, pts: [number, number][], width: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawSnakeHead(ctx: Ctx, pts: [number, number][], t: number, C: (c: string) => string): void {
  const [hx, hy] = pts[0];
  const a = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
  ell(ctx, hx, hy, 6.5, 5.5, a);
  fillInk(ctx, C('#6E9A44'), 2);
  if (Math.sin(t * 5) > 0.3) {
    line(ctx, hx + Math.cos(a) * 6, hy + Math.sin(a) * 6, hx + Math.cos(a) * 11, hy + Math.sin(a) * 11, 1.2, PAL.red);
  }
  for (const s of [-1, 1]) {
    ell(ctx, hx + Math.cos(a + s * 0.8) * 3.5, hy + Math.sin(a + s * 0.8) * 3.5, 1.2, 1.2);
    ctx.fillStyle = INK;
    ctx.fill();
  }
}

// ───────────────────────── Boss ─────────────────────────

type BossPoint = [number, number, number];

/** Boss Thuồng luồng con: rắn-rồng nước to, thân khúc, sừng vàng, râu đỏ, vây hai bên. Pha 2 đổi sắc + mắt rực. */
export function drawBoss(ctx: Ctx, trail: number[], T: number, t: number, flash: number, enraged = false): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, BOSS_POINTS);
  if (n < 2) return;
  const pts: BossPoint[] = [];
  for (let k = 0; k < n; k++) {
    const wob = Math.sin(t * (enraged ? 6 : 4) - k * 0.6) * (enraged ? 3.8 : 3) * Math.min(1, k / 4);
    const r = 19 * (1 - (k / n) * 0.72);
    pts.push([trail[k * 2] * T + wob, trail[k * 2 + 1] * T - wob * 0.5, r]);
  }
  groundShadow(ctx, pts[0][0], pts[0][1] + 12, 30, 10, 0.2);
  for (const k of BOSS_FIN_SEGMENTS) if (k < n) drawSideFins(ctx, pts, k, C);
  for (let k = n - 1; k >= 0; k--) {
    const [px, py, r] = pts[k];
    ell(ctx, px, py, r + 2.6, r + 2.6);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  for (let k = n - 1; k >= 0; k--) drawBossSegment(ctx, pts[k], k, C, enraged);
  drawBossHead(ctx, pts, t, C, enraged);
}

/** Cặp vây lá chĩa chéo ra hai bên thân (nét nhận diện, khác mọi quái khác). */
function drawSideFins(ctx: Ctx, pts: BossPoint[], k: number, C: (c: string) => string): void {
  const [px, py, r] = pts[k];
  const prev = pts[Math.max(0, k - 1)];
  const next = pts[Math.min(pts.length - 1, k + 1)];
  const a = Math.atan2(prev[1] - next[1], prev[0] - next[0]);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(a + s * (Math.PI / 2));
    ctx.beginPath();
    ctx.moveTo(r * 0.6, 4);
    ctx.quadraticCurveTo(r + 12, -4, r + 26, -12);
    ctx.quadraticCurveTo(r + 14, 8, r * 0.6, 12);
    ctx.closePath();
    fillInk(ctx, C(PAL.red), 2);
    ctx.restore();
  }
}

function drawBossSegment(ctx: Ctx, p: BossPoint, k: number, C: (c: string) => string, enraged: boolean): void {
  const [px, py, r] = p;
  ell(ctx, px, py, r, r);
  ctx.fillStyle = C(enraged ? (k % 2 ? '#5A2729' : '#263B54') : (k % 2 ? '#2F5E6E' : '#356A7A'));
  ctx.fill();
  if (k % BOSS_DORSAL_EVERY === 0 && k > 0) {
    ctx.beginPath();
    ctx.moveTo(px - r * 0.45, py - r * 0.2);
    ctx.lineTo(px, py - r * 1.3);
    ctx.lineTo(px + r * 0.45, py - r * 0.2);
    ctx.closePath();
    fillInk(ctx, C(enraged ? '#E04A32' : PAL.red), 1.5);
  }
  ell(ctx, px, py + r * 0.25, r * 0.35, r * 0.25);
  ctx.fillStyle = C(enraged ? '#F0B64A' : '#D9B55A');
  ctx.fill();
}

function drawBossHead(ctx: Ctx, pts: BossPoint[], t: number, C: (c: string) => string, enraged: boolean): void {
  const [hx, hy] = pts[0];
  const a = Math.atan2(pts[0][1] - pts[2][1], pts[0][0] - pts[2][0]);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(a);
  for (const s of [-1, 1]) {
    const whisker = (): void => {
      ctx.beginPath();
      ctx.moveTo(18, s * 6);
      ctx.bezierCurveTo(28, s * 14, 22, s * 24 + Math.sin(t * 5) * 4, 34, s * 28);
    };
    whisker();
    ink(ctx, 4.5);
    whisker();
    ink(ctx, 2.2, PAL.red);
  }
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, s * 8);
    ctx.quadraticCurveTo(-14, s * 14, -20, s * 24);
    ctx.quadraticCurveTo(-10, s * 16, 4, s * 12);
    ctx.closePath();
    fillInk(ctx, C(PAL.gold), 2);
  }
  ctx.beginPath();
  ctx.moveTo(-10, -15);
  ctx.quadraticCurveTo(12, -17, 28, -7);
  ctx.quadraticCurveTo(34, 0, 28, 7);
  ctx.quadraticCurveTo(12, 17, -10, 15);
  ctx.closePath();
  fillInk(ctx, C(enraged ? '#6E2B2B' : '#3F7A8A'), 2.8);
  ctx.beginPath();
  ctx.moveTo(24, -5);
  ctx.quadraticCurveTo(31, 0, 24, 5);
  ink(ctx, 2);
  for (const s of [-1, 1]) {
    ell(ctx, 10, s * 8, 4, 3.4);
    fillInk(ctx, enraged ? '#FFCC33' : '#FF5A3C', 1.6);
    ell(ctx, 11, s * 8, 1.3, 2.2);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  ell(ctx, -2, 0, 5, 3);
  ctx.fillStyle = C('#D9B55A');
  ctx.fill();
  ctx.restore();
}
