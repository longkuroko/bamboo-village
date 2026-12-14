/**
 * Hình vẽ quái, boss, bẫy & biểu tượng Vùng 3 — Sông nước (Canvas 2D, phong cách tranh Đông Hồ):
 *  - Tôm binh (`drawShrimp`): vỏ tôm gạch son - xanh ngọc từng đốt, râu dài, tay cầm giáo sậy
 *  - Boss Cá Trê Tinh (`drawBossCatfish`): trê cổ thụ đầu bẹt bóng bùn, 4 râu dài uốn sóng, đuôi quẫy (Pha 2 ánh đỏ bùn sục sôi)
 *  - Lưới đánh cá (`drawNetTrap`): lưới gai đan mắt cáo trải trên đường kèm phao đỏ son & chì viền
 *  - Vết bùn lấp tháp (`drawMudDisabledBadge`), mưa rào (`drawRainOverlay`), biểu tượng Hương khói & Mưa rào
 * Chỉ vẽ — không đọc/ghi trạng thái trận, 0 DOM.
 */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, ink, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

// ───────────────────────── Tôm binh ─────────────────────────

const SHRIMP_SHELL = '#C85A38';
const SHRIMP_LIGHT = '#E68A5C';
const SHRIMP_DARK = '#8F3922';

export function drawShrimp(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 6, 17, 7);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const sw = Math.sin(walk * 1.8);

  // chân bơi hai bên
  for (let k = -1; k <= 1; k++) {
    const lx = k * 5;
    const kick = Math.sin(walk * 2 + k * 1.3) * 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, -7);
    ctx.lineTo(lx + kick, -13);
    ctx.moveTo(lx, 7);
    ctx.lineTo(lx - kick, 13);
    ink(ctx, 1.8);
  }

  // quạt đuôi xoè 3 lá
  for (const a of [-0.42, 0, 0.42]) {
    ctx.save();
    ctx.translate(-16, sw * 1.2);
    ctx.rotate(a);
    ell(ctx, -4, 0, 5.5, 2.6);
    fillInk(ctx, C(SHRIMP_DARK), 1.6);
    ctx.restore();
  }

  // thân tôm gồm 3 đốt vỏ xếp chồng từ đuôi lên ngực
  for (const [bx, rx, ry, col] of [
    [-11, 6.5, 6.2, SHRIMP_DARK],
    [-5, 7.5, 7.6, SHRIMP_SHELL],
    [2, 9.2, 8.6, SHRIMP_LIGHT],
  ] as [number, number, number, string][]) {
    ell(ctx, bx, sw * 0.4, rx, ry);
    fillInk(ctx, C(col), 2.1);
  }

  // đầu tôm + mũi kiếm nhọn phía trước
  ctx.beginPath();
  ctx.moveTo(6, -6.5);
  ctx.quadraticCurveTo(15, -4, 19, 0);
  ctx.quadraticCurveTo(15, 4, 6, 6.5);
  ctx.closePath();
  fillInk(ctx, C(SHRIMP_SHELL), 2.2);

  // hai mắt đen nhô ra hai bên
  for (const sy of [-5.2, 5.2]) {
    ctx.beginPath();
    ctx.arc(11, sy, 2.3, 0, TAU);
    fillInk(ctx, C('#1F1916'), 1.4);
    ctx.beginPath();
    ctx.arc(11.6, sy - 0.5, 0.8, 0, TAU);
    ctx.fillStyle = PAL.white;
    ctx.fill();
  }

  // cặp râu tôm dài uốn cong ra sau
  for (const sy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(15, sy * 2.5);
    ctx.bezierCurveTo(21, sy * 9, 8, sy * 17, -6, sy * (14 + sw * 1.5));
    ink(ctx, 1.5, C('#7A2C1A'));
  }

  // cây giáo sậy cầm bên sườn (đúng hình tượng "Tôm binh cầm giáo sậy")
  const thrust = Math.sin(walk * 1.8) * 1.8;
  ctx.beginPath();
  ctx.moveTo(-12 + thrust, 9.5);
  ctx.lineTo(18 + thrust, 9.5);
  ink(ctx, 3.2);
  ink(ctx, 1.6, C('#C8A96A'));
  ctx.beginPath();
  ctx.moveTo(22 + thrust, 9.5);
  ctx.lineTo(16 + thrust, 6.8);
  ctx.lineTo(16 + thrust, 12.2);
  ctx.closePath();
  fillInk(ctx, C('#DCE6EA'), 1.5);

  ctx.restore();
}

