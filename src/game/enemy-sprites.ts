/**
 * Hình vẽ quái bốn chân và Ma trơi (V1-ENM-01): mỗi loài có một nét hình bóng riêng để nhận ra cả ở ảnh đen trắng —
 *  Chuột: hai tai tròn to + đuôi dài uốn chữ S · Cọp: vai rộng, mang tai xù, đuôi dày cong đầu trắng ·
 *  Thằn lằn: viền răng cưa gai đá, chân xoè · Ma trơi: giọt lửa có đuôi khói uốn.
 * Chỉ vẽ — không đọc/ghi trạng thái trận. Toạ độ pixel thế giới, quái hướng về +x sau khi xoay `angle`.
 */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
type Painter = (c: string) => string;
const TAU = Math.PI * 2;
const INK = PAL.ink;

/** Bàn chân: [x, y, pha] theo thứ tự trước-trái, trước-phải, sau-trái, sau-phải. */
type Leg = [number, number, number];

function tailStroke(ctx: Ctx, path: () => void, outline: number, inner: number, color: string): void {
  path();
  ink(ctx, outline);
  path();
  ink(ctx, inner, color);
}

// ───────────────────────── Chuột ─────────────────────────

const RAT_FUR = '#8A7560';
const RAT_PINK = '#D9938A';

export function drawRat(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 5, 14, 6);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 2);
  // đuôi dài uốn chữ S, đầu đuôi cuộn
  tailStroke(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.bezierCurveTo(-20, sw * 9, -28, -sw * 9, -36, sw * 3);
    ctx.quadraticCurveTo(-41, sw * 8, -37, sw * 11);
  }, 4.5, 2.2, C(RAT_PINK));
  for (const [lx, ly, ph] of [[7, -8, 0], [7, 8, Math.PI], [-6, -8, Math.PI], [-6, 8, 0]] as Leg[]) {
    ell(ctx, lx + Math.sin(walk * 2 + ph) * 3, ly, 3.2, 2.2);
    fillInk(ctx, C(RAT_PINK), 1.5);
  }
  // thân hình quả lê
  ell(ctx, -3, 0, 12.5, 9);
  fillInk(ctx, C(RAT_FUR), 2.5);
  ell(ctx, -5, 0, 7, 3.6);
  ctx.fillStyle = C('#6E5B48');
  ctx.fill();
  // đầu nhọn mõm
  ctx.beginPath();
  ctx.moveTo(6, -6.5);
  ctx.quadraticCurveTo(16, -5, 24, 0);
  ctx.quadraticCurveTo(16, 5, 6, 6.5);
  ctx.closePath();
  fillInk(ctx, C('#9A8670'), 2.2);
  // hai tai tròn to (nét nhận diện)
  for (const s of [-1, 1]) {
    ell(ctx, 8, s * 10.5, 6.4, 5.6);
    fillInk(ctx, C(RAT_PINK), 1.8);
    ell(ctx, 8, s * 10.5, 3, 2.6);
    ctx.fillStyle = C('#B96F69');
    ctx.fill();
  }
  ell(ctx, 24, 0, 2.2, 2.2);
  ctx.fillStyle = C('#C0605A');
  ctx.fill();
  for (const s of [-1, 1]) {
    ell(ctx, 15, s * 3, 1.6, 1.6);
    ctx.fillStyle = INK;
    ctx.fill();
    line(ctx, 20, s * 1.5, 28, s * 8, 0.9, INK);
    line(ctx, 20, s * 1.5, 29, s * 3.5, 0.9, INK);
  }
  ctx.restore();
}

// ───────────────────────── Cọp ─────────────────────────

const TIGER_ORANGE = '#E08A2E';
const TIGER_PAW = '#E9A14D';
const TIGER_BELLY = '#FFF3DC';

export function drawTiger(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 6, 24, 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.6);
  drawTigerTail(ctx, C, sw);
  for (const [lx, ly, ph] of [[13, -14, 0], [13, 14, Math.PI], [-13, -13, Math.PI], [-13, 13, 0]] as Leg[]) {
    ell(ctx, lx + Math.sin(walk * 1.6 + ph) * 5, ly, 6.5, 4.6);
    fillInk(ctx, C(TIGER_PAW), 2);
  }
  drawTigerBody(ctx, C);
  drawTigerHead(ctx, C);
  ctx.restore();
}

