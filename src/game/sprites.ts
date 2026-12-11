/**
 * Hình vẽ bằng code theo tinh thần tranh Đông Hồ: viền mực đậm, mảng màu phẳng, màu ấm.
 * Mọi hàm vẽ nhận toạ độ pixel thế giới (1 ô = 64px).
 */
import { PAL } from '../data/palette';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const INK = PAL.ink;

// ───────────────────────── Tiện ích màu ─────────────────────────

const mixCache = new Map<string, string>();
function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, k: number): string {
  const key = `${a}|${b}|${k.toFixed(2)}`;
  let v = mixCache.get(key);
  if (!v) {
    const [r1, g1, b1] = hexToRgb(a);
    const [r2, g2, b2] = hexToRgb(b);
    const r = Math.round(r1 + (r2 - r1) * k);
    const g = Math.round(g1 + (g2 - g1) * k);
    const bb = Math.round(b1 + (b2 - b1) * k);
    v = `rgb(${r},${g},${bb})`;
    mixCache.set(key, v);
  }
  return v;
}
/** Trả về hàm tô màu: khi trúng đòn thì sáng trắng. */
export function painter(flash: number): (c: string) => string {
  if (flash <= 0) return (c) => c;
  return (c) => (c.startsWith('#') ? mix(c, '#FFFFFF', 0.7 * flash) : c);
}

// ───────────────────────── Tiện ích vẽ ─────────────────────────

