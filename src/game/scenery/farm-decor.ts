/** Trang trí Màn 1 "Bờ ruộng đầu làng": cổng làng, bụi tre đầu làng, bù nhìn rơm, đống rơm (V1-SCN-03). */
import { PAL } from '../../data/palette';
import { DecorPaint, INK, atFoot, ell, fillInk, groundShadow, ink, inkStroke, line, polyPath } from './draw-kit';

const PLASTER = '#D9C79E';

/** Cổng làng mái ngói (2×2 ô): hai trụ gạch, xà gỗ, mái ngói đầu đao cong, biển đỏ trơn (không chữ). */
export function drawVillageGate(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -8, 58, 8, 0.25);
    for (const s of [-1, 1]) {
      // trụ: chân đá, thân vữa, đầu trụ
      ctx.beginPath();
      ctx.rect(s * 40 - 10, -16, 20, 12);
      fillInk(ctx, PAL.stone, 2.2);
      ctx.beginPath();
      ctx.rect(s * 40 - 8, -76, 16, 62);
      fillInk(ctx, PLASTER, 2.4);
      for (let k = 0; k < 4; k++) line(ctx, s * 40 - 8, -26 - k * 13, s * 40 + 8, -26 - k * 13, 1, p.pal.shadowInk);
      ctx.beginPath();
      ctx.rect(s * 40 - 11, -82, 22, 8);
      fillInk(ctx, PAL.stoneLight, 2.2);
    }
    // xà ngang
    ctx.beginPath();
    ctx.rect(-50, -90, 100, 11);
    fillInk(ctx, PAL.woodLight, 2.4);
    for (let k = -3; k <= 3; k++) line(ctx, k * 14, -90, k * 14, -79, 1, PAL.woodDark);
    // biển đỏ trơn treo giữa
    ctx.beginPath();
    ctx.rect(-16, -76, 32, 11);
    fillInk(ctx, PAL.red, 2);
    ctx.beginPath();
    ctx.rect(-13, -73.5, 26, 6);
    ink(ctx, 1, p.pal.accent);
    // mái ngói: đầu đao cong vút hai bên
    roofPath(ctx);
    ctx.fillStyle = p.pal.accentAlt;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let r = 0; r < 4; r++) {
      for (let k = -8; k <= 8; k++) {
        ctx.beginPath();
        ctx.arc(k * 8 + (r % 2) * 4, -94 - r * 6, 4.2, 0, Math.PI);
        ink(ctx, 1, '#6B2A1B');
      }
    }
    ctx.restore();
    roofPath(ctx);
    ink(ctx, 3);
    // bờ nóc + hai con kìm
    ctx.beginPath();
    ctx.rect(-26, -120, 52, 7);
    fillInk(ctx, PAL.stoneLight, 2.2);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 26, -118);
      ctx.quadraticCurveTo(s * 34, -121, s * 33, -129);
      ctx.quadraticCurveTo(s * 29, -125, s * 24, -122);
      fillInk(ctx, PAL.stoneLight, 2);
    }
    ell(ctx, 0, -126, 5, 5);
    fillInk(ctx, p.pal.accent, 1.8);
  });
}

function roofPath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(-26, -113);
  ctx.lineTo(26, -113);
  ctx.quadraticCurveTo(46, -100, 62, -92);
  ctx.quadraticCurveTo(66, -96, 64, -104);
  ctx.quadraticCurveTo(68, -86, 52, -80);
  ctx.lineTo(-52, -80);
  ctx.quadraticCurveTo(-68, -86, -64, -104);
  ctx.quadraticCurveTo(-66, -96, -62, -92);
  ctx.quadraticCurveTo(-46, -100, -26, -113);
  ctx.closePath();
}

