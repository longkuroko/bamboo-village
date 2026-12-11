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