export function ink(ctx: Ctx, w = 2.5, color: string = INK): void {
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}
export function fillInk(ctx: Ctx, fill: string, w = 2.5): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ink(ctx, w);
}
export function ell(ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
}
export function groundShadow(ctx: Ctx, x: number, y: number, rx: number, ry: number, a = 0.22): void {
  ctx.fillStyle = `rgba(42,31,23,${a})`;
  ell(ctx, x, y, rx, ry);
  ctx.fill();
}
export function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}
/** Cây tre/cột tre: viền mực + thân xanh + đốt. */
function bambooPole(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, color: string = PAL.bamboo): void {
  line(ctx, x1, y1, x2, y2, w + 3, INK);
  line(ctx, x1, y1, x2, y2, w, color);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.floor(len / 11);
  for (let k = 1; k <= n; k++) {
    const t = k / (n + 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t;
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    line(ctx, x - nx * w * 0.6, y - ny * w * 0.6, x + nx * w * 0.6, y + ny * w * 0.6, 1.4, INK);
  }
}
function seeded(seed: number): () => number {
  let s = (seed * 9301 + 49297) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
/** Đèn lồng đỏ nhỏ. */
export function lantern(ctx: Ctx, x: number, y: number, s = 1): void {
  line(ctx, x, y - 7 * s, x, y - 3 * s, 1.5, INK);
  ell(ctx, x, y + 2 * s, 5 * s, 6 * s);
  fillInk(ctx, PAL.red, 1.8);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(x - 3 * s, y - 4.5 * s, 6 * s, 2 * s);
  ctx.fillRect(x - 3 * s, y + 7 * s, 6 * s, 2 * s);
  line(ctx, x - 2.5 * s, y + 2 * s, x + 2.5 * s, y + 2 * s, 1, 'rgba(255,214,107,0.8)');
  line(ctx, x, y + 9 * s, x, y + 13 * s, 1.5, PAL.gold);
}
/** Cờ đuôi nheo đỏ (dấu hiệu cấp 2). */
function pennant(ctx: Ctx, x: number, y: number, h: number, t: number): void {
  line(ctx, x, y, x, y - h, 4.5, INK);
  line(ctx, x, y, x, y - h, 2, PAL.woodLight);
  const top = y - h + 2;
  const wv = Math.sin(t * 6) * 2.5;
  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.quadraticCurveTo(x + 10, top + 1 + wv, x + 22, top + 3 + wv);
  ctx.lineTo(x + 15, top + 7 + wv * 0.6);
  ctx.lineTo(x + 22, top + 11 + wv);
  ctx.quadraticCurveTo(x + 10, top + 12 + wv * 0.5, x, top + 13);
  ctx.closePath();
  fillInk(ctx, PAL.red, 2);
  ell(ctx, x + 7, top + 6.5 + wv * 0.4, 2.2, 2.2);
  ctx.fillStyle = PAL.gold;
  ctx.fill();
  ell(ctx, x, y - h - 1, 2.6, 2.6);
  fillInk(ctx, PAL.gold, 1.5);
}

// ───────────────────────── Tháp ─────────────────────────

export function drawArcher(ctx: Ctx, x: number, y: number, level: number, angle: number, fireT: number, t: number): void {
  groundShadow(ctx, x, y + 20, 25, 8);
  const L2 = level >= 2;
  const lift = L2 ? 4 : 0;
  // chân sau
  bambooPole(ctx, x - 13, y + 12, x - 13, y - 8 - lift, 3.5, PAL.bambooDark);
  bambooPole(ctx, x + 13, y + 12, x + 13, y - 8 - lift, 3.5, PAL.bambooDark);
  // giằng chéo
  line(ctx, x - 17, y + 16, x + 17, y + 1, 2, PAL.woodDark);
  line(ctx, x + 17, y + 16, x - 17, y + 1, 2, PAL.woodDark);
  // chân trước
  bambooPole(ctx, x - 18, y + 20, x - 18, y - 4 - lift, 4);
  bambooPole(ctx, x + 18, y + 20, x + 18, y - 4 - lift, 4);
  const py = y - 6 - lift;
  // sàn
  ctx.beginPath();
  ctx.moveTo(x - 20, py - 8);
  ctx.lineTo(x + 20, py - 8);
  ctx.lineTo(x + 24, py);
  ctx.lineTo(x - 24, py);
  ctx.closePath();
  fillInk(ctx, PAL.woodLight, 2.2);
  ctx.beginPath();
  ctx.rect(x - 24, py, 48, 6);
  fillInk(ctx, PAL.wood, 2.2);
  for (let k = -16; k <= 16; k += 8) line(ctx, x + k, py + 1, x + k, py + 5, 1, PAL.woodDark);
  // cột mái
  const roofY = py - 24;
  bambooPole(ctx, x - 15, py - 6, x - 15, roofY + 2, 2.5, PAL.bambooDark);
  bambooPole(ctx, x + 15, py - 6, x + 15, roofY + 2, 2.5, PAL.bambooDark);
  // lính canh đội nón lá
  const facingBack = Math.sin(angle) < -0.3;
  const drawBow = (): void => {
    const cx = x;
    const cy = py - 9;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle) * 0.7;
    const recoil = fireT < 0.12 ? (0.12 - fireT) * 30 : 0;
    const sx = cx - dx * (2 + recoil);
    const sy = cy - dy * (2 + recoil);
    const ex = cx + dx * 15;
    const ey = cy + dy * 15;
    line(ctx, sx, sy, ex, ey, 5, INK);
    line(ctx, sx, sy, ex, ey, 2.6, PAL.woodDark);
    // cánh nỏ
    const px = -dy;
    const pyy = dx;
    const bx = cx + dx * 11;
    const by = cy + dy * 11;
    ctx.beginPath();
    ctx.moveTo(bx + px * 9 - dx * 3, by + pyy * 9 - dy * 3);
    ctx.quadraticCurveTo(bx + dx * 3, by + dy * 3, bx - px * 9 - dx * 3, by - pyy * 9 - dy * 3);
    ink(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(bx + px * 9 - dx * 3, by + pyy * 9 - dy * 3);
    ctx.quadraticCurveTo(bx + dx * 3, by + dy * 3, bx - px * 9 - dx * 3, by - pyy * 9 - dy * 3);
    ink(ctx, 2, PAL.wood);
    // dây nỏ
    const pull = fireT < 0.1 ? 0 : 4;
    ctx.beginPath();
    ctx.moveTo(bx + px * 9 - dx * 3, by + pyy * 9 - dy * 3);
    ctx.lineTo(bx - dx * pull, by - dy * pull);
    ctx.lineTo(bx - px * 9 - dx * 3, by - pyy * 9 - dy * 3);
    ink(ctx, 1, PAL.paper);
  };
  if (facingBack) drawBow();
  // thân
  ell(ctx, x, py - 9, 7, 6);
  fillInk(ctx, PAL.indigo, 2);
  // nón lá
  ctx.beginPath();
  ctx.moveTo(x - 10, py - 15);
  ctx.quadraticCurveTo(x, py - 13, x + 10, py - 15);
  ctx.lineTo(x, py - 24);
  ctx.closePath();
  fillInk(ctx, PAL.goldLight, 2);
  line(ctx, x - 4, py - 17, x + 4, py - 17, 1, PAL.thatchDark);
  if (!facingBack) drawBow();
  // mái tranh
  ctx.beginPath();
  ctx.moveTo(x - 28, roofY + 4);
  ctx.quadraticCurveTo(x, roofY + 8, x + 28, roofY + 4);
  ctx.lineTo(x + 14, roofY - 14);
  ctx.quadraticCurveTo(x, roofY - 16, x - 14, roofY - 14);
  ctx.closePath();
  fillInk(ctx, PAL.thatch, 2.5);
  ctx.save();
  ctx.clip();
  for (let k = -30; k <= 30; k += 5) line(ctx, x + k * 0.5, roofY - 14, x + k, roofY + 6, 1, PAL.thatchDark);
  ctx.restore();
  line(ctx, x - 14, roofY - 14, x + 14, roofY - 14, 4, INK);
  line(ctx, x - 13, roofY - 14, x + 13, roofY - 14, 2, PAL.thatchDark);
  if (L2) {
    ctx.beginPath();
    ctx.moveTo(x - 28, roofY + 4);
    ctx.quadraticCurveTo(x, roofY + 8, x + 28, roofY + 4);
    ink(ctx, 3, PAL.red);
    // lan can đỏ
    line(ctx, x - 22, py - 5, x + 22, py - 5, 2, PAL.red);
    pennant(ctx, x + 2, roofY - 14, 20, t);
  }
  lantern(ctx, x - 24, roofY + 12, 0.8);
}

export function drawCatapult(ctx: Ctx, x: number, y: number, level: number, angle: number, fireT: number): void {
  const L2 = level >= 2;
  groundShadow(ctx, x, y + 14, 28, 10);
  const dx = Math.cos(angle);
  const dy = Math.sin(angle) * 0.75;
  const px = -Math.sin(angle);
  const py = Math.cos(angle) * 0.75;
  const bx = x;
  const by = y + 6;
  const P = (a: number, b: number): [number, number] => [bx + dx * a + px * b, by + dy * a + py * b];
  // bánh xe
  const wheels: [number, number][] = [[-15, -17], [14, -17], [-15, 17], [14, 17]];
  const drawWheel = (a: number, b: number): void => {
    const [wx, wy] = P(a, b);
    ell(ctx, wx, wy, 6.5, 6.5);
    fillInk(ctx, PAL.woodDark, 2);
    ell(ctx, wx, wy, 2, 2);
    ctx.fillStyle = L2 ? PAL.gold : PAL.woodLight;
    ctx.fill();
  };
  for (const [a, b] of wheels) if (P(a, b)[1] < by) drawWheel(a, b);
  // khung đế
  const beam = (a1: number, b1: number, a2: number, b2: number, w: number): void => {
    const [x1, y1] = P(a1, b1);
    const [x2, y2] = P(a2, b2);
    line(ctx, x1, y1, x2, y2, w + 3.5, INK);
    line(ctx, x1, y1, x2, y2, w, PAL.wood);
  };
  beam(-22, -12, 22, -12, 6);
  beam(-22, 12, 22, 12, 6);
  beam(-16, -14, -16, 14, 5);
  beam(15, -14, 15, 14, 5);
  if (L2) {
    const [ax, ay] = P(-22, -12);
    const [cx2, cy2] = P(22, 12);
    line(ctx, ax, ay, cx2, cy2, 1.5, '#3A3A3A');
  }
  // trụ đỡ trục
  const pivotH = 18;
  const [lx, ly] = P(-2, -11);
  const [rx, ry] = P(-2, 11);
  const pvx = bx - dx * 2;
  const pvy = by - dy * 2 - pivotH;
  for (const [sx, sy] of [[lx, ly], [rx, ry]] as [number, number][]) {
    line(ctx, sx, sy, pvx + (sx - bx) * 0.5, pvy + (sy - by) * 0.3, 7, INK);
    line(ctx, sx, sy, pvx + (sx - bx) * 0.5, pvy + (sy - by) * 0.3, 4, PAL.woodLight);
  }
  // cần ném
  const loaded = Math.PI - 0.45;
  const fired = 0.35;
  let phi = loaded;
  if (fireT < 0.12) phi = loaded + (fired - loaded) * (fireT / 0.12);
  else if (fireT < 1.0) phi = fired + (loaded - fired) * easeOut((fireT - 0.12) / 0.88);
  const Larm = L2 ? 30 : 27;
  const tipX = pvx + dx * Larm * Math.cos(phi);
  const tipY = pvy + dy * Larm * Math.cos(phi) - Larm * Math.sin(phi) * 0.85;
  const cwX = pvx - (tipX - pvx) * 0.32;
  const cwY = pvy - (tipY - pvy) * 0.32;
  line(ctx, cwX, cwY, tipX, tipY, 8, INK);
  line(ctx, cwX, cwY, tipX, tipY, 4.5, PAL.woodLight);
  // đối trọng
  ctx.beginPath();
  ctx.rect(cwX - 7, cwY - 5, 14, 11);
  fillInk(ctx, L2 ? PAL.stoneDark : PAL.wood, 2);
  if (L2) line(ctx, cwX - 7, cwY, cwX + 7, cwY, 1.5, PAL.gold);
  // trục
  ell(ctx, pvx, pvy, 3.5, 3.5);
  fillInk(ctx, L2 ? PAL.gold : PAL.woodDark, 1.5);
  // giỏ đá
  ell(ctx, tipX, tipY, 6, 4.5);
  fillInk(ctx, PAL.thatchDark, 2);
  if (fireT > 0.8 || fireT < 0.02) {
    ell(ctx, tipX, tipY - 3, 5, 5);
    fillInk(ctx, PAL.stone, 2);
    ell(ctx, tipX - 1.5, tipY - 4.5, 1.6, 1.6);
    ctx.fillStyle = PAL.stoneLight;
    ctx.fill();
  }
  for (const [a, b] of wheels) if (P(a, b)[1] >= by) drawWheel(a, b);
  if (L2) {
    const [fx, fy] = P(-20, 13);
    pennant(ctx, fx, fy, 30, fireT + x);
  }
  const [lx2, ly2] = P(18, -13);
  lantern(ctx, lx2, ly2 - 12, 0.75);
}

export function drawDrum(ctx: Ctx, x: number, y: number, level: number, beatT: number, t: number): void {
  const L2 = level >= 2;
  groundShadow(ctx, x, y + 18, 27, 9);
  const period = 0.9;
  const ph = (beatT % period) / period;
  const pulse = Math.exp(-ph * 7);
  // giá gỗ
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 8);
  ctx.lineTo(x + 26, y + 8);
  ctx.lineTo(x + 22, y + 16);
  ctx.lineTo(x - 22, y + 16);
  ctx.closePath();
  fillInk(ctx, PAL.wood, 2.2);
  if (L2) {
    // dùi trống bắt chéo phía sau
    const sw = Math.sin(beatT / period * TAU) * 0.15;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(x + s * 18, y - 10);
      ctx.rotate(s * (0.6 + sw));
      line(ctx, 0, 0, 0, -26, 6, INK);
      line(ctx, 0, 0, 0, -26, 3, PAL.woodLight);
      ell(ctx, 0, -27, 4.5, 4.5);
      fillInk(ctx, PAL.red, 2);
      ctx.restore();
    }
  }
  // thân trống
  const top = y - 8;
  const bot = y + 7;
  ctx.beginPath();
  ctx.moveTo(x - 22, top);
  ctx.bezierCurveTo(x - 25, top + 6, x - 19, bot - 6, x - 23, bot);
  ctx.ellipse(x, bot, 23, 7, 0, Math.PI, 0, true);
  ctx.bezierCurveTo(x + 19, bot - 6, x + 25, top + 6, x + 22, top);
  ctx.closePath();
  fillInk(ctx, PAL.bronze, 2.5);
  // hoa văn thân
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 26, top, 52, bot - top + 8);
  ctx.clip();
  for (const yy of [top + 4, top + 10]) {
    ell(ctx, x, yy, 23, 9);
    ink(ctx, 1.2, PAL.bronzeDark);
  }
  ctx.beginPath();
  for (let k = -20; k <= 20; k += 5) {
    ctx.moveTo(x + k, top + 13);
    ctx.lineTo(x + k + 2.5, top + 16);
    ctx.lineTo(x + k + 5, top + 13);
  }
  ink(ctx, 1.2, PAL.bronzeDark);
  ctx.restore();
  // mặt trống
  const face = mix(PAL.bronzeLight, PAL.goldLight, Math.min(1, pulse * (L2 ? 1 : 0.8)));
  ell(ctx, x, top, 22, 9.5);
  fillInk(ctx, face, 2.5);
  for (const r of [0.75, 0.5]) {
    ell(ctx, x, top, 22 * r, 9.5 * r);
    ink(ctx, 1.1, PAL.bronzeDark);
  }
  // ngôi sao giữa mặt trống
  ctx.beginPath();
  const n = 12;
  for (let k = 0; k <= n * 2; k++) {
    const a = (k / (n * 2)) * TAU;
    const rr = k % 2 === 0 ? 8 : 3;
    const xx = x + Math.cos(a) * rr;
    const yy = top + Math.sin(a) * rr * 0.43;
    if (k === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.fillStyle = L2 ? PAL.gold : PAL.bronzeDark;
  ctx.fill();
  // cóc trên vành
  for (const a of [0.6, 2.55, 3.7, 5.7]) {
    const fx = x + Math.cos(a) * 19;
    const fy = top + Math.sin(a) * 8;
    ell(ctx, fx, fy - 1, 3, 2.3);
    fillInk(ctx, PAL.bronzeDark, 1.2);
  }
  if (pulse > 0.25) {
    ell(ctx, x, top, 22 + (1 - pulse) * 8, 9.5 + (1 - pulse) * 4);
    ink(ctx, 2, `rgba(243,203,107,${pulse})`);
  }
  if (L2) {
    // dải lụa đỏ
    const wv = Math.sin(t * 3) * 2;
    ctx.beginPath();
    ctx.moveTo(x - 23, bot - 2);
    ctx.quadraticCurveTo(x - 30, bot + 6 + wv, x - 27, bot + 14);
    ink(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(x - 23, bot - 2);
    ctx.quadraticCurveTo(x - 30, bot + 6 + wv, x - 27, bot + 14);
    ink(ctx, 2.5, PAL.red);
  }
  lantern(ctx, x + 25, y - 6, 0.75);
}

export function drawForge(ctx: Ctx, x: number, y: number, level: number, angle: number, fireT: number, t: number): void {
  const L2 = level >= 2;
  groundShadow(ctx, x, y + 18, 27, 9);
  // nền đá
  ell(ctx, x, y + 12, 25, 8);
  fillInk(ctx, PAL.stone, 2.2);
  // ống bễ (piston tre)
  const pump = Math.sin(t * 7);
  for (const [ox, ph] of [[-25, 0], [-18, Math.PI]] as [number, number][]) {
    const h = 4 + Math.sin(t * 7 + ph) * 4;
    ctx.beginPath();
    ctx.rect(x + ox - 3, y - 6, 6, 18);
    fillInk(ctx, PAL.bamboo, 1.8);
    line(ctx, x + ox, y - 6, x + ox, y - 12 - h, 2, INK);
    ell(ctx, x + ox, y - 13 - h, 3, 1.6);
    fillInk(ctx, PAL.woodLight, 1.3);
  }
  void pump;
  // ống khói
  const chim = (cx: number, h: number): void => {
    ctx.beginPath();
    ctx.rect(cx - 4.5, y - 14 - h, 9, h);
    fillInk(ctx, mix(PAL.red, PAL.woodDark, 0.35), 2);
    ctx.beginPath();
    ctx.rect(cx - 6, y - 17 - h, 12, 4);
    fillInk(ctx, PAL.stoneDark, 1.8);
  };
  chim(x + 11, 16);
  if (L2) chim(x - 6, 12);
  // lò vòm
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 12);
  ctx.bezierCurveTo(x - 24, y - 8, x - 12, y - 20, x, y - 20);
  ctx.bezierCurveTo(x + 12, y - 20, x + 24, y - 8, x + 22, y + 12);
  ctx.closePath();
  fillInk(ctx, '#B8673A', 2.5);
  ctx.save();
  ctx.clip();
  for (let k = 0; k < 4; k++) {
    const yy = y + 8 - k * 7;
    ctx.beginPath();
    ctx.moveTo(x - 26, yy);
    ctx.quadraticCurveTo(x, yy + 4, x + 26, yy);
    ink(ctx, 1, '#8A4526');
    for (let j = -2; j <= 2; j++) {
      const xx = x + j * 9 + (k % 2) * 4.5;
      line(ctx, xx, yy, xx, yy - 6, 1, '#8A4526');
    }
  }
  if (L2) {
    for (const yy of [y - 4, y + 6]) {
      ctx.beginPath();
      ctx.moveTo(x - 26, yy);
      ctx.quadraticCurveTo(x, yy + 5, x + 26, yy);
      ink(ctx, 3, '#3A3330');
    }
  }
  ctx.restore();
  // miệng lò
  const flick = 0.75 + Math.sin(t * 23) * 0.12 + Math.sin(t * 37) * 0.1 + (fireT < 0.25 ? 0.3 : 0);
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 12);
  ctx.lineTo(x - 8, y + 4);
  ctx.quadraticCurveTo(x, y - 6, x + 8, y + 4);
  ctx.lineTo(x + 8, y + 12);
  ctx.closePath();
  const g = ctx.createLinearGradient(x, y - 4, x, y + 12);
  g.addColorStop(0, L2 ? '#FFF3B0' : PAL.fireLight);
  g.addColorStop(1, PAL.fire);
  ctx.fillStyle = g;
  ctx.globalAlpha = Math.min(1, flick);
  ctx.fill();
  ctx.globalAlpha = 1;
  ink(ctx, 2.2);
  // vòi phun xoay theo mục tiêu
  const nx = x - 2;
  const ny = y - 17;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle) * 0.7;
  const len = L2 ? 17 : 14;
  line(ctx, nx, ny, nx + dx * len, ny + dy * len, 9, INK);
  line(ctx, nx, ny, nx + dx * len, ny + dy * len, 5.5, L2 ? PAL.gold : PAL.bronze);
  ell(ctx, nx, ny, 5, 4);
  fillInk(ctx, PAL.bronzeDark, 1.8);
  if (fireT < 0.2) {
    const k = 1 - fireT / 0.2;
    const fx = nx + dx * (len + 4);
    const fy = ny + dy * (len + 4);
    ell(ctx, fx, fy, 5 + k * 4, 4 + k * 3, angle);
    ctx.fillStyle = `rgba(255,200,90,${k})`;
    ctx.fill();
  }
  if (L2) {
    ctx.beginPath();
    ctx.ellipse(x, y + 12, 25, 8, 0, 0.1, Math.PI - 0.1);
    ink(ctx, 2.5, PAL.red);
  }
  lantern(ctx, x + 22, y - 10, 0.7);
}

