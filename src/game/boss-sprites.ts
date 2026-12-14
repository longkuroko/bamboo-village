/**
 * Hình vẽ Canvas 2D cho bể Boss 3 bậc mới (Yếu / Vừa / Mạnh) theo phong cách tranh khắc gỗ Đông Hồ:
 * sử dụng chuẩn màu PAL và viền mực đen than. Chỉ vẽ — không đọc/ghi trạng thái trận.
 */
import { PAL } from '../data/palette';
import { drawBoar, drawLizard, drawRat, drawTiger, drawWisp } from './enemy-sprites';
import { drawBear, drawWasp } from './mountain-sprites';
import { ell, fillInk, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
const INK = PAL.ink;

/** Chuột Chúa Kho Thóc (Tiểu trùm): chuột to khoác khăn đỏ son, ôm nhánh lúa vàng. */
export function drawBossRatKing(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.38, 1.38);
  drawRat(ctx, 0, 0, angle, walk, flash);
  ctx.rotate(angle);
  // Khăn đỏ son quanh cổ (điểm nhấn tranh Đám cưới chuột)
  ctx.beginPath();
  ctx.moveTo(4, -9);
  ctx.quadraticCurveTo(9, 0, 4, 9);
  ctx.lineTo(-2, 7);
  ctx.quadraticCurveTo(2, 0, -2, -7);
  ctx.closePath();
  fillInk(ctx, C(PAL.red), 1.8);
  // Nhánh lúa vàng bên hông
  line(ctx, 2, 7, 14, 12, 2.2, C(PAL.gold));
  ell(ctx, 14, 12, 3.2, 2);
  fillInk(ctx, C(PAL.goldLight), 1.2);
  ctx.restore();
}

/** Rắn Nước Khổng Lồ (Tiểu trùm): thân rắn nước dày xanh chàm uốn theo vệt đường. */
export function drawBossWaterSnake(
  ctx: Ctx,
  trail: number[],
  T: number,
  t: number,
  flash: number,
): void {
  drawLongSerpent(ctx, trail, T, t, flash, 16, 15, '#2F4B6E', '#5F86A6', PAL.goldLight, false);
}

/** Mãng Xà Rừng Sâu (Trùm mạnh): mãng xà cổ đại thân dày xanh rêu đậm + hoa văn vàng. */
export function drawBossPython(
  ctx: Ctx,
  trail: number[],
  T: number,
  t: number,
  flash: number,
  enraged: boolean,
): void {
  drawLongSerpent(ctx, trail, T, t, flash, 22, 19, '#3A5424', '#6E8B3D', enraged ? PAL.red : PAL.gold, enraged);
}

