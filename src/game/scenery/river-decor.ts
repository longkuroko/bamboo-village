/** Trang trí Màn 2 "Bến sông": bến đò + con đò, cây gạo hoa đỏ, bãi sậy, lưới phơi, chum nước (V1-SCN-04). */
import { PAL } from '../../data/palette';
import { DecorPaint, INK, atFoot, ell, fillInk, groundShadow, ink, inkStroke, line, polyPath } from './draw-kit';

const RIPPLE = 'rgba(244,241,220,0.7)';

function ripple(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w / 4, y - 3, x, y);
  ctx.quadraticCurveTo(x + w / 4, y + 3, x + w / 2, y);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = RIPPLE;
  ctx.stroke();
}

/** Bến đò (1×1 ô nước): sàn ván nhô từ bờ trái ra sông, cọc tre, dây buộc. */
export function drawFerryPier(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    ctx.beginPath();
    ctx.rect(-45, -44, 77, 24);
    fillInk(ctx, PAL.woodLight, 2.4);
    for (let k = 0; k < 9; k++) {
      const x = -41 + k * 8.4;
      line(ctx, x, -44, x, -20, 1.2, PAL.woodDark);
    }
    ctx.beginPath();
    ctx.rect(-45, -44, 77, 4);
    ink(ctx, 1.6, PAL.woodDark);
    // cọc tre ở mép ngoài
    for (const y of [-46, -18]) {
      ell(ctx, 28, y, 5, 5);
      fillInk(ctx, PAL.bamboo, 2);
      ell(ctx, 28, y, 1.8, 1.8);
      ctx.fillStyle = INK;
      ctx.fill();
    }
    ripple(ctx, 18, -8, 28);
    ripple(ctx, -10, -12, 22);
  });
}

/** Con đò (1×2 ô nước): thân thon nhọn hai đầu, mái che đan, mái chèo; nhìn từ trên xuống. */
export function drawFerryBoat(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    ripple(ctx, 0, -4, 46);
    ripple(ctx, -22, -64, 20);
    ripple(ctx, 24, -88, 22);
    groundShadow(ctx, 3, -64, 24, 52, 0.18);
    // thân
    ctx.beginPath();
    ctx.moveTo(0, -122);
    ctx.bezierCurveTo(24, -100, 25, -40, 17, -10);
    ctx.lineTo(-17, -10);
    ctx.bezierCurveTo(-25, -40, -24, -100, 0, -122);
    ctx.closePath();
    fillInk(ctx, PAL.woodLight, 2.6);
    // lòng thuyền
    ctx.beginPath();
    ctx.moveTo(0, -108);
    ctx.bezierCurveTo(15, -90, 16, -44, 11, -19);
    ctx.lineTo(-11, -19);
    ctx.bezierCurveTo(-16, -44, -15, -90, 0, -108);
    ctx.closePath();
    fillInk(ctx, '#A3703C', 1.6);
    for (const y of [-98, -66, -34]) line(ctx, -13, y, 13, y, 2, PAL.woodDark);
    // mái che đan (nón dạng vòm)
    ctx.beginPath();
    ctx.roundRect(-14, -90, 28, 40, 12);
    fillInk(ctx, PAL.thatch, 2.2);
    for (let k = 0; k < 5; k++) line(ctx, -12, -86 + k * 8, 12, -86 + k * 8, 1, PAL.thatchDark);
    line(ctx, 0, -90, 0, -50, 1.2, PAL.thatchDark);
    // mũi thuyền sơn đỏ
    polyPath(ctx, [[-5, -112], [5, -112], [0, -121]]);
    fillInk(ctx, PAL.red, 1.6);
    // mái chèo
    inkStroke(ctx, 22, -62, 40, -22, 3, PAL.wood);
    ell(ctx, 41, -18, 3.5, 7, -0.4);
    fillInk(ctx, PAL.woodLight, 1.8);
  });
}