// ───────────────────────── Bẫy & luỹ ─────────────────────────

export function drawSpike(ctx: Ctx, x: number, y: number, dur: number, maxDur: number, hitT: number): void {
  const shake = hitT < 0.15 ? Math.sin(hitT * 120) * 2 : 0;
  ell(ctx, x, y + 9, 21, 7);
  fillInk(ctx, PAL.roadDark, 2);
  const n = Math.max(1, Math.ceil((dur / maxDur) * 7));
  const slots: [number, number, number][] = [
    [-14, 8, -0.45], [14, 8, 0.45], [-7, 4, -0.2], [7, 4, 0.2], [0, 10, 0], [-10, 12, -0.3], [10, 12, 0.3],
  ];
  const order = [4, 2, 3, 0, 1, 5, 6].slice(0, n);
  const items = order.map((k) => slots[k]).sort((a, b) => a[1] - b[1]);
  for (const [ox, oy, lean] of items) {
    const bx = x + ox + shake;
    const by = y + oy;
    const tx = bx + Math.sin(lean) * 20;
    const tyy = by - 22;
    ctx.beginPath();
    ctx.moveTo(bx - 3.5, by);
    ctx.lineTo(tx, tyy);
    ctx.lineTo(bx + 3.5, by);
    ctx.closePath();
    fillInk(ctx, PAL.bambooLight, 1.8);
    line(ctx, bx - 2, by - 6, bx + 2, by - 6, 1.2, INK);
    // mũi vót
    ctx.beginPath();
    ctx.moveTo(bx + (tx - bx) * 0.7 - 1.5, by + (tyy - by) * 0.7);
    ctx.lineTo(tx, tyy);
    ctx.lineTo(bx + (tx - bx) * 0.7 + 1.5, by + (tyy - by) * 0.7);
    ctx.fillStyle = PAL.paper;
    ctx.fill();
  }
  // dây buộc
  ctx.beginPath();
  ctx.ellipse(x + shake, y + 7, 13, 4, 0, 0, Math.PI);
  ink(ctx, 2, PAL.thatchDark);
}