/** Đuôi dày cong lên, chóp trắng — dày hơn đuôi chuột ≥ 3 lần. */
function drawTigerTail(ctx: Ctx, C: Painter, sw: number): void {
  const path = (): void => {
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.bezierCurveTo(-28, sw * 8, -34, -sw * 8, -43, sw * 5);
    ctx.quadraticCurveTo(-47, sw * 10, -44, sw * 15);
  };
  tailStroke(ctx, path, 10.5, 6.5, C(TIGER_ORANGE));
  ell(ctx, -44, sw * 14, 3.8, 3.8);
  fillInk(ctx, C(TIGER_BELLY), 2);
}

function drawTigerBody(ctx: Ctx, C: Painter): void {
  ell(ctx, 3, 0, 22, 14);
  fillInk(ctx, C(TIGER_ORANGE), 2.8);
  ctx.save();
  ell(ctx, 3, 0, 22, 14);
  ctx.clip();
  for (let k = -3; k <= 2; k++) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(k * 6.5 - 2, s * 15);
      ctx.quadraticCurveTo(k * 6.5 + 2, s * 7.5, k * 6.5 + 1, s * 3);
      ink(ctx, 2.8);
    }
  }
  ctx.restore();
  line(ctx, -16, 0, 12, 0, 2, 'rgba(42,31,23,0.5)');
}

function drawTigerHead(ctx: Ctx, C: Painter): void {
  // mang tai xù ba mũi mỗi bên (nét nhận diện: đầu rộng hơn vai)
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(19, s * 8);
    ctx.lineTo(17, s * 16);
    ctx.lineTo(22, s * 13);
    ctx.lineTo(23, s * 19);
    ctx.lineTo(28, s * 13);
    ctx.lineTo(31, s * 16);
    ctx.lineTo(32, s * 7);
    ctx.closePath();
    fillInk(ctx, C(TIGER_BELLY), 2);
  }
  ell(ctx, 24, 0, 11.5, 11);
  fillInk(ctx, C('#E9962F'), 2.5);
  // tai tròn nhỏ
  for (const s of [-1, 1]) {
    ell(ctx, 17.5, s * 10, 4, 4);
    fillInk(ctx, C(TIGER_ORANGE), 2);
  }
  ell(ctx, 30, 0, 6, 7);
  fillInk(ctx, C(TIGER_BELLY), 1.8);
  ctx.beginPath();
  ctx.moveTo(34, -2.5);
  ctx.lineTo(37, 0);
  ctx.lineTo(34, 2.5);
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
  for (const s of [-1, 1]) {
    ell(ctx, 25, s * 5, 2.4, 2);
    ctx.fillStyle = C('#F3D34A');
    ctx.fill();
    ell(ctx, 25.6, s * 5, 1, 1);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  for (const k of [-3, 0, 3]) line(ctx, 15, k, 19, k * 1.4, 1.8, INK);
}

// ───────────────────────── Thằn lằn đá ─────────────────────────

const LIZARD_HIDE = '#7E8A6A';
const LIZARD_LIMB = '#8F9A78';
/** Số gai đá mỗi bên thân và quãng đặt (px). */
const LIZARD_SPIKES = 5;
const LIZARD_SPIKE_STEP = 7;

export function drawLizard(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 5, 22, 8);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.8);
  // đuôi dài nhọn
  ctx.beginPath();
  ctx.moveTo(-12, -5);
  ctx.quadraticCurveTo(-28, sw * 5, -44, sw * 10);
  ctx.quadraticCurveTo(-28, sw * 5 + 2, -12, 5);
  ctx.closePath();
  fillInk(ctx, C(LIZARD_HIDE), 2.2);
  drawLizardLegs(ctx, C, walk);
  drawLizardSpikes(ctx, C);
  ell(ctx, 0, 0, 17, 11);
  fillInk(ctx, C(LIZARD_HIDE), 2.6);
  drawLizardPlates(ctx, C);
  drawLizardHead(ctx, C);
  ctx.restore();
}

/** Chân xoè ngang, mỗi chân có ba ngón. */
function drawLizardLegs(ctx: Ctx, C: Painter, walk: number): void {
  const legs: Leg[] = [[9, -1, 0], [9, 1, Math.PI], [-9, -1, Math.PI], [-9, 1, 0]];
  for (const [lx, s, ph] of legs) {
    const k = Math.sin(walk * 1.8 + ph) * 4;
    const path = (): void => {
      ctx.beginPath();
      ctx.moveTo(lx, s * 6);
      ctx.lineTo(lx + 3 + k, s * 15);
      ctx.lineTo(lx + 9 + k, s * 18);
    };
    tailStroke(ctx, path, 6.5, 3.4, C(LIZARD_LIMB));
    for (const d of [-4, 0, 4]) line(ctx, lx + 9 + k, s * 18, lx + 11 + k + d * 0.4, s * (21 + Math.abs(d) * 0.2), 1.8, INK);
  }
}