function drawLongSerpent(
  ctx: Ctx,
  trail: number[],
  T: number,
  t: number,
  flash: number,
  maxPoints: number,
  maxWidth: number,
  bodyColor: string,
  stripeColor: string,
  accentColor: string,
  enraged: boolean,
): void {
  const C = painter(flash);
  const n = Math.min(trail.length / 2, maxPoints);
  if (n < 2) return;
  const pts: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const wob = Math.sin(t * 7.5 - k * 0.65) * 2.8 * (k / n);
    pts.push([trail[k * 2] * T + wob, trail[k * 2 + 1] * T + wob]);
  }
  groundShadow(ctx, pts[0][0], pts[0][1] + 5, maxWidth * 0.9, maxWidth * 0.45, 0.22);
  // Viền mực ngoài
  for (let k = 1; k < n; k++) {
    const w = Math.max(3, (maxWidth + 5) * (1 - (k / n) * 0.72));
    line(ctx, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], w, INK);
  }
  // Thân chính
  for (let k = 1; k < n; k++) {
    const w = Math.max(2, maxWidth * (1 - (k / n) * 0.72));
    line(ctx, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], w, C(k % 2 ? bodyColor : stripeColor));
  }
  // Chấm hoa văn sống lưng
  for (let k = 2; k < n - 1; k += 2) {
    ell(ctx, pts[k][0], pts[k][1], Math.max(2, 3.6 * (1 - k / n)), Math.max(1.8, 2.8 * (1 - k / n)));
    ctx.fillStyle = C(accentColor);
    ctx.fill();
  }
  // Đầu rắn hướng theo đoạn đầu
  const [hx, hy] = pts[0];
  const ang = Math.atan2(hy - pts[1][1], hx - pts[1][0]);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  // Lưỡi đỏ chẻ
  const flick = Math.sin(t * 14) > 0.2 ? 9 : 5;
  line(ctx, 11, 0, 11 + flick, 0, 1.8, C(PAL.red));
  line(ctx, 11 + flick, 0, 15 + flick, -3, 1.4, C(PAL.red));
  line(ctx, 11 + flick, 0, 15 + flick, 3, 1.4, C(PAL.red));
  // Đầu rộng
  ctx.beginPath();
  ctx.moveTo(-6, -9);
  ctx.quadraticCurveTo(6, -10, 15, 0);
  ctx.quadraticCurveTo(6, 10, -6, 9);
  ctx.closePath();
  fillInk(ctx, C(bodyColor), 2.6);
  // Mào đỏ khi nổi giận hoặc mào vàng
  ell(ctx, -2, 0, 5, 4);
  fillInk(ctx, C(enraged ? PAL.red : accentColor), 1.6);
  for (const s of [-1, 1]) {
    ell(ctx, 6, s * 4.5, 2.4, 2);
    ctx.fillStyle = C(enraged ? PAL.red : PAL.goldLight);
    ctx.fill();
    ink(ctx, 1);
  }
  ctx.restore();
}

/** Thằn Lằn Đá Già (Tiểu trùm): lớn hơn, bọc mảng đá ong dày trên lưng. */
export function drawBossRockLizard(ctx: Ctx, x: number, y: number, angle: number, walk: number, flash: number): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.32, 1.32);
  drawLizard(ctx, 0, 0, angle, walk, flash);
  ctx.rotate(angle);
  for (const sx of [-9, 0, 8]) {
    ell(ctx, sx, 0, 4.8, 6.2);
    fillInk(ctx, C(PAL.stoneLight), 1.8);
  }
  ctx.restore();
}

/** Ong Thợ Chúa (Tiểu trùm bay): ong vò vẽ to có mào đỏ son nhỏ. */
export function drawBossWaspScout(ctx: Ctx, x: number, y: number, angle: number, t: number, flash: number): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.32, 1.32);
  drawWasp(ctx, 0, 0, angle, t, flash);
  ctx.rotate(angle);
  ell(ctx, 5, 0, 4, 3.2);
  fillInk(ctx, C(PAL.red), 1.5);
  ctx.restore();
}

/** Chúa Ong Vò Vẽ (Trung trùm bay): kích thước lớn, mào đỏ son, mang mảng tổ ong giấy. */
export function drawBossWaspQueen(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  t: number,
  flash: number,
  enraged: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.55, 1.55);
  drawWasp(ctx, 0, 0, angle, t * (enraged ? 1.5 : 1), flash);
  ctx.rotate(angle);
  // Mào đỏ son hình vương miện
  ctx.beginPath();
  ctx.moveTo(2, -5);
  ctx.lineTo(8, -7);
  ctx.lineTo(6, 0);
  ctx.lineTo(8, 7);
  ctx.lineTo(2, 5);
  ctx.closePath();
  fillInk(ctx, C(enraged ? '#FF5A3C' : PAL.red), 1.6);
  // Mảng tổ ong vàng rơm dưới bụng
  ell(ctx, -4, 7, 5, 3.8);
  fillInk(ctx, C(PAL.thatch), 1.4);
  ctx.restore();
}