export function drawPit(ctx: Ctx, x: number, y: number, seed: number): void {
  const r = seeded(seed);
  ctx.beginPath();
  for (let k = 0; k <= 12; k++) {
    const a = (k / 12) * TAU;
    const rr = 1 + (r() - 0.5) * 0.12;
    const xx = x + Math.cos(a) * 23 * rr;
    const yy = y + 2 + Math.sin(a) * 17 * rr;
    if (k === 0) ctx.moveTo(xx, yy);
    else ctx.lineTo(xx, yy);
  }
  ctx.closePath();
  ctx.fillStyle = '#B89A62';
  ctx.fill();
  ctx.setLineDash([5, 4]);
  ink(ctx, 2, INK);
  ctx.setLineDash([]);
  ctx.save();
  ctx.clip();
  for (let k = -3; k <= 3; k++) {
    line(ctx, x + k * 8 - 12, y - 16, x + k * 8 + 12, y + 20, 1.4, PAL.thatchDark);
    line(ctx, x + k * 8 + 12, y - 16, x + k * 8 - 12, y + 20, 1.1, PAL.thatch);
  }
  ctx.restore();
  for (let k = 0; k < 5; k++) {
    const lx = x + (r() - 0.5) * 30;
    const ly = y + (r() - 0.5) * 20;
    ell(ctx, lx, ly, 5, 2.3, r() * 3);
    fillInk(ctx, k % 2 ? PAL.green : PAL.bambooLight, 1.2);
  }
}

