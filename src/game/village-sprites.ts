/** Hình vẽ tranh Đông Hồ cho công trình & nhân vật Vùng 2: Ruộng lúa, Điếm canh, Dân quân cận chiến, Bông lúa. */
import { PAL } from '../data/palette';
import { ell, fillInk, groundShadow, line } from './sprites';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const INK = PAL.ink;

/** Ruộng lúa (1→3 cấp): ô bờ đất + mạ/lúa vàng đung đưa; cấp 3 Ruộng bậc thang có bờ đá + cờ nhỏ. */
export function drawFarm(ctx: Ctx, cx: number, cy: number, level: number, t: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  groundShadow(ctx, 0, 14, 26, 9, 0.22);

  // Bờ ruộng ngoài
  ctx.beginPath();
  ctx.roundRect(-24, -14, 48, 30, 6);
  fillInk(ctx, level >= 3 ? PAL.stone : '#A47D4B', 2.4);

  // Lòng ruộng nước / đất phù sa
  ctx.beginPath();
  ctx.roundRect(-19, -10, 38, 22, 4);
  fillInk(ctx, level === 1 ? '#87A84D' : level === 2 ? '#C4A847' : '#D9B13B', 1.6);

  // Bậc thang phụ ở cấp 3
  if (level >= 3) {
    line(ctx, -18, 0, 18, 0, 2.2, PAL.stoneLight);
    line(ctx, -18, 1.5, 18, 1.5, 1.2, INK);
  }

  // Các khóm lúa đung đưa theo gió
  const sway = Math.sin(t * 2.8) * 2.2;
  const rows = level === 1 ? [-4, 5] : [-6, 1, 8];
  const stalkColor = level === 1 ? '#5E8A2E' : '#C98A1A';
  const headColor = level === 1 ? '#A7C957' : '#F3CB6B';
  for (const ry of rows) {
    for (let k = -13; k <= 13; k += 6.5) {
      const tipX = k + sway + (level >= 2 ? 2.5 : 0.8);
      const tipY = ry - (level === 1 ? 8 : 11);
      line(ctx, k, ry + 2, tipX, tipY, 3.2, INK);
      line(ctx, k, ry + 2, tipX, tipY, 1.6, stalkColor);
      ell(ctx, tipX + (level >= 2 ? 1.5 : 0), tipY, level >= 2 ? 3.2 : 2, 1.6, 0.35);
      fillInk(ctx, headColor, 1.1);
    }
  }

  // Biển gỗ nhỏ (cấp 2+) hoặc giếng nước góc ruộng
  if (level >= 2) {
    line(ctx, 18, 6, 18, -15, 3.5, INK);
    line(ctx, 18, 6, 18, -15, 1.8, PAL.woodLight);
    ctx.beginPath();
    ctx.moveTo(18, -15);
    ctx.lineTo(27 + sway * 0.4, -12);
    ctx.lineTo(18, -8);
    ctx.closePath();
    fillInk(ctx, level >= 3 ? PAL.red : PAL.gold, 1.4);
  }
  ctx.restore();
}

/** Điếm canh (1→3 cấp): chòi gỗ mái lá/ngói + giá giáo tre + cờ đỏ son gọi Dân quân. */
export function drawBarracks(ctx: Ctx, cx: number, cy: number, level: number, t: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  groundShadow(ctx, 0, 16, 25, 9, 0.28);

  // Nền đá / gỗ
  ctx.beginPath();
  ctx.roundRect(-22, 2, 44, 15, 4);
  fillInk(ctx, level >= 2 ? PAL.stone : PAL.wood, 2.2);

  // Cột gỗ chống mái
  for (const sx of [-15, 15]) {
    line(ctx, sx, 8, sx, -12, 6, INK);
    line(ctx, sx, 8, sx, -12, 3.2, PAL.woodDark);
  }

  // Giá giáo tre phía trước
  for (const gx of [-8, 0, 8]) {
    line(ctx, gx, 11, gx + 1, -8, 3.2, INK);
    line(ctx, gx, 11, gx + 1, -8, 1.6, PAL.bambooLight);
    ctx.beginPath();
    ctx.moveTo(gx + 1, -12);
    ctx.lineTo(gx - 1.5, -7);
    ctx.lineTo(gx + 3.5, -7);
    ctx.closePath();
    fillInk(ctx, level >= 3 ? PAL.goldLight : PAL.stoneLight, 1.1);
  }

  // Mái điếm canh cong kiểu đình làng
  ctx.beginPath();
  ctx.moveTo(-26, -7);
  ctx.quadraticCurveTo(0, -28 - (level - 1) * 2, 26, -7);
  ctx.quadraticCurveTo(0, -12, -26, -7);
  ctx.closePath();
  fillInk(ctx, level === 1 ? '#C79B52' : level === 2 ? PAL.red : '#96281B', 2.4);

  // Mái tầng phụ cho cấp 3 Điếm tuần đinh
  if (level >= 3) {
    ctx.beginPath();
    ctx.moveTo(-16, -18);
    ctx.quadraticCurveTo(0, -30, 16, -18);
    ctx.closePath();
    fillInk(ctx, PAL.gold, 1.8);
  }

  // Cờ hiệu đỏ son bay phấp phới
  const wave = Math.sin(t * 4.5) * 2.5;
  line(ctx, -18, 4, -18, -26, 3.6, INK);
  line(ctx, -18, 4, -18, -26, 1.8, PAL.woodLight);
  ctx.beginPath();
  ctx.moveTo(-18, -26);
  ctx.quadraticCurveTo(-8, -26 + wave, -3, -21 + wave * 0.6);
  ctx.lineTo(-18, -16);
  ctx.closePath();
  fillInk(ctx, PAL.red, 1.5);
  ctx.restore();
}