/** Gai đá nhô khỏi mép thân → viền răng cưa. */
function drawLizardSpikes(ctx: Ctx, C: Painter): void {
  for (let k = 0; k < LIZARD_SPIKES; k++) {
    const sx = 10 - k * LIZARD_SPIKE_STEP;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, s * 9);
      ctx.lineTo(sx, s * 17);
      ctx.lineTo(sx + 3.5, s * 9);
      ctx.closePath();
      fillInk(ctx, C('#A4A08E'), 1.8);
    }
  }
}

function drawLizardPlates(ctx: Ctx, C: Painter): void {
  ctx.save();
  ell(ctx, 0, 0, 17, 11);
  ctx.clip();
  for (let r = -1; r <= 1; r++) {
    for (let c = -2; c <= 2; c++) {
      const cx = c * 6.5 + (r % 2 ? 3 : 0);
      const cy = r * 6;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        const px = cx + Math.cos(a) * 3.6;
        const py = cy + Math.sin(a) * 3.2;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = C(r === 0 ? '#A4A08E' : '#939987');
      ctx.fill();
      ink(ctx, 1.2);
    }
  }
  ctx.restore();
}

function drawLizardHead(ctx: Ctx, C: Painter): void {
  ctx.beginPath();
  ctx.moveTo(12, -7);
  ctx.quadraticCurveTo(24, -6, 31, 0);
  ctx.quadraticCurveTo(24, 6, 12, 7);
  ctx.closePath();
  fillInk(ctx, C(LIZARD_LIMB), 2.3);
  for (const s of [-1, 1]) {
    ell(ctx, 20, s * 4, 2.2, 1.8);
    ctx.fillStyle = C('#E3C24A');
    ctx.fill();
    ink(ctx, 1);
  }
}

// ───────────────────────── Ma trơi ─────────────────────────

/** Ma trơi: giọt lửa xanh lơ lửng + đuôi khói uốn (hình bóng "con ma"). Ánh sáng vẽ riêng ở lớp chiếu sáng. */
export function drawWisp(ctx: Ctx, x: number, y: number, t: number, flash: number, glow: HTMLCanvasElement | null): void {
  const bob = Math.sin(t * 3.2) * 3.5;
  groundShadow(ctx, x, y + 8, 9, 3.5, 0.15);
  const cy = y - 16 + bob;
  if (glow) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.75;
    ctx.drawImage(glow, x - 30, cy - 30, 60, 60);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  drawWispTail(ctx, x, cy, t);
  const fl = Math.sin(t * 13) * 2;
  ctx.beginPath();
  ctx.moveTo(x, cy - 22 - fl);
  ctx.bezierCurveTo(x + 4, cy - 12, x + 12, cy - 6, x + 11, cy + 2);
  ctx.arc(x, cy + 2, 11, 0, Math.PI);
  ctx.bezierCurveTo(x - 12, cy - 6, x - 5, cy - 9, x - 3, cy - 15);
  ctx.quadraticCurveTo(x - 1, cy - 12, x, cy - 22 - fl);
  ctx.closePath();
  const g = ctx.createRadialGradient(x, cy + 2, 1, x, cy, 18);
  g.addColorStop(0, flash > 0 ? '#FFFFFF' : '#F2FFFC');
  g.addColorStop(0.45, flash > 0 ? '#E0FFFA' : '#8FF2E4');
  g.addColorStop(1, '#3FB7B0');
  ctx.fillStyle = g;
  ctx.fill();
  ink(ctx, 2.2, '#1D4E5A');
  // hai ngọn lửa nhỏ bên đầu
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * 9, cy - 4);
    ctx.quadraticCurveTo(x + s * 15, cy - 10 - fl * s, x + s * 14, cy - 16);
    ctx.quadraticCurveTo(x + s * 9, cy - 11, x + s * 6, cy - 7);
    ctx.closePath();
    ctx.fillStyle = flash > 0 ? '#E0FFFA' : '#8FF2E4';
    ctx.fill();
    ink(ctx, 1.6, '#1D4E5A');
  }
  for (const s of [-1, 1]) {
    ell(ctx, x + s * 4, cy + 2, 1.8, 2.8);
    ctx.fillStyle = '#1D4E5A';
    ctx.fill();
  }
}