export function drawPitHole(ctx: Ctx, x: number, y: number, k: number): void {
  ctx.globalAlpha = Math.max(0, 1 - k);
  ell(ctx, x, y + 2, 21, 15);
  fillInk(ctx, '#3A2A1C', 2.5);
  for (let i = -2; i <= 2; i++) {
    const bx = x + i * 7;
    ctx.beginPath();
    ctx.moveTo(bx - 2.5, y + 10);
    ctx.lineTo(bx, y - 3);
    ctx.lineTo(bx + 2.5, y + 10);
    ctx.closePath();
    fillInk(ctx, PAL.bambooLight, 1.2);
  }
  ctx.globalAlpha = 1;
}

interface Stalk {
  ox: number;
  oy: number;
  h: number;
  lean: number;
  dark: boolean;
}
const stalkCache = new Map<number, Stalk[]>();
function stalksFor(seed: number, count: number): Stalk[] {
  const key = seed * 100 + count;
  let s = stalkCache.get(key);
  if (!s) {
    const r = seeded(seed);
    s = [];
    for (let k = 0; k < count; k++) {
      const ox = -22 + (44 * k) / (count - 1) + (r() - 0.5) * 4;
      s.push({ ox, oy: 4 + r() * 10, h: 32 + r() * 18, lean: (ox / 22) * 0.25 + (r() - 0.5) * 0.15, dark: k % 3 === 1 });
    }
    s.sort((a, b) => a.oy - b.oy);
    stalkCache.set(key, s);
  }
  return s;
}

export type ClumpLayer = 'all' | 'back' | 'front';

/** Luỹ tre / bụi tre. */
export function drawBambooClump(
  ctx: Ctx, x: number, y: number, t: number, seed: number,
  opts: {
    hpRatio?: number; hitT?: number; dark?: boolean; count?: number; mound?: boolean;
    /** 'back': nền + thân tre xa; 'front': thân tre gần (xen kẽ, để vẽ quái luồn giữa hai lớp); mặc định cả hai */
    layer?: ClumpLayer;
  } = {},
): void {
  const hpRatio = opts.hpRatio ?? 1;
  const shake = (opts.hitT ?? 9) < 0.18 ? Math.sin(t * 90) * 1.8 : 0;
  const stalks = stalksFor(seed, opts.count ?? 9);
  const layer = opts.layer ?? 'all';
  if (opts.mound !== false && layer !== 'front') {
    groundShadow(ctx, x, y + 16, 29, 9);
    ell(ctx, x, y + 13, 28, 9);
    fillInk(ctx, opts.dark ? PAL.greenDark : '#7E8F45', 2.2);
  }
  const broken = Math.floor((1 - hpRatio) * 6);
  stalks.forEach((s, k) => {
    if (layer !== 'all' && (k % 2 === 1) !== (layer === 'front')) return;
    const isBroken = k % 2 === 0 && k / 2 < broken;
    const bx = x + s.ox + shake;
    const by = y + s.oy;
    const h = isBroken ? s.h * 0.4 : s.h;
    const sway = Math.sin(t * 1.3 + s.ox * 0.2) * 2;
    const tx2 = bx + Math.sin(s.lean) * h + sway;
    const ty2 = by - h;
    const col = opts.dark || s.dark ? PAL.bambooDark : PAL.bamboo;
    bambooPole(ctx, bx, by, tx2, ty2, 4.5, col);
    if (!isBroken) {
      for (const [la, ll] of [[-0.9, 13], [0.6, 12], [-0.2, 11]] as [number, number][]) {
        const a = -Math.PI / 2 + s.lean + la + sway * 0.03;
        const lx = tx2 + Math.cos(a) * ll * 0.5;
        const ly = ty2 + 3 + Math.sin(a) * ll * 0.5;
        ell(ctx, lx, ly, ll * 0.55, 2.6, a);
        fillInk(ctx, opts.dark ? PAL.green : PAL.bambooLight, 1.3);
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(tx2 - 3, ty2 + 2);
      ctx.lineTo(tx2 - 1, ty2 - 3);
      ctx.lineTo(tx2 + 1, ty2 + 1);
      ctx.lineTo(tx2 + 3, ty2 - 2);
      ink(ctx, 1.5);
    }
  });
}

// ───────────────────────── Quái ─────────────────────────

export function drawRat(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 5, 14, 6);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 2);
  // đuôi
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.quadraticCurveTo(-22, sw * 7, -31, -sw * 4);
  ink(ctx, 4.5);
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.quadraticCurveTo(-22, sw * 7, -31, -sw * 4);
  ink(ctx, 2.2, C('#D9938A'));
  // chân
  for (const [lx, ly, ph] of [[7, -8, 0], [7, 8, Math.PI], [-6, -8, Math.PI], [-6, 8, 0]] as [number, number, number][]) {
    ell(ctx, lx + Math.sin(walk * 2 + ph) * 3, ly, 3.2, 2.2);
    fillInk(ctx, C('#D9938A'), 1.5);
  }
  // thân
  ell(ctx, -1, 0, 13.5, 9.5);
  fillInk(ctx, C('#8A7560'), 2.5);
  ell(ctx, -3, 0, 8, 4);
  ctx.fillStyle = C('#6E5B48');
  ctx.fill();
  // đầu
  ctx.beginPath();
  ctx.moveTo(6, -7);
  ctx.quadraticCurveTo(16, -5, 22, 0);
  ctx.quadraticCurveTo(16, 5, 6, 7);
  ctx.closePath();
  fillInk(ctx, C('#9A8670'), 2.2);
  // tai
  for (const s of [-1, 1]) {
    ell(ctx, 8, s * 7.5, 4.6, 4);
    fillInk(ctx, C('#D9938A'), 1.8);
  }
  ell(ctx, 22, 0, 2, 2);
  ctx.fillStyle = C('#C0605A');
  ctx.fill();
  for (const s of [-1, 1]) {
    ell(ctx, 15, s * 3, 1.6, 1.6);
    ctx.fillStyle = INK;
    ctx.fill();
    line(ctx, 19, s * 1.5, 25, s * 6, 0.8, INK);
  }
  ctx.restore();
}

