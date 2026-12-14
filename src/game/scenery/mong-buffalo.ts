/**
 * Trâu Mộng — thân xám đá, sừng liềm rộng, khăn đỏ son buộc ở sừng (dấu nhận diện chung với
 * điểm nhấn Màn 3, V1-SCN-05, và đàn trâu Gọi trâu, V1-SKL-07). Hàm vẽ riêng, không phụ thuộc cảnh.
 */
import { PAL } from '../../data/palette';
import { Ctx, INK, ell, fillInk, groundShadow, ink, inkStroke, line } from './draw-kit';

export const MONG_BODY = '#5C5650';
const MONG_BELLY = '#7A746B';

/** Trâu Mộng nằm nhìn nghiêng, quay mặt sang phải. (x, y) = giữa chân thân; thân cao ~36 px, dài ~72 px. */
export function drawMongLying(ctx: Ctx, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  groundShadow(ctx, 2, -4, 38, 8, 0.25);
  // đuôi
  ctx.beginPath();
  ctx.moveTo(-28, -20);
  ctx.quadraticCurveTo(-40, -14, -36, -4);
  ink(ctx, 3.4);
  ctx.beginPath();
  ctx.moveTo(-28, -20);
  ctx.quadraticCurveTo(-40, -14, -36, -4);
  ink(ctx, 1.6, MONG_BODY);
  // chân gập
  for (const [fx, fy] of [[-16, -4], [12, -3]] as const) {
    ell(ctx, fx, fy, 10, 5);
    fillInk(ctx, MONG_BODY, 2.2);
  }
  // thân
  ell(ctx, -2, -20, 31, 17);
  fillInk(ctx, MONG_BODY, 2.6);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(-2, -20, 31, 17, 0, 0, Math.PI * 2);
  ctx.clip();
  ell(ctx, 0, -6, 34, 9);
  ctx.fillStyle = MONG_BELLY;
  ctx.fill();
  ctx.restore();
  ell(ctx, -2, -20, 31, 17);
  ink(ctx, 2.6);
  // vai
  ell(ctx, 14, -22, 10, 12);
  ink(ctx, 1.4, '#443F3A');
  // đầu cúi thấp
  ell(ctx, 32, -16, 11, 9, 0.35);
  fillInk(ctx, MONG_BODY, 2.4);
  ell(ctx, 40, -12, 6, 5, 0.3);
  fillInk(ctx, MONG_BELLY, 1.8);
  ell(ctx, 41, -12.5, 1.1, 1.1);
  ctx.fillStyle = INK;
  ctx.fill();
  line(ctx, 29, -19, 35, -17, 1.8, INK); // mắt nhắm
  ell(ctx, 24, -24, 4, 2.6, -0.5);
  fillInk(ctx, MONG_BODY, 1.6);
  // sừng liềm rộng ngược ra sau + khăn đỏ ở gốc sừng
  ctx.beginPath();
  ctx.moveTo(29, -23);
  ctx.bezierCurveTo(20, -38, 6, -42, -4, -34);
  ink(ctx, 6);
  ctx.beginPath();
  ctx.moveTo(29, -23);
  ctx.bezierCurveTo(20, -38, 6, -42, -4, -34);
  ink(ctx, 3, PAL.stoneLight);
  ctx.beginPath();
  ctx.moveTo(25, -25);
  ctx.lineTo(29, -33);
  ctx.lineTo(33, -26);
  ctx.closePath();
  fillInk(ctx, PAL.red, 1.6);
  inkStroke(ctx, 24, -27, 32, -27, 2.4, PAL.red);
  ctx.restore();
}

/**
 * Trâu đang lao trong kỹ năng Gọi trâu (V1-SKL-07).
 * Con đầu đàn (`isMong = true`) mang khăn đỏ son buộc ở sừng giống `drawMongLying`.
 */
export function drawBuffaloCharging(
  ctx: Ctx, x: number, y: number, gallop: number, isMong: boolean, flipX: boolean, scale = 0.72,
): void {
  const hop = Math.abs(Math.sin(gallop)) * 4;
  const stride = Math.sin(gallop) * 8;
  ctx.save();
  ctx.translate(x, y - hop);
  if (flipX) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  groundShadow(ctx, 0, 10 + hop, 28, 6, 0.25);
  // chân sau & chân trước đánh nhịp chạy
  const legs: [number, number, number][] = [
    [-16, 0, -stride],
    [-10, 1, stride * 0.8],
    [10, 0, stride],
    [16, 1, -stride * 0.8],
  ];
  for (const [lx, ly, dx] of legs) {
    ctx.beginPath();
    ctx.moveTo(lx, ly - 6);
    ctx.lineTo(lx + dx, ly + 11);
    ink(ctx, 6.2);
    ctx.beginPath();
    ctx.moveTo(lx, ly - 6);
    ctx.lineTo(lx + dx, ly + 11);
    ink(ctx, 3.4, MONG_BODY);
  }
  // đuôi vểnh khi lao
  ctx.beginPath();
  ctx.moveTo(-24, -13);
  ctx.quadraticCurveTo(-36, -18 + Math.sin(gallop * 1.5) * 4, -39, -9);
  ink(ctx, 3.2);
  // thân cơ bắp lao về phía trước
  ell(ctx, -2, -12, 26, 14, -0.08);
  fillInk(ctx, MONG_BODY, 2.6);
  ell(ctx, 0, -4, 18, 6);
  ctx.fillStyle = MONG_BELLY;
  ctx.fill();
  // đầu cúi thấp húc
  ell(ctx, 25, -13, 10, 8, 0.25);
  fillInk(ctx, MONG_BODY, 2.4);
  ell(ctx, 33, -10, 5, 4.2, 0.2);
  fillInk(ctx, MONG_BELLY, 1.8);
  // mắt tròn tập trung
  ell(ctx, 27, -15, 2, 2);
  ctx.fillStyle = PAL.white;
  ctx.fill();
  ell(ctx, 27.6, -15, 1.1, 1.1);
  ctx.fillStyle = INK;
  ctx.fill();
  // cặp sừng liềm rộng
  ctx.beginPath();
  ctx.moveTo(22, -19);
  ctx.bezierCurveTo(15, -32, 3, -34, -4, -27);
  ink(ctx, 5.5);
  ctx.beginPath();
  ctx.moveTo(22, -19);
  ctx.bezierCurveTo(15, -32, 3, -34, -4, -27);
  ink(ctx, 2.8, PAL.stoneLight);
  // dấu nhận diện trâu Mộng: khăn đỏ son buộc ở sừng
  if (isMong) {
    ctx.beginPath();
    ctx.moveTo(18, -21);
    ctx.lineTo(23, -29);
    ctx.lineTo(26, -22);
    ctx.closePath();
    fillInk(ctx, PAL.red, 1.6);
    // dải khăn phất về sau theo gió
    ctx.beginPath();
    ctx.moveTo(19, -23);
    ctx.quadraticCurveTo(11, -24 + Math.sin(gallop) * 3, 5, -20);
    ink(ctx, 4.4);
    ctx.beginPath();
    ctx.moveTo(19, -23);
    ctx.quadraticCurveTo(11, -24 + Math.sin(gallop) * 3, 5, -20);
    ink(ctx, 2.4, PAL.red);
  }
  ctx.restore();
}