/** Đuôi khói: dải thon dần uốn lượn phía dưới giọt lửa. */
function drawWispTail(ctx: Ctx, x: number, cy: number, t: number): void {
  const sway = Math.sin(t * 4) * 5;
  ctx.beginPath();
  ctx.moveTo(x - 8, cy + 7);
  ctx.bezierCurveTo(x - 10 + sway, cy + 16, x + 8 - sway, cy + 20, x + sway, cy + 30);
  ctx.bezierCurveTo(x + 10 + sway, cy + 19, x + 12 - sway, cy + 14, x + 8, cy + 7);
  ctx.closePath();
  ctx.fillStyle = '#6FD9CC';
  ctx.fill();
  ink(ctx, 2, '#1D4E5A');
}

// ───────────────────────── Lợn lòi (H8, V1-ENM-08) ─────────────────────────

const BOAR_COAT = '#3E2E22';
const BOAR_SNOUT = '#9E7864';
const BOAR_TUSK = '#FFF8EA';

/**
 * Lợn lòi nhìn từ trên/chéo (V1-ENM-08): thân thấp đậm, bờm dựng dọc sống lưng, mõm dài,
 * cặp nanh cong trắng rõ ở cả ảnh đen trắng. Khi lao (`charging`): thân chúi + vệt tốc độ;
 * khi khựng (`stumbling`): thân lắc loạng choạng.
 */
export function drawBoar(
  ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number,
  charging = false, stumbling = false,
): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 6, 20, 8);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + (stumbling ? Math.sin(walk * 4) * 0.24 : 0));
  if (charging) ctx.translate(4, 0);
  const sw = Math.sin(walk * (charging ? 3.2 : 1.9));
  // vệt tốc độ phía sau khi đang lao
  if (charging) {
    for (const sy of [-8, 0, 8]) line(ctx, -22, sy, -34 - (sy === 0 ? 5 : 0), sy, 2, 'rgba(242,227,198,0.85)');
  }
  // đuôi ngắn xoắn
  tailStroke(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.quadraticCurveTo(-24, sw * 5, -26, sw * 2 - 4);
  }, 4, 2, C(BOAR_COAT));
  // 4 chân móng guốc
  for (const [lx, ly, ph] of [[10, -11, 0], [10, 11, Math.PI], [-10, -10, Math.PI], [-10, 10, 0]] as Leg[]) {
    ell(ctx, lx + Math.sin(walk * (charging ? 3.2 : 1.9) + ph) * (charging ? 6 : 3.5), ly, 4.4, 3);
    fillInk(ctx, C('#2A1F17'), 1.8);
  }
  // thân chắc thấp
  ell(ctx, -1, 0, 18, 12.5);
  fillInk(ctx, C(BOAR_COAT), 2.8);
  // bờm lông dựng dọc sống lưng (nét nhận diện mạnh)
  ctx.beginPath();
  for (let i = -14; i <= 10; i += 4) {
    ctx.moveTo(i, -2.5);
    ctx.lineTo(i + 2, -5.5);
    ctx.lineTo(i + 4, 2.5);
  }
  ink(ctx, 2.2, C('#231810'));
  // đầu chúi + mõm dài
  ctx.beginPath();
  ctx.moveTo(8, -9);
  ctx.quadraticCurveTo(21, -7, 26, -3.5);
  ctx.lineTo(26, 3.5);
  ctx.quadraticCurveTo(21, 7, 8, 9);
  ctx.closePath();
  fillInk(ctx, C('#4E3A2B'), 2.4);
  // mũi đĩa đặc trưng
  ell(ctx, 26, 0, 2.8, 4.5);
  fillInk(ctx, C(BOAR_SNOUT), 1.8);
  // hai tai nhọn dựng
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(7, s * 8);
    ctx.lineTo(4, s * 14);
    ctx.lineTo(12, s * 10);
    ctx.closePath();
    fillInk(ctx, C(BOAR_COAT), 1.8);
  }
  // cặp nanh cong trắng nổi bật (phân biệt ngay với Cọp)
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(19, s * 5);
    ctx.quadraticCurveTo(26, s * 11, 22, s * 15);
    ctx.quadraticCurveTo(22, s * 9, 16, s * 6);
    ctx.closePath();
    fillInk(ctx, C(BOAR_TUSK), 1.8);
  }
  // mắt đỏ son nhỏ
  for (const s of [-1, 1]) {
    ell(ctx, 16, s * 4.5, 2.1, 1.8);
    fillInk(ctx, charging ? '#FF5A3C' : PAL.red, 1.2);
  }
  ctx.restore();
}