export function drawTiger(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 6, 24, 9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.6);
  // đuôi
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-28, sw * 8, -34, -sw * 6, -42, sw * 4);
  ink(ctx, 7);
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.bezierCurveTo(-28, sw * 8, -34, -sw * 6, -42, sw * 4);
  ink(ctx, 4, C('#E08A2E'));
  // chân
  for (const [lx, ly, ph] of [[12, -12, 0], [12, 12, Math.PI], [-12, -12, Math.PI], [-12, 12, 0]] as [number, number, number][]) {
    ell(ctx, lx + Math.sin(walk * 1.6 + ph) * 5, ly, 5.5, 4);
    fillInk(ctx, C('#E9A14D'), 2);
  }
  // thân
  ell(ctx, 0, 0, 22, 13.5);
  fillInk(ctx, C('#E08A2E'), 2.8);
  // vằn
  ctx.save();
  ell(ctx, 0, 0, 22, 13.5);
  ctx.clip();
  for (let k = -3; k <= 2; k++) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(k * 6.5 - 2, s * 14);
      ctx.quadraticCurveTo(k * 6.5 + 2, s * 7, k * 6.5 + 1, s * 3);
      ink(ctx, 2.6);
    }
  }
  ctx.restore();
  line(ctx, -16, 0, 12, 0, 2, 'rgba(42,31,23,0.5)');
  // đầu
  ell(ctx, 23, 0, 11.5, 11);
  fillInk(ctx, C('#E9962F'), 2.5);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(17, s * 8);
    ctx.lineTo(16, s * 15);
    ctx.lineTo(23, s * 10);
    ctx.closePath();
    fillInk(ctx, C('#E08A2E'), 2);
  }
  ell(ctx, 29, 0, 6, 7);
  fillInk(ctx, C('#FFF3DC'), 1.8);
  ctx.beginPath();
  ctx.moveTo(33, -2.5);
  ctx.lineTo(36, 0);
  ctx.lineTo(33, 2.5);
  ctx.closePath();
  ctx.fillStyle = INK;
  ctx.fill();
  for (const s of [-1, 1]) {
    ell(ctx, 24, s * 5, 2.4, 2);
    ctx.fillStyle = C('#F3D34A');
    ctx.fill();
    ell(ctx, 24.6, s * 5, 1, 1);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  for (const k of [-3, 0, 3]) line(ctx, 15, k, 19, k * 1.4, 1.8, INK);
  ctx.restore();
}

export function drawLizard(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 5, 22, 8);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.8);
  // đuôi
  ctx.beginPath();
  ctx.moveTo(-12, -5);
  ctx.quadraticCurveTo(-26, sw * 5, -38, sw * 9);
  ctx.quadraticCurveTo(-26, sw * 5 + 2, -12, 5);
  ctx.closePath();
  fillInk(ctx, C('#7E8A6A'), 2.2);
  // chân
  const legs: [number, number, number][] = [[9, -1, 0], [9, 1, Math.PI], [-9, -1, Math.PI], [-9, 1, 0]];
  for (const [lx, s, ph] of legs) {
    const k = Math.sin(walk * 1.8 + ph) * 4;
    ctx.beginPath();
    ctx.moveTo(lx, s * 6);
    ctx.lineTo(lx + 4 + k, s * 14);
    ctx.lineTo(lx + 8 + k, s * 16);
    ink(ctx, 6);
    ctx.beginPath();
    ctx.moveTo(lx, s * 6);
    ctx.lineTo(lx + 4 + k, s * 14);
    ctx.lineTo(lx + 8 + k, s * 16);
    ink(ctx, 3, C('#8F9A78'));
  }
  // thân
  ell(ctx, 0, 0, 17, 11);
  fillInk(ctx, C('#7E8A6A'), 2.6);
  // giáp đá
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
        const xx = cx + Math.cos(a) * 3.6;
        const yy = cy + Math.sin(a) * 3.2;
        if (k === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.closePath();
      ctx.fillStyle = C(r === 0 ? '#A4A08E' : '#939987');
      ctx.fill();
      ink(ctx, 1.2);
    }
  }
  ctx.restore();
  // đầu
  ctx.beginPath();
  ctx.moveTo(12, -7);
  ctx.quadraticCurveTo(24, -6, 29, 0);
  ctx.quadraticCurveTo(24, 6, 12, 7);
  ctx.closePath();
  fillInk(ctx, C('#8F9A78'), 2.3);
  for (const s of [-1, 1]) {
    ell(ctx, 20, s * 4, 2.2, 1.8);
    ctx.fillStyle = C('#E3C24A');
    ctx.fill();
    ink(ctx, 1);
  }
  ctx.restore();
}

/** Ma trơi: đốm lửa xanh lơ lửng. Ánh sáng (glow) vẽ riêng ở lớp chiếu sáng. */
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
  const fl = Math.sin(t * 13) * 2;
  ctx.beginPath();
  ctx.moveTo(x, cy - 20 - fl);
  ctx.bezierCurveTo(x + 4, cy - 12, x + 12, cy - 6, x + 11, cy + 2);
  ctx.arc(x, cy + 2, 11, 0, Math.PI);
  ctx.bezierCurveTo(x - 12, cy - 6, x - 5, cy - 9, x - 3, cy - 15);
  ctx.quadraticCurveTo(x - 1, cy - 12, x, cy - 20 - fl);
  ctx.closePath();
  const g = ctx.createRadialGradient(x, cy + 2, 1, x, cy, 18);
  g.addColorStop(0, flash > 0 ? '#FFFFFF' : '#F2FFFC');
  g.addColorStop(0.45, flash > 0 ? '#E0FFFA' : '#8FF2E4');
  g.addColorStop(1, '#3FB7B0');
  ctx.fillStyle = g;
  ctx.fill();
  ink(ctx, 2.2, '#1D4E5A');
  for (const s of [-1, 1]) {
    ell(ctx, x + s * 4, cy + 2, 1.8, 2.8);
    ctx.fillStyle = '#1D4E5A';
    ctx.fill();
  }
}