// ───────────────────────── Boss Cá Trê Tinh ─────────────────────────

const CATFISH_BODY = '#2F4652';
const CATFISH_BELLY = '#B9AD8E';
const CATFISH_FIN = '#4C6874';
const CATFISH_P2 = '#6B2F28';

export function drawBossCatfish(
  ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number, phase2 = false,
): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 9, 30, 12);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const wag = Math.sin(walk * 1.9);
  const bodyCol = phase2 ? CATFISH_P2 : CATFISH_BODY;
  const finCol = phase2 ? '#9E3A2B' : CATFISH_FIN;

  // hào quang bùn sục sôi ở Pha 2
  if (phase2) {
    ctx.beginPath();
    ctx.ellipse(-2, 0, 31, 20, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(179,58,43,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // đuôi cá trê bản dẹt uốn sóng mạnh
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-24, -10 + wag * 4, -33, -5 + wag * 7);
  ctx.quadraticCurveTo(-36, wag * 8, -33, 5 + wag * 7);
  ctx.quadraticCurveTo(-24, 10 + wag * 4, -14, 6);
  ctx.closePath();
  fillInk(ctx, C(finCol), 2.4);

  // hai vây ngực xoè ngang như gai ngạnh cá trê
  for (const sy of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(4, sy * 12);
    ctx.quadraticCurveTo(-2, sy * 22, -10, sy * 19);
    ctx.quadraticCurveTo(-6, sy * 13, -3, sy * 11);
    ctx.closePath();
    fillInk(ctx, C(finCol), 2.2);
  }

  // thân cá trê thuôn chắc, trơn bóng bùn sông
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.bezierCurveTo(22, -15, -6, -16, -18, -6 + wag * 2);
  ctx.lineTo(-18, 6 + wag * 2);
  ctx.bezierCurveTo(-6, 16, 22, 15, 22, 0);
  ctx.closePath();
  fillInk(ctx, C(bodyCol), 3);

  // mảng lưng/bụng hoa văn Đông Hồ + vệt bóng nước da trơn
  ell(ctx, 2, 0, 14, 7.5);
  ctx.fillStyle = C(CATFISH_BELLY);
  ctx.globalAlpha = 0.28;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(-8, -5);
  ctx.quadraticCurveTo(3, -8, 12, -4);
  ink(ctx, 2, C('#D9E8EE'));

  // vây lưng gợn sóng
  ctx.beginPath();
  ctx.moveTo(2, -2);
  ctx.quadraticCurveTo(-6, -5, -14, -1 + wag * 1.5);
  ink(ctx, 3, C(PAL.gold));

  // đầu cá trê bẹt rộng + miệng rộng dữ tợn
  ell(ctx, 14, 0, 11, 13.5);
  fillInk(ctx, C(bodyCol), 2.8);
  ctx.beginPath();
  ctx.arc(20, 0, 7.5, -0.85, 0.85);
  ink(ctx, 2.4);

  // ấn trán cổ ngư màu vàng đồng / đỏ son
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(18, 0);
  ctx.lineTo(14, 4);
  ctx.lineTo(10, 0);
  ctx.closePath();
  fillInk(ctx, C(phase2 ? PAL.red : PAL.gold), 1.6);

  // hai mắt sáng vàng (Pha 2 rực đỏ)
  for (const sy of [-8, 8]) {
    ell(ctx, 16, sy, 3.2, 2.5);
    fillInk(ctx, C(phase2 ? '#FF6B55' : PAL.goldLight), 1.6);
    ctx.beginPath();
    ctx.arc(16.6, sy, 1.2, 0, TAU);
    ctx.fillStyle = PAL.ink;
    ctx.fill();
  }

  // 4 sợi râu cá trê dài uốn lượn đặc trưng
  for (const [sy, len, spread] of [
    [-1, 18, 22],
    [1, 18, 22],
    [-1, 11, 15],
    [1, 11, 15],
  ] as [number, number, number][]) {
    ctx.beginPath();
    ctx.moveTo(21, sy * (len > 14 ? 7 : 4));
    ctx.bezierCurveTo(
      27, sy * (spread * 0.7),
      15, sy * (spread + wag * 2.5),
      4, sy * (len + wag * 3),
    );
    ink(ctx, 2.2, C(PAL.goldLight));
  }

  ctx.restore();
}

// ───────────────────────── Bẫy Lưới đánh cá ─────────────────────────

export function drawNetTrap(
  ctx: Ctx, cx: number, cy: number, durability: number, maxDurability: number, hitT: number,
): void {
  ctx.save();
  const shake = hitT < 0.25 ? Math.sin(hitT * 50) * 2 : 0;
  ctx.translate(cx + shake, cy);

  // nền vòng dây thừng viền lưới
  ctx.beginPath();
  ctx.ellipse(0, 2, 23, 17, 0, 0, TAU);
  ctx.fillStyle = 'rgba(218, 200, 160, 0.28)';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#6E5338';
  ctx.stroke();

  // các sợi đan mắt cáo (thưa dần khi giảm độ bền)
  const step = durability >= maxDurability ? 7 : durability === 2 ? 9 : 11;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 2, 21.5, 15.5, 0, 0, TAU);
  ctx.clip();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#4A3A2C';
  for (let d = -36; d <= 36; d += step) {
    ctx.beginPath();
    ctx.moveTo(d - 16, -18);
    ctx.lineTo(d + 16, 22);
    ctx.moveTo(d + 16, -18);
    ctx.lineTo(d - 16, 22);
    ctx.stroke();
  }
  ctx.restore();

  // phao lưới màu đỏ son & chì kẹp xen kẽ quanh vành (hiển thị trực quan số lượt bền còn lại)
  const floats = 6;
  for (let i = 0; i < floats; i++) {
    const a = (i / floats) * TAU + 0.3;
    const fx = Math.cos(a) * 22;
    const fy = 2 + Math.sin(a) * 16;
    const activeRed = i < durability * 2;
    ctx.beginPath();
    ctx.arc(fx, fy, activeRed ? 3.4 : 2.5, 0, TAU);
    fillInk(ctx, activeRed ? PAL.red : '#7A766E', 1.5);
  }
  ctx.restore();
}

