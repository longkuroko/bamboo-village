/**
 * Hình vẽ Tứ Linh Đông Hồ & hoạt ảnh Flyview tuần tự ("Tứ Linh Giáng Hạ Nhập Tứ Trụ")
 * cho Màn Ẩn Cuối — Đêm Hội Ngọc Vực.
 *
 * Chỉ là mô hình thời gian + Canvas 2D thuần — KHÔNG DOM, KHÔNG giữ tham chiếu Battle/Game.
 */
import { GAME } from '../data/config';
import { GuardianId, SECRET_STATUES, TulinhStatueDef } from '../data/level-secret';
import { PAL } from '../data/palette';
import { Grid, idx } from './grid';
import { ell, fillInk, groundShadow, line } from './sprites';
import { getTulinhImage } from './tulinh-images';
import type { EffectsProfile } from './effects';
import { drawGuardianBurst } from './tulinh-fx';
import type { TulinhStatus, TulinhSummonFx } from './tulinh-system';

type Ctx = CanvasRenderingContext2D;
const T = GAME.tile;
const TAU = Math.PI * 2;

export const INTRO_OPEN_SEC = 0.55;
export const INTRO_GUARDIAN_DUR = 2.15;
export const INTRO_FINALE_SEC = 0.45;
export const INTRO_TOTAL_SEC = 9.60;

export type SecretIntroCue =
  | { type: 'spotlight'; statue: TulinhStatueDef }
  | { type: 'land'; statue: TulinhStatueDef; isFinal: boolean }
  | { type: 'complete' };

export interface GuardianFlightSample {
  x: number;
  y: number;
  vx: number;
  vy: number;
  altitude: number;
  scale: number;
  alpha: number;
  bankAngle: number;
  flipX: boolean;
  trail: { x: number; y: number; altitude: number }[];
}

export interface CameraState {
  cx: number;
  cy: number;
  zoom: number;
}

const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) ** 3;
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - ((-2 * c + 2) ** 3) / 2;
}