/** Rắn con: thân bám theo vệt đường đã đi. */
export function drawSnake(ctx: Ctx, trail: number[], T: number, t: number, flash: number, ox: number, oy: number): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, 12);
  if (n < 2) return;
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const wob = Math.sin(t * 9 - k * 0.9) * 2.2 * (k / n);
    pts.push([(trail[k * 2] + ox) * T + wob, (trail[k * 2 + 1] + oy) * T + wob]);
  }
  const stroke = (w: number, color: string): void => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };
  groundShadow(ctx, pts[0][0], pts[0][1] + 4, 8, 4, 0.18);
  stroke(10, INK);
  stroke(6, C('#5E8A3A'));
  ctx.setLineDash([3, 5]);
  stroke(2.5, C('#E3C24A'));
  ctx.setLineDash([]);
  const [hx, hy] = pts[0];
  const a = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]);
  ell(ctx, hx, hy, 6.5, 5, a);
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

/** Boss Thuồng luồng con: rắn-rồng nước to, thân khúc, sừng vàng, râu đỏ. */
export function drawBoss(ctx: Ctx, trail: number[], T: number, t: number, flash: number): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, 26);
  if (n < 2) return;
  const pts: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const wob = Math.sin(t * 4 - k * 0.6) * 3 * Math.min(1, k / 4);
    const r = 19 * (1 - (k / n) * 0.72);
    pts.push([trail[k * 2] * T + wob, trail[k * 2 + 1] * T - wob * 0.5, r]);
  }
  groundShadow(ctx, pts[0][0], pts[0][1] + 12, 30, 10, 0.2);
  for (let k = n - 1; k >= 0; k--) {
    const [px, py, r] = pts[k];
    ell(ctx, px, py, r + 2.6, r + 2.6);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  for (let k = n - 1; k >= 0; k--) {
    const [px, py, r] = pts[k];
    ell(ctx, px, py, r, r);
    ctx.fillStyle = C(k % 2 ? '#2F5E6E' : '#356A7A');
    ctx.fill();
    if (k % 3 === 0 && k > 0) {
      // vây lưng đỏ
      ctx.beginPath();
      ctx.moveTo(px - r * 0.4, py - r * 0.2);
      ctx.lineTo(px, py - r * 0.95);
      ctx.lineTo(px + r * 0.4, py - r * 0.2);
      ctx.closePath();
      fillInk(ctx, C(PAL.red), 1.5);
    }
    ell(ctx, px, py + r * 0.25, r * 0.35, r * 0.25);
    ctx.fillStyle = C('#D9B55A');
    ctx.fill();
  }
  // đầu
  const [hx, hy] = pts[0];
  const a = Math.atan2(pts[0][1] - pts[2][1], pts[0][0] - pts[2][0]);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(a);
  // râu
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(18, s * 6);
    ctx.bezierCurveTo(28, s * 14, 22, s * 24 + Math.sin(t * 5) * 4, 34, s * 28);
    ink(ctx, 4.5);
    ctx.beginPath();
    ctx.moveTo(18, s * 6);
    ctx.bezierCurveTo(28, s * 14, 22, s * 24 + Math.sin(t * 5) * 4, 34, s * 28);
    ink(ctx, 2.2, PAL.red);
  }
  // sừng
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
  fillInk(ctx, C('#3F7A8A'), 2.8);
  ctx.beginPath();
  ctx.moveTo(24, -5);
  ctx.quadraticCurveTo(31, 0, 24, 5);
  ink(ctx, 2);
  for (const s of [-1, 1]) {
    ell(ctx, 10, s * 8, 4, 3.4);
    fillInk(ctx, '#FF5A3C', 1.6);
    ell(ctx, 11, s * 8, 1.3, 2.2);
    ctx.fillStyle = INK;
    ctx.fill();
  }
  ell(ctx, -2, 0, 5, 3);
  ctx.fillStyle = C('#D9B55A');
  ctx.fill();
  ctx.restore();
}

// ───────────────────────── Đình & cửa rừng ─────────────────────────

export function shrineRoofPath(ctx: Ctx, cx: number, y0: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - 36, y0 + 26);
  ctx.lineTo(cx + 36, y0 + 26);
  ctx.quadraticCurveTo(cx + 48, y0 + 48, cx + 60, y0 + 62);
  ctx.quadraticCurveTo(cx + 69, y0 + 64, cx + 72, y0 + 48);
  ctx.quadraticCurveTo(cx + 70, y0 + 66, cx + 52, y0 + 74);
  ctx.lineTo(cx - 52, y0 + 74);
  ctx.quadraticCurveTo(cx - 70, y0 + 66, cx - 72, y0 + 48);
  ctx.quadraticCurveTo(cx - 69, y0 + 64, cx - 60, y0 + 62);
  ctx.quadraticCurveTo(cx - 48, y0 + 48, cx - 36, y0 + 26);
  ctx.closePath();
}