/** Vết bùn phủ lên tháp khi bị Cá Trê Tinh quẫy bùn tạm tắt (Pha 2). */
export function drawMudDisabledBadge(ctx: Ctx, cx: number, cy: number, t: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = 0.88 + 0.12 * Math.sin(t * 7);
  ctx.scale(pulse, pulse);
  for (const [dx, dy, rx, ry] of [
    [-8, 6, 10, 6.5],
    [7, 4, 9, 6],
    [0, -4, 11, 7],
  ] as [number, number, number, number][]) {
    ell(ctx, dx, dy, rx, ry);
    fillInk(ctx, '#6B4F35', 1.8);
  }
  // dấu X đỏ báo tháp đang kẹt bùn
  ctx.beginPath();
  ctx.moveTo(-6, -18);
  ctx.lineTo(6, -6);
  ctx.moveTo(6, -18);
  ctx.lineTo(-6, -6);
  ink(ctx, 4.2, PAL.ink);
  ink(ctx, 2.2, '#FF7B5A');
  ctx.restore();
}

/** Lớp mưa rào chéo kiểu khắc gỗ Đông Hồ phủ toàn bản đồ khi kỹ năng Mưa rào đang hiệu lực. */
export function drawRainOverlay(
  ctx: Ctx, w: number, h: number, rt: number, remainSec: number, reduced: boolean,
): void {
  const fade = Math.min(1, remainSec / 0.5);
  ctx.save();
  ctx.fillStyle = `rgba(54, 98, 132, ${0.12 * fade})`;
  ctx.fillRect(0, 0, w, h);

  const count = reduced ? 32 : 85;
  ctx.strokeStyle = `rgba(208, 236, 250, ${0.62 * fade})`;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const seedX = (i * 173.3) % w;
    const speed = 640 + (i % 5) * 75;
    const y = ((rt * speed + i * 97) % (h + 60)) - 30;
    const x = (seedX - ((rt * speed * 0.24 + i * 31) % w) + w) % w;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 26);
  }
  ctx.stroke();

  // vòng gợn nước mưa lăn tăn trên mặt đất
  const ripples = reduced ? 6 : 16;
  ctx.strokeStyle = `rgba(200, 232, 248, ${0.42 * fade})`;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < ripples; i++) {
    const ph = (rt * 1.9 + i * 0.37) % 1;
    const rx = ((i * 251 + Math.floor(rt * 1.9 + i * 0.37) * 89) % (w - 80)) + 40;
    const ry = ((i * 149 + Math.floor(rt * 1.9 + i * 0.37) * 53) % (h - 80)) + 40;
    ctx.globalAlpha = (1 - ph) * fade;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 4 + ph * 14, 2 + ph * 6, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** Biểu tượng 64×64 cho kỹ năng Mưa rào (mây cuộn Đông Hồ màu chàm + giọt mưa bạc). */
export function drawRainIcon(ctx: Ctx): void {
  // giọt mưa chéo phía dưới
  for (const [x, y] of [[18, 42], [29, 45], [40, 42], [24, 53], [36, 53]] as [number, number][]) {
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 6);
    ctx.lineTo(x - 2, y + 5);
    ink(ctx, 4.4, PAL.ink);
    ink(ctx, 2.4, '#8FD4F4');
  }
  // đám mây cuộn Đông Hồ
  ctx.beginPath();
  ctx.moveTo(14, 34);
  ctx.bezierCurveTo(8, 34, 7, 23, 15, 21);
  ctx.bezierCurveTo(16, 12, 28, 9, 34, 16);
  ctx.bezierCurveTo(40, 11, 51, 14, 51, 23);
  ctx.bezierCurveTo(58, 24, 57, 34, 49, 34);
  ctx.closePath();
  fillInk(ctx, '#3A6B8C', 2.8);
  // nét xoắn ốc trong lòng mây
  ctx.beginPath();
  ctx.arc(26, 25, 4.5, Math.PI * 0.2, Math.PI * 1.8);
  ink(ctx, 1.8, '#CBE8F8');
}