function bezier4(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** Toạ độ & độ cao của từng linh vật trong cửa sổ bay [startSec, landSec]. */
function flightPosAt(statue: TulinhStatueDef, localT: number): { x: number; y: number; altitude: number } {
  const flyDur = Math.max(0.1, statue.landSec - statue.startSec);
  const u = easeInOutCubic(clamp(localT / flyDur, 0, 1));
  const tx = statue.x + 0.5;
  const ty = statue.y + 0.5;
  const sx = statue.entryX;
  const sy = statue.entryY;

  if (statue.id === 'kimQuy') {
    const x = bezier4(sx, 5.2, 10.6, tx, u);
    const y = bezier4(sy, 1.5, 2.2, ty, u);
    const altitude = Math.sin(u * Math.PI) * 0.78 + (1 - u) * 0.22;
    return { x, y, altitude };
  }
  if (statue.id === 'kyLan') {
    const x = bezier4(sx, 5.8, 3.8, tx, u);
    const y = bezier4(sy, 10.3, 6.2, ty, u);
    const altitude = Math.sin(u * Math.PI) * 0.72 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.26;
    return { x, y, altitude };
  }
  if (statue.id === 'phuongHoang') {
    const x = bezier4(sx, 16.5, 14.5, tx, u);
    const y = bezier4(sy, 4.2, 3.8, ty, u);
    const altitude = Math.sin(u * Math.PI) * 1.15 + (1 - u) * 0.2;
    return { x, y, altitude };
  }
  // rongThan
  const x = bezier4(sx, 12.2, 15.8, tx, u);
  const y = bezier4(sy, 2.0, 6.8, ty, u);
  const altitude = Math.sin(u * Math.PI) * 1.1 + 0.14 * Math.sin(u * Math.PI * 4);
  return { x, y, altitude };
}

function clampCamera(cx: number, cy: number, zoom: number): CameraState {
  const halfW = GAME.cols / (2 * zoom);
  const halfH = GAME.rows / (2 * zoom);
  return {
    cx: clamp(cx, halfW, GAME.cols - halfW),
    cy: clamp(cy, halfH, GAME.rows - halfH),
    zoom,
  };
}

/**
 * Bộ điều khiển hoạt ảnh mở màn Flyview tuần tự (~9.6s):
 *  - 0.00..0.55s: Khai ấn Ngọc Vực ở tâm đình
 *  - 0.55..9.15s: Lần lượt giới thiệu từng linh vật (Kim Quy → Kỳ Lân → Phượng Hoàng → Rồng Thần),
 *                 camera zoom 1.24× lia theo đường bay đến khi nhập trụ
 *  - 9.15..9.60s: Kéo toàn cảnh về 1.0×, 4 tia tụ hội về tâm đình
 */
export class SecretIntroController {
  active = false;
  done = false;
  elapsed = 0;
  reduced = false;
  private spotlightSet = new Set<GuardianId>();
  private landedSet = new Set<GuardianId>();

  start(reduced = false): void {
    this.reduced = reduced;
    this.spotlightSet.clear();
    this.landedSet.clear();
    if (reduced) {
      this.elapsed = INTRO_TOTAL_SEC;
      this.active = false;
      this.done = true;
      for (const s of SECRET_STATUES) {
        this.spotlightSet.add(s.id);
        this.landedSet.add(s.id);
      }
      return;
    }
    this.elapsed = 0;
    this.active = true;
    this.done = false;
  }

  skip(): void {
    this.elapsed = INTRO_TOTAL_SEC;
    this.active = false;
    this.done = true;
    for (const s of SECRET_STATUES) {
      this.spotlightSet.add(s.id);
      this.landedSet.add(s.id);
    }
  }

  tick(dt: number): SecretIntroCue[] {
    if (!this.active) return [];
    const cues: SecretIntroCue[] = [];
    this.elapsed = Math.min(INTRO_TOTAL_SEC, this.elapsed + Math.max(0, dt));

    for (const s of SECRET_STATUES) {
      if (!this.spotlightSet.has(s.id) && this.elapsed >= s.startSec) {
        this.spotlightSet.add(s.id);
        cues.push({ type: 'spotlight', statue: s });
      }
      if (!this.landedSet.has(s.id) && this.elapsed >= s.landSec) {
        this.landedSet.add(s.id);
        cues.push({ type: 'land', statue: s, isFinal: this.landedSet.size >= SECRET_STATUES.length });
      }
    }

    if (this.elapsed >= INTRO_TOTAL_SEC) {
      this.active = false;
      this.done = true;
      cues.push({ type: 'complete' });
    }
    return cues;
  }

  activeGuardian(): TulinhStatueDef | null {
    if (!this.active) return null;
    for (const s of SECRET_STATUES) {
      if (this.elapsed >= s.startSec && this.elapsed < s.endSec) return s;
    }
    return null;
  }

  isGuardianDocked(id: GuardianId): boolean {
    if (!this.active && this.done) return true;
    const s = SECRET_STATUES.find((st) => st.id === id);
    if (!s) return true;
    return this.elapsed >= s.landSec;
  }

  landingFlash(id: GuardianId): number {
    if (!this.active) return 0;
    const s = SECRET_STATUES.find((st) => st.id === id);
    if (!s) return 0;
    const since = this.elapsed - s.landSec;
    if (since < 0 || since > 0.75) return 0;
    return 1 - since / 0.75;
  }

  cameraState(): CameraState {
    if (!this.active || this.reduced) return { cx: 10, cy: 6, zoom: 1 };
    const t = this.elapsed;

    // Giai đoạn khai ấn (0..0.55s): zoom nhẹ dần và lia nhẹ sang vị đầu tiên
    if (t < INTRO_OPEN_SEC) {
      const k = easeInOutCubic(t / INTRO_OPEN_SEC);
      const first = SECRET_STATUES[0];
      const zoom = 1 + 0.18 * k;
      return clampCamera(10 + (first.entryX - 10) * 0.45 * k, 6 + (first.entryY - 6) * 0.45 * k, zoom);
    }

    // Giai đoạn Flyview tuần tự từng linh vật
    const cur = this.activeGuardian();
    if (cur) {
      const localT = t - cur.startSec;
      const focus = t < cur.landSec
        ? flightPosAt(cur, localT)
        : { x: cur.x + 0.5, y: cur.y + 0.5 };
      const idx = SECRET_STATUES.indexOf(cur);
      const prev = idx > 0 ? SECRET_STATUES[idx - 1] : null;
      const blend = prev && localT < 0.35 ? easeOutCubic(localT / 0.35) : 1;
      const startCx = prev ? prev.x + 0.5 : 10 + (cur.entryX - 10) * 0.45;
      const startCy = prev ? prev.y + 0.5 : 6 + (cur.entryY - 6) * 0.45;
      const cx = startCx + (focus.x - startCx) * blend;
      const cy = startCy + (focus.y - startCy) * blend;
      const zoom = idx === 0 && localT < 0.3 ? 1.18 + 0.06 * easeOutCubic(localT / 0.3) : 1.24;
      return clampCamera(cx, cy, zoom);
    }

    // Giai đoạn tụ hội về toàn cảnh (9.15..9.60s)
    const last = SECRET_STATUES[SECRET_STATUES.length - 1];
    const fk = easeInOutCubic(clamp((t - last.endSec) / INTRO_FINALE_SEC, 0, 1));
    const startCam = clampCamera(last.x + 0.5, last.y + 0.5, 1.24);
    return clampCamera(
      startCam.cx + (10 - startCam.cx) * fk,
      startCam.cy + (6 - startCam.cy) * fk,
      1.24 - 0.24 * fk,
    );
  }

  guardianFlightSample(statue: TulinhStatueDef): GuardianFlightSample | null {
    if (!this.active) return null;
    if (this.elapsed < statue.startSec || this.elapsed >= statue.landSec) return null;

    const localT = this.elapsed - statue.startSec;
    const cur = flightPosAt(statue, localT);
    const prev = flightPosAt(statue, Math.max(0, localT - 0.04));
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const tx = statue.x + 0.5;
    const facesRight = Math.abs(dx) > 0.002 ? dx >= 0 : tx >= cur.x;
    const flipX = statue.nativeFacesRight ? !facesRight : facesRight;
    const spd = Math.hypot(dx, dy) || 1;
    const bankAngle = clamp((dy / spd) * 0.22 * (facesRight ? 1 : -1), -0.24, 0.24);
    const flyDur = Math.max(0.1, statue.landSec - statue.startSec);
    const remain = flyDur - localT;
    const fadeIn = clamp(localT / 0.18, 0, 1);
    const fadeOut = remain < 0.15 ? clamp(remain / 0.15, 0, 1) : 1;

    const trail: { x: number; y: number; altitude: number }[] = [];
    for (let k = 14; k >= 1; k--) {
      const p = flightPosAt(statue, Math.max(0, localT - k * 0.03));
      trail.push(p);
    }

    return {
      x: cur.x,
      y: cur.y,
      vx: dx / 0.04,
      vy: dy / 0.04,
      altitude: cur.altitude,
      scale: 0.88 + cur.altitude * 0.26,
      alpha: Math.min(fadeIn, fadeOut),
      bankAngle,
      flipX,
      trail,
    };
  }
}

// ───────────────────────── Cảnh quan Ngọc Vực & Đèn trời ─────────────────────────

const SKY_LANTERNS: readonly { x: number; y: number; speed: number; phase: number; size: number }[] = [
  { x: 0.09, y: 0.18, speed: 0.018, phase: 0.2, size: 1.0 },
  { x: 0.21, y: 0.82, speed: 0.015, phase: 1.5, size: 0.85 },
  { x: 0.34, y: 0.14, speed: 0.021, phase: 2.8, size: 0.9 },
  { x: 0.48, y: 0.90, speed: 0.016, phase: 4.1, size: 0.8 },
  { x: 0.65, y: 0.12, speed: 0.019, phase: 0.9, size: 0.95 },
  { x: 0.77, y: 0.84, speed: 0.017, phase: 3.4, size: 0.85 },
  { x: 0.88, y: 0.25, speed: 0.02, phase: 5.0, size: 1.0 },
  { x: 0.93, y: 0.72, speed: 0.014, phase: 2.1, size: 0.78 },
];

export function drawSkyLanterns(ctx: Ctx, W: number, H: number, rt: number, reduced: boolean): void {
  ctx.save();
  for (const l of SKY_LANTERNS) {
    const prog = reduced ? 0 : rt * l.speed;
    const px = l.x * W + Math.sin(rt * 0.7 + l.phase) * (reduced ? 0 : 10);
    const py = (((l.y - prog) % 1) + 1) % 1 * H;
    const sc = l.size;
    const flick = 0.85 + Math.sin(rt * 5 + l.phase) * 0.15;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);

    const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    rg.addColorStop(0, `rgba(255, 220, 120, ${0.42 * flick})`);
    rg.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.quadraticCurveTo(0, -11, 6, -8);
    ctx.lineTo(4.5, 6);
    ctx.lineTo(-4.5, 6);
    ctx.closePath();
    fillInk(ctx, '#F3A845', 1.5);

    ctx.beginPath();
    ctx.arc(0, 5, 2.2, 0, TAU);
    ctx.fillStyle = '#FFF8D6';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Hoa sen và đèn hoa đăng tỏa sáng nhẹ ở 4 góc ao nước. */
export function drawGlowingLotusCorners(ctx: Ctx, grid: Grid, rt: number): void {
  ctx.save();
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      if (grid.deco[idx(x, y)] !== 'water') continue;
      const cx = x * T + T * 0.52;
      const cy = y * T + T * 0.52;
      const pulse = 0.75 + Math.sin(rt * 2.2 + x + y) * 0.25;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      g.addColorStop(0, `rgba(255, 212, 128, ${0.46 * pulse})`);
      g.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, TAU);
      ctx.fill();

      ell(ctx, cx, cy, 6.2, 3.8);
      fillInk(ctx, '#F29AB0', 1.4);
      ctx.beginPath();
      ctx.arc(cx, cy - 1.5, 2.2, 0, TAU);
      ctx.fillStyle = '#FFF6C8';
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Vòng ấn Ngọc Vực phát sáng dưới tâm đình 2×2 + sóng khai ấn + 4 tia tụ hội cuối intro. */
export function drawJadeShrineAura(
  ctx: Ctx,
  cx: number,
  cy: number,
  rt: number,
  introElapsed: number,
  introActive: boolean,
): void {
  ctx.save();
  const pulse = 0.8 + Math.sin(rt * 2.4) * 0.2;

  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createRadialGradient(0, 0, 14, 0, 0, 98);
  g.addColorStop(0, `rgba(140, 232, 216, ${0.42 * pulse})`);
  g.addColorStop(0.6, `rgba(46, 168, 154, ${0.22 * pulse})`);
  g.addColorStop(1, 'rgba(46, 168, 154, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 98, 0, TAU);
  ctx.fill();

  ctx.rotate(rt * 0.25);
  ctx.strokeStyle = 'rgba(227, 167, 47, 0.62)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, 70, 0, TAU);
  ctx.stroke();

  ctx.rotate(-rt * 0.55);
  ctx.strokeStyle = 'rgba(140, 232, 216, 0.62)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);

  if (introActive && introElapsed < 0.85) {
    const k = Math.min(1, introElapsed / 0.85);
    const rad = 28 + k * 210;
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.strokeStyle = '#8CE8D8';
    ctx.lineWidth = 5 * (1 - k * 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = '#F3CB6B';
    ctx.lineWidth = 2.5 * (1 - k * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.72, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // 4 tia linh khí hội tụ về tâm đình lúc cuối hoạt ảnh (9.15..9.60s)
  if (introActive && introElapsed >= 9.15) {
    const fk = clamp((introElapsed - 9.15) / INTRO_FINALE_SEC, 0, 1);
    const alpha = Math.sin(fk * Math.PI) * 0.85;
    if (alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const st of SECRET_STATUES) {
        const sx = st.x * T + T / 2;
        const sy = st.y * T + T / 2;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

// ───────────────────────── Tứ Trụ & Tượng Linh Vật ─────────────────────────

export function drawTulinhPedestal(
  ctx: Ctx,
  statue: TulinhStatueDef,
  rt: number,
  docked: boolean,
  landingGlow: number,
  status?: TulinhStatus,
): void {
  const cx = statue.x * T + T / 2;
  const cy = statue.y * T + T / 2;

  ctx.save();
  groundShadow(ctx, cx, cy + 20, 25, 9, 0.32);

  // Thân bệ đá bát giác cổ
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy + 9);
  ctx.lineTo(cx - 15, cy + 20);
  ctx.lineTo(cx + 15, cy + 20);
  ctx.lineTo(cx + 22, cy + 9);
  ctx.lineTo(cx + 18, cy);
  ctx.lineTo(cx - 18, cy);
  ctx.closePath();
  fillInk(ctx, '#7B7062', 2.2);

  // Mặt bệ chạm khắc
  ell(ctx, cx, cy + 2, 20, 8);
  fillInk(ctx, '#CFC0A2', 2);

  const isLocked = status === 'locked';
  const isCooling = status === 'cooling';
  const isReady = status === 'ready' || status === 'paidReady';
  const ringAlpha = isLocked
    ? 0.25
    : isReady
      ? 0.8 + Math.sin(rt * 6 + statue.x) * 0.2
      : isCooling
        ? 0.42 + Math.sin(rt * 2.5 + statue.x) * 0.14
        : docked
          ? 0.68 + Math.sin(rt * 3 + statue.x) * 0.18
          : 0.45 + Math.sin(rt * 6) * 0.35;
  ctx.save();
  ctx.strokeStyle = status === 'paidReady' ? '#E85432' : statue.color;
  ctx.globalAlpha = ringAlpha;
  ctx.lineWidth = isReady ? 3 : docked ? 2.4 : 2.6;
  ell(ctx, cx, cy + 2, 14.5, 5.6);
  ctx.stroke();
  ctx.restore();

  if (docked) {
    const img = getTulinhImage(statue.id);
    if (img) {
      const bob = isLocked ? 0 : Math.sin(rt * (isReady ? 3.8 : 2.4) + statue.x * 0.8) * (isReady ? 2.6 : 1.6);
      // Linh vật quay mặt vào hướng Đình trung tâm
      const wantFaceRight = statue.x < 10;
      const flip = statue.nativeFacesRight ? !wantFaceRight : wantFaceRight;
      ctx.save();
      if (!isLocked) {
        const aura = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, isReady ? 36 : 28);
        aura.addColorStop(0, statue.glowColor);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = isReady ? 0.72 + Math.sin(rt * 4) * 0.16 : 0.35;
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy - 10, isReady ? 36 : 28, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = isLocked ? 0.45 : isCooling ? 0.68 : 1;
      ctx.translate(cx, cy - 11 + bob);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(img, -28, -28, 56, 56);
      ctx.restore();
    } else {
      ctx.save();
      if (isLocked) ctx.globalAlpha = 0.5;
      drawDockedStatueFigure(ctx, statue.id, cx, cy - 8, rt);
      ctx.restore();
    }

    if (status === 'paidReady') {
      ctx.save();
      ctx.font = '800 11px "Sarabun", sans-serif';
      ctx.beginPath();
      ctx.roundRect(cx - 22, cy - 42, 44, 16, 8);
      ctx.fillStyle = '#B33A2B';
      ctx.fill();
      ctx.strokeStyle = '#F3CB6B';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#FFF8EA';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('200 tre', cx, cy - 34);
      ctx.restore();
    }
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 4.5, 0, TAU);
    ctx.fillStyle = statue.color;
    ctx.fill();
  }

  if (landingGlow > 0.01) {
    ctx.save();
    ctx.globalAlpha = landingGlow;
    const colG = ctx.createLinearGradient(cx, cy - 180, cx, cy + 10);
    colG.addColorStop(0, 'rgba(255, 248, 220, 0)');
    colG.addColorStop(0.55, statue.glowColor);
    colG.addColorStop(1, 'rgba(255, 248, 220, 0.96)');
    ctx.fillStyle = colG;
    ctx.fillRect(cx - 18 * landingGlow, cy - 180, 36 * landingGlow, 190);

    const ringR = 14 + (1 - landingGlow) * 48;
    ctx.strokeStyle = '#F3CB6B';
    ctx.lineWidth = 3.6 * landingGlow;
    ell(ctx, cx, cy + 4, ringR, ringR * 0.46);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawDockedStatueFigure(ctx: Ctx, id: GuardianId, cx: number, cy: number, rt: number): void {
  const bob = Math.sin(rt * 2.5 + cx * 0.05) * 1.4;
  ctx.save();
  ctx.translate(cx, cy + bob);

  if (id === 'kimQuy') {
    ell(ctx, 0, 2, 13, 9.5);
    fillInk(ctx, '#47BFA6', 2);
    ell(ctx, 0, 0.5, 8.5, 6);
    fillInk(ctx, '#F0B93A', 1.6);
    ell(ctx, 0, -9.5, 4.8, 5.2);
    fillInk(ctx, '#58D6B8', 1.8);
  } else if (id === 'rongThan') {
    ctx.beginPath();
    ctx.moveTo(-10, 9);
    ctx.bezierCurveTo(-12, -2, 8, -2, 6, -9);
    ctx.lineWidth = 9.5;
    ctx.strokeStyle = PAL.ink;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 6.2;
    ctx.strokeStyle = '#2EA89A';
    ctx.stroke();
    ell(ctx, 4, -11, 6.2, 5);
    fillInk(ctx, '#4CD4C0', 1.8);
  } else if (id === 'kyLan') {
    ell(ctx, 0, 3, 11, 7.5);
    fillInk(ctx, '#E8A830', 2);
    ell(ctx, -4, -6, 6.5, 6);
    fillInk(ctx, '#F6C84C', 2);
  } else {
    ctx.beginPath();
    ctx.moveTo(-14, -1);
    ctx.quadraticCurveTo(-7, -12, 0, -3);
    ctx.quadraticCurveTo(7, -12, 14, -1);
    ctx.quadraticCurveTo(6, 7, 0, 5);
    ctx.quadraticCurveTo(-6, 7, -14, -1);
    fillInk(ctx, '#C83E2B', 2);
    ell(ctx, 0, -4, 4.5, 6.5);
    fillInk(ctx, '#E85432', 1.8);
  }
  ctx.restore();
}

// ───────────────────────── Flyview Linh Vật Trên Không ─────────────────────────

export function drawFlyingGuardian(
  ctx: Ctx,
  statue: TulinhStatueDef,
  sample: GuardianFlightSample,
  rt: number,
): void {
  ctx.save();

  const liftPx = sample.altitude * 36;
  const gx = sample.x * T;
  const gy = sample.y * T - liftPx;

  // 1. Vệt nguyên tố đặc trưng theo từng linh vật
  drawGuardianElementalTrail(ctx, statue, sample, rt);

  // 2. Bóng đổ trên mặt bàn cờ (cách xa theo độ cao altitude)
  const shadowScale = clamp(1.15 - sample.altitude * 0.35, 0.55, 1.15);
  const shadowAlpha = clamp(0.36 - sample.altitude * 0.14, 0.12, 0.36) * sample.alpha;
  ctx.globalAlpha = shadowAlpha;
  groundShadow(
    ctx,
    sample.x * T + 8,
    sample.y * T + 18 + sample.altitude * 10,
    26 * shadowScale,
    10 * shadowScale,
    0.85,
  );

  // 3. Hào quang & sprite Đông Hồ (hoặc vector dự phòng)
  ctx.globalAlpha = sample.alpha;
  const aura = ctx.createRadialGradient(gx, gy, 6, gx, gy, 54 * sample.scale);
  aura.addColorStop(0, statue.glowColor);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(gx, gy, 54 * sample.scale, 0, TAU);
  ctx.fill();

  ctx.translate(gx, gy);
  ctx.scale(sample.scale, sample.scale);
  ctx.rotate(sample.bankAngle);

  const img = getTulinhImage(statue.id);
  if (img) {
    ctx.scale(sample.flipX ? -1 : 1, 1);
    const size = 114;
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
  } else {
    ctx.rotate(Math.atan2(sample.vy, sample.vx));
    if (statue.id === 'rongThan') drawFlyingDragon(ctx, rt);
    else if (statue.id === 'phuongHoang') drawFlyingPhoenix(ctx, rt);
    else if (statue.id === 'kyLan') drawFlyingQilin(ctx, rt);
    else drawFlyingTurtle(ctx, rt);
  }

  ctx.restore();
}

function drawGuardianElementalTrail(
  ctx: Ctx,
  statue: TulinhStatueDef,
  sample: GuardianFlightSample,
  rt: number,
): void {
  if (sample.trail.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 1; i < sample.trail.length; i++) {
    const a = sample.trail[i - 1];
    const b = sample.trail[i];
    const k = i / sample.trail.length;
    ctx.globalAlpha = sample.alpha * k * 0.65;
    ctx.strokeStyle = statue.color;
    ctx.lineWidth = 2 + k * 9;
    ctx.beginPath();
    ctx.moveTo(a.x * T, a.y * T - a.altitude * 36);
    ctx.lineTo(b.x * T, b.y * T - b.altitude * 36);
    ctx.stroke();

    if (i % 3 === 0) {
      const px = b.x * T;
      const py = b.y * T - b.altitude * 36;
      if (statue.id === 'kimQuy') {
        // Sóng ngọc lan toả dưới mai rùa
        ctx.globalAlpha = sample.alpha * k * 0.45;
        ctx.strokeStyle = '#8CE8D8';
        ctx.lineWidth = 1.6;
        ell(ctx, px, b.y * T + 8, (1 - k) * 20 + 6, (1 - k) * 8 + 3);
        ctx.stroke();
      } else if (statue.id === 'kyLan') {
        // Cụm mây vàng cát tường
        ctx.globalAlpha = sample.alpha * k * 0.7;
        ctx.fillStyle = '#FFF4D0';
        ctx.beginPath();
        ctx.arc(px + Math.sin(rt * 6 + i) * 6, py + 12, 4.5 * k + 1.5, 0, TAU);
        ctx.fill();
      } else if (statue.id === 'phuongHoang') {
        // Lông vũ lửa son & vàng kim
        ctx.globalAlpha = sample.alpha * k * 0.8;
        ctx.fillStyle = i % 2 === 0 ? '#E85432' : '#F3CB6B';
        ctx.beginPath();
        ctx.ellipse(px, py + Math.cos(rt * 9 + i) * 7, 5.5, 2.2, rt + i, 0, TAU);
        ctx.fill();
      } else {
        // Tia chớp ngọc quanh thân Rồng Thần
        ctx.globalAlpha = sample.alpha * k * 0.85;
        ctx.strokeStyle = '#F3CB6B';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px - 6, py - 8);
        ctx.lineTo(px + 2, py + 2);
        ctx.lineTo(px + 9, py - 5);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawFlyingDragon(ctx: Ctx, rt: number): void {
  for (let i = 6; i >= 1; i--) {
    const sx = -i * 6.5;
    const sy = Math.sin(rt * 11 - i * 0.85) * (3 + i * 0.6);
    const r = Math.max(3.5, 9 - i * 0.75);
    ell(ctx, sx, sy, r * 1.15, r * 0.85);
    fillInk(ctx, i % 2 === 0 ? '#2EA89A' : '#4CD4C0', 2);
  }
  ell(ctx, 8, 0, 10, 7.5);
  fillInk(ctx, '#4CD4C0', 2.2);
  line(ctx, 4, -5, -4, -14, 2.5, '#F3CB6B');
  line(ctx, 4, 5, -4, 14, 2.5, '#F3CB6B');
}

function drawFlyingPhoenix(ctx: Ctx, rt: number): void {
  const flap = Math.sin(rt * 14) * 7;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(4, side * 3);
    ctx.quadraticCurveTo(-4, side * (24 + flap), -18, side * (16 + flap * 0.6));
    ctx.quadraticCurveTo(-8, side * 8, -4, side * 2);
    ctx.closePath();
    fillInk(ctx, side === -1 ? '#C83E2B' : '#E85432', 2);
  }
  ell(ctx, 2, 0, 11, 5.5);
  fillInk(ctx, '#F0832E', 2);
  ell(ctx, 13, 0, 5.5, 4.5);
  fillInk(ctx, '#F3CB6B', 1.8);
}

function drawFlyingQilin(ctx: Ctx, _rt: number): void {
  ell(ctx, 0, 0, 14, 8.5);
  fillInk(ctx, '#F0B93A', 2.2);
  ell(ctx, 12, -3, 7, 5.8);
  fillInk(ctx, '#F6CE60', 2);
}

function drawFlyingTurtle(ctx: Ctx, _rt: number): void {
  ell(ctx, 0, 0, 14, 11);
  fillInk(ctx, '#58D6B8', 2.2);
  ell(ctx, 0, 0, 8.5, 6.5);
  fillInk(ctx, '#F0B93A', 1.6);
  ell(ctx, 15, 0, 5.5, 4.5);
  fillInk(ctx, '#58D6B8', 2);
}

// ───────────────────────── Báo Cửa Quái (Đông / Tây / Bắc / Nam Môn) ─────────────────────────

/** Vẽ vòng báo cửa & biển tên cửa sắp mở trên bản đồ 20×12; cửa đóng phủ ấn tối nhẹ. */
export function drawGateTelegraph(
  ctx: Ctx,
  grid: Grid,
  gateNames: readonly string[],
  activeGates: readonly number[],
  rt: number,
): void {
  const activeSet = new Set(activeGates);
  const pulse = 0.65 + 0.35 * Math.sin(rt * 4.2);

  ctx.save();
  for (let i = 0; i < grid.gates.length; i++) {
    const gte = grid.gates[i];
    const cx = gte.x * T + T / 2;
    const cy = gte.y * T + T / 2;

    if (!activeSet.has(i)) {
      // Cửa đóng trong đợt này: phủ ấn niêm phong mờ
      ctx.save();
      ctx.fillStyle = 'rgba(16, 26, 46, 0.56)';
      ctx.beginPath();
      ctx.arc(cx, cy, T * 0.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(169, 198, 232, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 10);
      ctx.lineTo(cx + 10, cy + 10);
      ctx.moveTo(cx + 10, cy - 10);
      ctx.lineTo(cx - 10, cy + 10);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    // Cửa sắp mở: hào quang đỏ son – vàng kim nhấp nháy + mũi tên chỉ vào
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * pulse;
    ctx.strokeStyle = '#E85432';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, T * (0.42 + 0.08 * pulse), 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#F3CB6B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, T * 0.34, 0, TAU);
    ctx.stroke();
    ctx.restore();

    // Biển tên cửa nằm gọn trong khung bàn cờ
    const name = gateNames[i] ?? `Cửa ${i + 1}`;
    let lx = cx;
    let ly = cy;
    if (gte.y === 0) ly = cy + 40;
    else if (gte.y === grid.rows - 1) ly = cy - 40;
    else if (gte.x === 0) {
      lx = cx + 52;
      ly = cy - 26;
    } else if (gte.x === grid.cols - 1) {
      lx = cx - 52;
      ly = cy - 26;
    }

    ctx.save();
    ctx.font = '700 13px "Sarabun", sans-serif';
    const tw = ctx.measureText(name).width;
    const pw = tw + 24;
    const ph = 24;
    ctx.beginPath();
    ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 12);
    ctx.fillStyle = 'rgba(22, 35, 56, 0.92)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#F3CB6B';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(lx - pw / 2 + 10, ly, 3.6, 0, TAU);
    ctx.fillStyle = '#E85432';
    ctx.fill();

    ctx.fillStyle = '#FFF8EA';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, lx + 4, ly + 0.5);
    ctx.restore();
  }
  ctx.restore();
}

/** Hiệu ứng khiên Kim Quy quanh Đình & hoạt ảnh triệu hồi Tứ Linh / Ấn Sơn Hà đang kích hoạt. */
export function drawTulinhSummonFx(
  ctx: Ctx,
  fxList: readonly TulinhSummonFx[],
  grid: Grid,
  rt: number,
  shrineShieldT: number,
  profile: EffectsProfile,
): void {
  const scx = grid.shrineCenter.x * T;
  const scy = grid.shrineCenter.y * T;

  if (shrineShieldT > 0) {
    ctx.save();
    const pulse = 0.72 + Math.sin(rt * 6) * 0.22;
    const g = ctx.createRadialGradient(scx, scy, 30, scx, scy, 82);
    g.addColorStop(0, 'rgba(140, 232, 216, 0.08)');
    g.addColorStop(0.75, `rgba(88, 214, 184, ${0.28 * pulse})`);
    g.addColorStop(1, 'rgba(243, 203, 107, 0.52)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(scx, scy, 82, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#F3CB6B';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(scx, scy, 82, rt * 0.8, rt * 0.8 + TAU);
    ctx.stroke();
    ctx.restore();
  }

  for (const fx of fxList) {
    const k = clamp(fx.t / fx.dur, 0, 1);
    const alpha = k < 0.15 ? k / 0.15 : k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.save();
    drawGuardianBurst(ctx, fx, grid, profile);
    ctx.globalAlpha = alpha;

    if (fx.id === 'sonHa') {
      const r = (1.5 + easeOutCubic(k) * 5.2) * T;
      ctx.strokeStyle = '#C83E2B';
      ctx.lineWidth = 6 * (1 - k * 0.5);
      ctx.beginPath();
      ctx.arc(scx, scy, r, 0, TAU);
      ctx.stroke();

      ctx.translate(scx, scy);
      ctx.scale(1.2 - k * 0.2, 1.2 - k * 0.2);
      ctx.beginPath();
      ctx.roundRect(-42, -42, 84, 84, 14);
      ctx.fillStyle = 'rgba(200, 62, 43, 0.88)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F3CB6B';
      ctx.stroke();
      ctx.fillStyle = '#FFF8EA';
      ctx.font = '800 18px "Alfa Slab One", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SƠN HÀ', 0, 2);
      ctx.restore();
      continue;
    }

    const st = SECRET_STATUES.find((s) => s.id === fx.id);
    const img = getTulinhImage(fx.id);
    const sweepX = fx.id === 'rongThan'
      ? (1.5 + k * 17) * T
      : fx.id === 'phuongHoang'
        ? (18 - k * 16) * T
        : scx;
    const sweepY = fx.id === 'rongThan'
      ? (1.5 + k * 9) * T - Math.sin(k * Math.PI * 3) * 28
      : fx.id === 'phuongHoang'
        ? scy - Math.sin(k * Math.PI) * 140
        : scy - 24 - Math.sin(k * Math.PI) * 44;

    if (st) {
      const rad = (1 + easeOutCubic(k) * 7) * T;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = 4 * (1 - k * 0.6);
      ctx.beginPath();
      ctx.arc(scx, scy, rad, 0, TAU);
      ctx.stroke();
    }

    if (img) {
      const flip = fx.id === 'rongThan' ? true : false;
      ctx.translate(sweepX, sweepY);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(img, -74, -74, 148, 148);
    }
    ctx.restore();
  }
}
