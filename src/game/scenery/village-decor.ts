/** Trang trí Màn 4 "Gò đình": cây đa cổ thụ, sen ao đình, cột cờ hội, giếng đình, hàng rào tre (V1-SCN-06). */
import { PAL } from '../../data/palette';
import { DecorPaint, INK, atFoot, ell, fillInk, groundShadow, ink, inkStroke, line, polyPath } from './draw-kit';

/** Cây đa cổ thụ (2×2 ô): rễ tụ to, thân đồ sộ, tán nhiều tầng, rễ phụ buông xuống. */
export function drawBanyan(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -8, 56, 10, 0.25);
    // rễ tụ + thân
    ctx.beginPath();
    ctx.moveTo(-34, -6);
    ctx.quadraticCurveTo(-22, -16, -18, -44);
    ctx.lineTo(-14, -66);
    ctx.lineTo(14, -66);
    ctx.lineTo(18, -44);
    ctx.quadraticCurveTo(24, -16, 36, -6);
    ctx.quadraticCurveTo(10, -12, 0, -9);
    ctx.quadraticCurveTo(-12, -12, -34, -6);
    ctx.closePath();
    fillInk(ctx, PAL.woodDark, 2.8);
    for (const x of [-8, 0, 8]) line(ctx, x, -14, x * 0.8, -60, 1.2, '#3C2410');
    // tán lá nhiều tầng
    const blobs: [number, number, number][] = [
      [-42, -76, 22], [40, -76, 22], [0, -66, 26], [-24, -98, 26], [26, -98, 26], [0, -112, 24], [-52, -96, 14], [52, -96, 14],
    ];
    for (const [bx, by, r] of blobs) {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fillStyle = p.pal.foliage;
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    for (const [bx, by, r] of blobs) {
      ctx.beginPath();
      ctx.arc(bx - r * 0.25, by - r * 0.28, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = PAL.greenLight;
      ctx.fill();
    }
    // mảng tán sẫm phía dưới tạo khối
    for (const [bx, by, r] of [[-30, -72, 11], [30, -72, 11], [0, -62, 12]] as const) {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0.2, Math.PI - 0.2);
      ctx.fillStyle = p.pal.foliageDark;
      ctx.fill();
    }
    // rễ phụ buông
    for (const x of [-58, -46, 46, 58, -14, 16]) {
      const y0 = x > -20 && x < 20 ? -58 : -70;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.quadraticCurveTo(x + 3, (y0 - 8) / 2, x, -10);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  });
}

/** Sen ao đình (1×1 ô nước): lá sen tròn có khuyết và bông sen hồng. */
export function drawPondLotus(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    const leaves: [number, number, number][] = [[-14, -40, 11], [12, -22, 10], [-10, -16, 7]];
    for (const [lx, ly, r] of leaves) {
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0.35, Math.PI * 2 - 0.35);
      ctx.lineTo(lx, ly);
      ctx.closePath();
      fillInk(ctx, PAL.green, 1.9);
    }
    if (p.variant !== 2) {
      const fx = p.variant ? 14 : -8;
      const fy = p.variant ? -44 : -30;
      for (let k = -2; k <= 2; k++) {
        ell(ctx, fx + k * 3.4, fy - Math.abs(k) * 0.8, 3, 6.5, k * 0.28);
        fillInk(ctx, '#E8A3A8', 1.4);
      }
      ell(ctx, fx, fy + 2, 3, 2.4);
      ctx.fillStyle = PAL.gold;
      ctx.fill();
    }
  });
}

/** Cột cờ hội (1×1 ô): cột tre cao đế đá, cờ đuôi nheo đỏ viền vàng buông từ xà ngang. */
export function drawFlagPole(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 3, -7, 16, 5, 0.25);
    ctx.beginPath();
    ctx.rect(-8, -16, 16, 10);
    fillInk(ctx, PAL.stone, 2.2);
    inkStroke(ctx, 0, -14, 0, -72, 4.4, PAL.bamboo);
    inkStroke(ctx, 0, -68, 18, -68, 2.6, PAL.woodLight);
    const flip = p.variant ? -1 : 1;
    polyPath(ctx, [[0, -64], [flip * 20, -66], [flip * 24, -48], [flip * 12, -40], [0, -44]]);
    fillInk(ctx, p.pal.accent, 2.2);
    polyPath(ctx, [[flip * 3, -60], [flip * 16, -61], [flip * 19, -50], [flip * 11, -45], [flip * 3, -48]]);
    ink(ctx, 1.4, PAL.gold);
    ell(ctx, 0, -74, 3, 3);
    fillInk(ctx, PAL.gold, 1.6);
  });
}

/** Giếng đình (1×1 ô): thành đá tròn, mặt nước xanh, gáo gỗ đặt trên thành. */
export function drawCourtWell(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 27, 7, 0.25);
    ctx.beginPath();
    ctx.moveTo(-22, -24);
    ctx.lineTo(-22, -12);
    ctx.quadraticCurveTo(0, -3, 22, -12);
    ctx.lineTo(22, -24);
    ctx.closePath();
    fillInk(ctx, PAL.stone, 2.4);
    for (const [x, y] of [[-11, -16], [0, -12], [11, -16]] as const) line(ctx, x - 5, y, x + 5, y, 1, p.pal.shadowInk);
    ell(ctx, 0, -24, 22, 9.5);
    fillInk(ctx, PAL.stoneLight, 2.4);
    ell(ctx, 0, -24, 15, 6);
    fillInk(ctx, PAL.water, 1.8);
    line(ctx, -7, -24, 3, -24, 1.4, 'rgba(244,241,220,0.8)');
    polyPath(ctx, [[10, -34], [20, -34], [19, -27], [11, -27]]);
    fillInk(ctx, PAL.woodLight, 1.6);
  });
}

/** Hàng rào tre (1×1 ô): cọc tre vót nhọn, hai thanh ngang; nối liền với ô rào bên cạnh. */
export function drawBambooFence(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -9, 32, 5, 0.2);
    for (const y of [-34, -20]) inkStroke(ctx, -32, y, 32, y, 3.2, PAL.woodLight);
    for (let k = 0; k < 6; k++) {
      const x = -27 + k * 10.8;
      const h = 40 + (k % 2) * 4 + p.rnd() * 3;
      polyPath(ctx, [[x - 3.4, -9], [x - 3.4, -h + 4], [x, -h - 3], [x + 3.4, -h + 4], [x + 3.4, -9]]);
      fillInk(ctx, k % 2 ? PAL.bamboo : PAL.bambooLight, 1.8);
      line(ctx, x - 3, -h + 14, x + 3, -h + 14, 1, INK);
    }
  });
}