/** Biểu tượng 64×64 cho Hương khói / Cây Phúc Làng (lư hương đồng + 3 nén hương đỏ toả khói vàng). */
export function drawIncenseIcon(ctx: Ctx): void {
  // làn khói hương uốn chữ S phía trên
  ctx.beginPath();
  ctx.moveTo(32, 20);
  ctx.bezierCurveTo(25, 14, 39, 10, 31, 4);
  ink(ctx, 2.2, PAL.goldLight);

  // 3 chân hương đỏ son
  for (const [bx, tx0] of [[26, 23], [32, 32], [38, 41]] as [number, number][]) {
    ctx.beginPath();
    ctx.moveTo(bx, 34);
    ctx.lineTo(tx0, 17);
    ink(ctx, 3.2, PAL.ink);
    ink(ctx, 1.8, PAL.red);
    ctx.beginPath();
    ctx.arc(tx0, 16, 2.1, 0, TAU);
    fillInk(ctx, PAL.goldLight, 1.2);
  }

  // bầu lư hương đồng cổ
  ctx.beginPath();
  ctx.moveTo(16, 34);
  ctx.lineTo(48, 34);
  ctx.bezierCurveTo(51, 46, 44, 53, 32, 53);
  ctx.bezierCurveTo(20, 53, 13, 46, 16, 34);
  ctx.closePath();
  fillInk(ctx, PAL.gold, 2.8);

  // miệng lư + hai chân lư
  ell(ctx, 32, 34, 16, 4);
  fillInk(ctx, '#8C5B28', 2.2);
  for (const lx of [23, 41]) {
    ctx.beginPath();
    ctx.moveTo(lx, 51);
    ctx.lineTo(lx + (lx < 32 ? -2 : 2), 58);
    ink(ctx, 3.6, PAL.ink);
    ink(ctx, 2, PAL.gold);
  }
}