/** Heo Rừng Nanh Bạc (Trung trùm): lợn lòi khổng lồ với cặp nanh bạc dài cong nổi bật. */
export function drawBossSilverBoar(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  charging: boolean,
  stumbling: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.32, 1.32);
  drawBoar(ctx, 0, 0, angle, walk, flash, charging, stumbling);
  ctx.rotate(angle);
  // Cặp nanh bạc dài hơn nanh thường
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(20, s * 5);
    ctx.quadraticCurveTo(32, s * 13, 27, s * 20);
    ctx.quadraticCurveTo(25, s * 12, 17, s * 7);
    ctx.closePath();
    fillInk(ctx, C(PAL.white), 1.8);
  }
  ctx.restore();
}

/** Lửa Ma Trơi Lớn (Trung trùm bay): ngọn lửa ma trơi lớn có lõi sáng và 2 đốm lửa hộ vệ. */
export function drawBossGreatWisp(
  ctx: Ctx,
  x: number,
  y: number,
  t: number,
  flash: number,
  glow: HTMLCanvasElement | null,
  enraged: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.45, 1.45);
  drawWisp(ctx, 0, 0, t, flash, glow);
  // Hai đốm lửa nhỏ quay quanh
  for (const k of [0, 1]) {
    const a = t * (enraged ? 4.5 : 2.6) + k * Math.PI;
    ell(ctx, Math.cos(a) * 18, -14 + Math.sin(a) * 8, 4.5, 4.5);
    fillInk(ctx, C(enraged ? PAL.goldLight : PAL.wisp), 1.4);
  }
  ctx.restore();
}

/** Gấu Chúa Đá Tảng (Trung trùm): gấu ngựa lớn bọc vai đá xám + rêu xanh; pha 2 nứt đỏ. */
export function drawBossStoneBear(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  cracked: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  drawBear(ctx, 0, 0, angle, walk, flash);
  ctx.rotate(angle);
  // Hai mảng giáp đá trên vai
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-8, s * 8);
    ctx.lineTo(4, s * 16);
    ctx.lineTo(13, s * 10);
    ctx.lineTo(4, s * 5);
    ctx.closePath();
    fillInk(ctx, C(PAL.stone), 2);
    if (cracked) {
      line(ctx, -3, s * 9, 8, s * 12, 1.8, C(PAL.red));
    } else {
      ell(ctx, 3, s * 11, 3.2, 2.2);
      ctx.fillStyle = C(PAL.green);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Cọp Rừng Chúa (Trùm mạnh): cọp lớn vằn đậm với bờm đỏ son. */
export function drawBossIronTiger(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  enraged: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.28, 1.28);
  drawTiger(ctx, 0, 0, angle, walk, flash);
  ctx.rotate(angle);
  // Bờm đỏ son ở cổ + dấu Vương vàng
  ell(ctx, 14, 0, 7, 13);
  fillInk(ctx, C(enraged ? '#C83A28' : PAL.red), 2);
  ell(ctx, 22, 0, 4, 3);
  ctx.fillStyle = C(PAL.goldLight);
  ctx.fill();
  ctx.restore();
}

/** Sơn Lâm Hắc Hùng (Trùm mạnh): gấu chúa khổng lồ có vầng trăng vàng + vòng gầm khi pha 2. */
export function drawBossAlphaBear(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  enraged: boolean,
): void {
  const C = painter(flash);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.42, 1.42);
  drawBear(ctx, 0, 0, angle, walk, flash);
  ctx.rotate(angle);
  // Vòng vai vàng hoè + điểm nhấn đỏ son khi pha 2
  ctx.beginPath();
  ctx.arc(8, 0, 9.5, -1.1, 1.1);
  ctx.arc(4, 0, 7, 1.1, -1.1, true);
  ctx.closePath();
  fillInk(ctx, C(enraged ? PAL.red : PAL.gold), 1.6);
  ctx.restore();
}