/** Đình làng (2×2 ô). (x0,y0) = góc trên trái theo pixel. */
export function drawShrine(ctx: Ctx, x0: number, y0: number, t: number, hitT: number): void {
  const hit = hitT < 0.45 ? 1 - hitT / 0.45 : 0;
  const shake = hit > 0 ? Math.sin(t * 70) * 3 * hit : 0;
  const cx = x0 + 64 + shake;
  groundShadow(ctx, cx, y0 + 116, 66, 13, 0.25);
  // nền đá bậc
  ctx.beginPath();
  ctx.moveTo(x0 + 8 + shake, y0 + 92);
  ctx.lineTo(x0 + 120 + shake, y0 + 92);
  ctx.lineTo(x0 + 126 + shake, y0 + 104);
  ctx.lineTo(x0 + 2 + shake, y0 + 104);
  ctx.closePath();
  fillInk(ctx, PAL.stoneLight, 2.5);
  ctx.beginPath();
  ctx.rect(x0 + 2 + shake, y0 + 104, 124, 10);
  fillInk(ctx, PAL.stone, 2.5);
  // bậc thềm giữa
  ctx.beginPath();
  ctx.rect(cx - 14, y0 + 104, 28, 12);
  fillInk(ctx, PAL.stoneLight, 2);
  line(ctx, cx - 14, y0 + 110, cx + 14, y0 + 110, 1.2, INK);
  // tường gỗ, cửa bức bàn
  ctx.beginPath();
  ctx.rect(cx - 50, y0 + 70, 100, 23);
  fillInk(ctx, PAL.wood, 2.2);
  for (let k = -3; k <= 3; k++) {
    if (k === 0) continue;
    ctx.beginPath();
    ctx.rect(cx + k * 13 - 5, y0 + 74, 10, 16);
    ink(ctx, 1.2, PAL.woodDark);
    line(ctx, cx + k * 13 - 5, y0 + 82, cx + k * 13 + 5, y0 + 82, 1, PAL.woodDark);
  }
  ctx.beginPath();
  ctx.rect(cx - 8, y0 + 73, 16, 20);
  fillInk(ctx, '#3A2516', 1.8);
  // cột đỏ
  for (const k of [-46, -18, 18, 46]) {
    ctx.beginPath();
    ctx.rect(cx + k - 3.5, y0 + 66, 7, 27);
    fillInk(ctx, PAL.red, 2);
    ctx.beginPath();
    ctx.rect(cx + k - 5, y0 + 90, 10, 4);
    fillInk(ctx, PAL.stoneLight, 1.5);
  }
  // mái
  shrineRoofPath(ctx, cx, y0);
  ctx.fillStyle = '#5B4136';
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let r = 0; r < 6; r++) {
    const yy = y0 + 32 + r * 8;
    for (let k = -9; k <= 9; k++) {
      ctx.beginPath();
      ctx.arc(cx + k * 8 + (r % 2) * 4, yy, 4.2, 0, Math.PI);
      ink(ctx, 1, '#3E2A22');
    }
  }
  ctx.fillStyle = PAL.woodLight;
  ctx.fillRect(cx - 80, y0 + 69, 160, 5);
  ctx.restore();
  shrineRoofPath(ctx, cx, y0);
  ink(ctx, 3);
  // bờ nóc
  ctx.beginPath();
  ctx.rect(cx - 40, y0 + 19, 80, 8);
  fillInk(ctx, PAL.stoneLight, 2.2);
  // con kìm hai đầu nóc
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 40, y0 + 27);
    ctx.quadraticCurveTo(cx + s * 50, y0 + 22, cx + s * 47, y0 + 12);
    ctx.quadraticCurveTo(cx + s * 43, y0 + 8, cx + s * 41, y0 + 14);
    ink(ctx, 5.5);
    ctx.beginPath();
    ctx.moveTo(cx + s * 40, y0 + 27);
    ctx.quadraticCurveTo(cx + s * 50, y0 + 22, cx + s * 47, y0 + 12);
    ctx.quadraticCurveTo(cx + s * 43, y0 + 8, cx + s * 41, y0 + 14);
    ink(ctx, 2.6, PAL.stoneLight);
    // rồng cuộn hướng về giữa
    ctx.beginPath();
    ctx.moveTo(cx + s * 30, y0 + 19);
    ctx.bezierCurveTo(cx + s * 26, y0 + 8, cx + s * 18, y0 + 16, cx + s * 14, y0 + 10);
    ink(ctx, 5);
    ctx.beginPath();
    ctx.moveTo(cx + s * 30, y0 + 19);
    ctx.bezierCurveTo(cx + s * 26, y0 + 8, cx + s * 18, y0 + 16, cx + s * 14, y0 + 10);
    ink(ctx, 2.5, PAL.green);
  }
  // mặt trăng giữa nóc
  ell(ctx, cx, y0 + 10, 7, 7);
  fillInk(ctx, PAL.gold, 2);
  ell(ctx, cx, y0 + 10, 3.2, 3.2);
  ctx.fillStyle = PAL.red;
  ctx.fill();
  // bức hoành
  ctx.beginPath();
  ctx.rect(cx - 14, y0 + 44, 28, 11);
  fillInk(ctx, PAL.red, 2);
  ctx.beginPath();
  ctx.rect(cx - 11, y0 + 46.5, 22, 6);
  ink(ctx, 1, PAL.gold);
  // đèn lồng
  lantern(ctx, cx - 36, y0 + 80, 1);
  lantern(ctx, cx + 36, y0 + 80, 1);
  if (hit > 0) {
    ctx.globalAlpha = 0.45 * hit;
    ctx.fillStyle = '#FF2A10';
    shrineRoofPath(ctx, cx, y0);
    ctx.fill();
    ctx.fillRect(cx - 50, y0 + 70, 100, 23);
    ctx.globalAlpha = 1;
  }
}

/** Cửa rừng: bụi cây tối um, có miệng hang lá và đôi mắt rình. */
export function drawGate(ctx: Ctx, x: number, y: number, dirX: number, dirY: number, t: number, night: number): void {
  const blobs: [number, number, number][] = [[-20, -18, 17], [18, -20, 16], [-24, 14, 15], [22, 16, 16], [0, -28, 14], [0, 26, 13]];
  for (const [bx, by, r] of blobs) {
    ell(ctx, x + bx, y + by, r + 1, r);
    fillInk(ctx, '#3E5A2B', 2.5);
    ell(ctx, x + bx - r * 0.3, y + by - r * 0.3, r * 0.45, r * 0.35);
    ctx.fillStyle = '#4F6E34';
    ctx.fill();
  }
  const mx = x - dirX * 6;
  const my = y - dirY * 6;
  ell(ctx, mx, my, 19, 17);
  fillInk(ctx, '#1C2614', 2.5);
  ell(ctx, mx + dirX * 4, my + dirY * 4, 13, 11);
  ctx.fillStyle = '#0F160A';
  ctx.fill();
  // cọc rào hai bên
  for (const s of [-1, 1]) {
    const px = x + dirY * s * 24 + dirX * 14;
    const py = y + dirX * s * 22 + dirY * 14 + 8;
    bambooPole(ctx, px, py, px, py - 22, 3.5, PAL.bambooDark);
  }
  // mắt rình (đêm)
  const blink = Math.sin(t * 0.9 + x) > 0.96 ? 0.15 : 1;
  const a = Math.max(0.25, night);
  for (const [ex, ey] of [[-5, -3], [6, 2]] as [number, number][]) {
    for (const s of [-1, 1]) {
      ell(ctx, mx + ex + s * 3, my + ey, 1.8, 1.8 * blink);
      ctx.fillStyle = `rgba(255,214,90,${a})`;
      ctx.fill();
    }
  }
}

function easeOut(k: number): number {
  return 1 - (1 - k) * (1 - k);
}

// ───────────────────────── Sprite ánh sáng ─────────────────────────

export function makeGlow(color: string, size = 128): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, color);
  gr.addColorStop(0.35, color.replace(/[\d.]+\)$/, '0.45)'));
  gr.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  return c;
}