/** Cây gạo hoa đỏ (1×2 ô): thân thẳng có gai, tầng cành ngang, hoa đỏ rực; điểm nhấn Màn 2. */
export function drawKapokTree(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 2, -8, 26, 7, 0.25);
    // thân
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-6, -84);
    ctx.lineTo(6, -84);
    ctx.lineTo(9, -6);
    ctx.closePath();
    fillInk(ctx, '#6B4A2A', 2.6);
    for (let k = 0; k < 7; k++) {
      const y = -14 - k * 10;
      const s = k % 2 ? 1 : -1;
      polyPath(ctx, [[s * 7, y], [s * 11, y - 3], [s * 7, y - 6]]);
      fillInk(ctx, PAL.woodDark, 1.2);
    }
    // ba tầng cành ngang
    const tiers: [number, number, number][] = [[-84, 40, -96], [-100, 32, -110], [-112, 22, -120]];
    for (const [y, half, topY] of tiers) {
      for (const s of [-1, 1]) {
        inkStroke(ctx, 0, y, s * half, topY + 6, 5, '#6B4A2A');
        inkStroke(ctx, s * half * 0.55, y - (y - topY) * 0.3, s * half * 0.8, topY - 6, 3, '#6B4A2A');
      }
    }
    // hoa đỏ
    const flowers = 22;
    for (let k = 0; k < flowers; k++) {
      const fx = (p.rnd() - 0.5) * 86;
      const fy = -124 + p.rnd() * 38;
      ell(ctx, fx, fy, 6, 5);
      fillInk(ctx, k % 3 === 0 ? PAL.redDark : p.pal.accent, 1.6);
      ell(ctx, fx, fy, 1.8, 1.8);
      ctx.fillStyle = PAL.gold;
      ctx.fill();
    }
    // cánh hoa rụng dưới gốc
    for (let k = 0; k < 5; k++) {
      ell(ctx, -22 + k * 11 + p.rnd() * 4, -3 - p.rnd() * 5, 3, 2);
      ctx.fillStyle = p.pal.accent;
      ctx.fill();
    }
  });
}

/** Bãi sậy (1×1 ô nước): các lá dài và bông sậy xám ở ngọn. */
export function drawReeds(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    ripple(ctx, 0, -6, 36);
    const n = 8;
    for (let k = 0; k < n; k++) {
      const bx = -20 + (40 * k) / (n - 1) + (p.rnd() - 0.5) * 4;
      const h = 34 + p.rnd() * 18 + (p.variant ? 4 : 0);
      const lean = (bx / 20) * 7 + (p.rnd() - 0.5) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 2, -8);
      ctx.quadraticCurveTo(bx + lean * 0.2, -8 - h * 0.6, bx + lean, -8 - h);
      ctx.quadraticCurveTo(bx + lean * 0.4 + 3, -8 - h * 0.5, bx + 2, -8);
      ctx.closePath();
      fillInk(ctx, k % 2 ? PAL.green : '#A7A866', 1.5);
      if (k % 3 === 0) {
        ell(ctx, bx + lean, -8 - h - 5, 2.8, 7, lean * 0.04);
        fillInk(ctx, PAL.stoneLight, 1.4);
      }
    }
  });
}

/** Lưới phơi (1×1 ô): khung hai cọc tre, lưới mắt cáo với phao nhỏ. */
export function drawFishNet(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 28, 6, 0.22);
    const top = p.variant ? -50 : -54;
    ctx.beginPath();
    ctx.moveTo(-23, top + 3);
    ctx.lineTo(23, top + 3);
    ctx.lineTo(20, -18);
    ctx.lineTo(-20, -18);
    ctx.closePath();
    ctx.fillStyle = 'rgba(242,227,198,0.55)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let k = -6; k <= 6; k++) {
      line(ctx, k * 7, top, k * 7 + 26, -16, 1, p.pal.shadowInk);
      line(ctx, k * 7, top, k * 7 - 26, -16, 1, p.pal.shadowInk);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-23, top + 3);
    ctx.lineTo(23, top + 3);
    ctx.lineTo(20, -18);
    ctx.lineTo(-20, -18);
    ctx.closePath();
    ink(ctx, 1.6);
    for (const s of [-1, 1]) inkStroke(ctx, s * 25, -6, s * 25, top - 2, 4, PAL.bamboo);
    inkStroke(ctx, -26, top + 2, 26, top + 2, 3.4, PAL.bamboo);
    for (let k = 0; k < 4; k++) {
      ell(ctx, -15 + k * 10, -17, 2.4, 2.4);
      fillInk(ctx, PAL.goldLight, 1.2);
    }
  });
}

/** Chum nước (1×1 ô): chum sành bụng tròn có nắp đan, gáo dừa dựa bên cạnh. */
export function drawWaterJar(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 3, -7, 24, 6, 0.25);
    const s = p.variant ? 0.85 : 1;
    ctx.save();
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-13, -44);
    ctx.bezierCurveTo(-30, -36, -28, -10, -14, -8);
    ctx.lineTo(14, -8);
    ctx.bezierCurveTo(28, -10, 30, -36, 13, -44);
    ctx.closePath();
    fillInk(ctx, PAL.bronze, 2.4);
    line(ctx, -25, -32, 25, -32, 3, PAL.woodDark);
    line(ctx, -22, -20, 22, -20, 2, PAL.woodDark);
    ell(ctx, 0, -46, 15, 5);
    fillInk(ctx, PAL.thatch, 2.2);
    line(ctx, -8, -46, 8, -46, 1.2, PAL.thatchDark);
    // gáo dừa
    ell(ctx, 26, -12, 6, 5);
    fillInk(ctx, PAL.woodDark, 1.6);
    inkStroke(ctx, 30, -14, 36, -26, 2, PAL.wood);
    ctx.restore();
  });
}