/** Dân quân cận chiến (đội nón lá, áo chàm/nâu, cầm giáo tre). */
export function drawMilitiaUnit(
  ctx: Ctx,
  x: number,
  y: number,
  facing: number,
  swingT: number,
  flash: number,
  level: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 0, 8, 9, 4, 0.26);

  const flip = Math.cos(facing) < 0 ? -1 : 1;
  ctx.scale(flip, 1);

  // Thân áo dân quân
  ctx.beginPath();
  ctx.moveTo(-6, 7);
  ctx.lineTo(-4.5, -5);
  ctx.lineTo(4.5, -5);
  ctx.lineTo(6, 7);
  ctx.closePath();
  fillInk(ctx, flash ? '#FFF8EA' : level >= 3 ? PAL.red : level === 2 ? PAL.indigo : '#7D5A38', 1.8);

  // Khăn thắt lưng
  line(ctx, -5, 1, 5, 1, 2, level >= 2 ? PAL.goldLight : PAL.red);

  // Đầu + Nón lá
  ell(ctx, 0, -8.5, 4.2, 4);
  fillInk(ctx, flash ? '#FFF8EA' : '#F2CFA6', 1.6);
  ctx.beginPath();
  ctx.moveTo(-9.5, -9.5);
  ctx.lineTo(0, -17.5);
  ctx.lineTo(9.5, -9.5);
  ctx.closePath();
  fillInk(ctx, '#E6CE93', 1.8);

  // Giáo tre (đâm tới trước khi swingT < 0.18)
  const thrust = swingT < 0.18 ? Math.sin((swingT / 0.18) * Math.PI) * 8 : 0;
  line(ctx, -4 + thrust, 0, 13 + thrust, -3, 3.2, INK);
  line(ctx, -4 + thrust, 0, 13 + thrust, -3, 1.5, PAL.bambooLight);
  ctx.beginPath();
  ctx.moveTo(17 + thrust, -4);
  ctx.lineTo(12 + thrust, -6);
  ctx.lineTo(12 + thrust, -1);
  ctx.closePath();
  fillInk(ctx, level >= 3 ? PAL.goldLight : '#DCE2E6', 1.2);
  if (level >= 3) {
    ell(ctx, 11 + thrust, -3, 2.2, 1.4);
    fillInk(ctx, PAL.red, 0.9);
  }
  ctx.restore();
}

/** Biểu tượng Bông lúa vàng (dùng trên HUD Lúa & nút Sửa đình). */
export function drawRiceIcon(ctx: Ctx): void {
  ctx.save();
  ctx.lineCap = 'round';
  // Hai thân lúa uốn cong
  for (const [bx, bend, col] of [[24, -4, PAL.gold], [36, 5, PAL.goldLight]] as const) {
    ctx.beginPath();
    ctx.moveTo(bx, 56);
    ctx.quadraticCurveTo(bx + bend, 32, bx + bend * 2.2, 12);
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#7E9E3C';
    ctx.stroke();
    // Các hạt thóc dọc bông
    for (let k = 0; k < 5; k++) {
      const p = 0.2 + k * 0.15;
      const gx = bx + bend * (2.2 * p);
      const gy = 54 - 40 * p;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(gx + side * 4.5, gy - 2, 4.5, 2.5, side * -0.5, 0, TAU);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = INK;
        ctx.stroke();
      }
    }
  }
  // Nơ đỏ buộc bó lúa
  ctx.beginPath();
  ctx.roundRect(22, 44, 18, 6, 2);
  ctx.fillStyle = PAL.red;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}