/** Bụi tre đầu làng (1×1 ô): nhiều thân, ngọn cong, lá dày; thấp hơn một ô để không tràn sang ô kề. */
export function drawBambooGrove(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -8, 30, 8, 0.25);
    ell(ctx, 0, -10, 29, 8);
    fillInk(ctx, p.pal.shadowInk, 2.2);
    const n = 9;
    for (let k = 0; k < n; k++) {
      const bx = -24 + (48 * k) / (n - 1);
      const h = 34 + p.rnd() * 14 + (k % 3 === 1 ? 4 : 0);
      const lean = (bx / 24) * 6 + (p.variant ? -3 : 0);
      const tx = bx + lean;
      const col = k % 3 === 1 ? PAL.bambooDark : PAL.bamboo;
      inkStroke(ctx, bx, -10 - (k % 2) * 3, tx, -10 - h, 4.2, col);
      for (let j = 1; j < 4; j++) {
        const t = j / 4;
        line(ctx, bx + (tx - bx) * t - 3, -10 - h * t, bx + (tx - bx) * t + 3, -10 - h * t, 1.3, INK);
      }
      for (const [da, ll] of [[-0.95, 12], [0.7, 11], [-0.15, 10]] as const) {
        const a = -Math.PI / 2 + da + lean * 0.03;
        ell(ctx, tx + Math.cos(a) * ll * 0.5, -10 - h + 3 + Math.sin(a) * ll * 0.5, ll * 0.55, 2.6, a);
        fillInk(ctx, k % 3 === 1 ? PAL.green : PAL.bambooLight, 1.3);
      }
    }
  });
}

/** Bù nhìn rơm (1×1 ô): cọc, tay rơm xoè ngang, đầu rơm đội nón lá, áo chàm vá đỏ. */
export function drawScarecrow(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 20, 6, 0.25);
    inkStroke(ctx, 0, -6, 0, -44, 4, PAL.wood);
    inkStroke(ctx, -23, -34, 23, -34, 3.6, PAL.woodLight);
    // tay rơm
    for (const s of [-1, 1]) {
      for (let k = -1; k <= 1; k++) line(ctx, s * 21, -34, s * 27, -34 + k * 4, 2, p.pal.accent);
    }
    // áo
    polyPath(ctx, [[-10, -40], [10, -40], [13, -18], [-13, -18]]);
    fillInk(ctx, PAL.indigo, 2.2);
    ctx.beginPath();
    ctx.rect(-4, -32, 8, 8);
    fillInk(ctx, PAL.red, 1.4);
    // chân rơm
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) line(ctx, s * 5, -18, s * 6 + k * 2, -9, 1.8, p.pal.accent);
    // đầu + nón lá
    ell(ctx, 0, -47, 7, 7);
    fillInk(ctx, PAL.goldLight, 2);
    ctx.beginPath();
    ctx.moveTo(-14, -48);
    ctx.lineTo(0, -62);
    ctx.lineTo(14, -48);
    ctx.quadraticCurveTo(0, -45, -14, -48);
    fillInk(ctx, PAL.thatch, 2.2);
    line(ctx, -5, -52, -2, -47, 1.2, PAL.thatchDark);
    line(ctx, 4, -53, 1, -47, 1.2, PAL.thatchDark);
    // mắt vẽ than
    ell(ctx, -2.6, -45.5, 1, 1);
    ctx.fillStyle = INK;
    ctx.fill();
    ell(ctx, 2.6, -45.5, 1, 1);
    ctx.fill();
  });
}

/** Đống rơm (1×1 ô): biến thể 0 = đống hình chóp có cọc, 1 = hai bó tròn xếp chồng. */
export function drawHaystack(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 2, -8, 27, 7, 0.25);
    if (p.variant === 1) {
      for (const [x, y, rx] of [[-9, -17, 17], [11, -16, 15], [0, -34, 15]] as const) {
        ell(ctx, x, y, rx, 12);
        fillInk(ctx, PAL.goldLight, 2.2);
        ell(ctx, x, y, rx * 0.55, 6);
        ink(ctx, 1.2, p.pal.accent);
      }
      return;
    }
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.quadraticCurveTo(-20, -34, 0, -50);
    ctx.quadraticCurveTo(20, -34, 24, -10);
    ctx.quadraticCurveTo(0, -4, -24, -10);
    ctx.closePath();
    ctx.fillStyle = p.pal.accent;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let k = -5; k <= 5; k++) line(ctx, k * 3, -50, k * 5.5, -8, 1.1, PAL.thatchDark);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.quadraticCurveTo(-20, -34, 0, -50);
    ctx.quadraticCurveTo(20, -34, 24, -10);
    ctx.quadraticCurveTo(0, -4, -24, -10);
    ink(ctx, 2.4);
    // dây buộc + cọc nhô ra đỉnh
    line(ctx, -19, -27, 19, -27, 2.2, PAL.woodDark);
    inkStroke(ctx, 0, -50, 0, -58, 2.6, PAL.wood);
  });
}
