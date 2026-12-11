/** Trang trí Màn 3 "Cánh đồng khô": cây khô, trâu Mộng, giếng cạn, gốc rạ, mương cạn, ô ruộng nứt nẻ (V1-SCN-05). */
import { PAL } from '../../data/palette';
import { Ctx, DecorPaint, INK, atFoot, ell, fillInk, groundShadow, inkStroke, line, polyPath } from './draw-kit';
import { drawMongLying } from './mong-buffalo';

const BARK = '#6B4A2A';

/** Cành khô: đệ quy chia hai, thân càng lên càng mảnh. */
function branch(ctx: Ctx, rnd: () => number, x: number, y: number, ang: number, len: number, w: number, depth: number): void {
  const x2 = x + Math.cos(ang) * len;
  const y2 = y + Math.sin(ang) * len;
  inkStroke(ctx, x, y, x2, y2, Math.max(1.6, w), BARK);
  if (depth <= 0) return;
  const spread = 0.45 + rnd() * 0.3;
  branch(ctx, rnd, x2, y2, ang - spread, len * (0.7 + rnd() * 0.12), w * 0.66, depth - 1);
  branch(ctx, rnd, x2, y2, ang + spread * 0.9, len * (0.66 + rnd() * 0.12), w * 0.62, depth - 1);
}

/** Cây khô cổ (1×2 ô): thân to xù xì, cành trụi chĩa lên, vài mảnh lá khô còn sót. */
export function drawDeadTreeGreat(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -8, 34, 8, 0.25);
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.quadraticCurveTo(-8, -30, -9, -60);
    ctx.lineTo(9, -60);
    ctx.quadraticCurveTo(8, -30, 16, -6);
    ctx.closePath();
    fillInk(ctx, BARK, 2.6);
    for (let k = 0; k < 4; k++) line(ctx, -4 + k * 4, -14 - k * 4, -3 + k * 4, -34 - k * 4, 1, p.pal.shadowInk);
    branch(ctx, p.rnd, -5, -58, -Math.PI / 2 - 0.5, 19, 6, 3);
    branch(ctx, p.rnd, 5, -58, -Math.PI / 2 + 0.3, 17, 6, 3);
    branch(ctx, p.rnd, 0, -60, -Math.PI / 2 - 0.05, 22, 5.4, 3);
    for (let k = 0; k < 5; k++) {
      ell(ctx, -26 + k * 12 + p.rnd() * 5, -66 - p.rnd() * 40, 3, 1.8, p.rnd() * 3);
      ctx.fillStyle = p.pal.shadowInk;
      ctx.fill();
    }
  });
}

/** Cây khô nhỏ (1×1 ô): cành trụi, không lá. */
export function drawDeadTree(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 22, 6, 0.25);
    const lean = p.variant ? 0.12 : -0.08;
    inkStroke(ctx, 0, -6, Math.sin(lean) * 24, -34, 6, BARK);
    branch(ctx, p.rnd, Math.sin(lean) * 24, -34, -Math.PI / 2 - 0.5, 15, 4, 2);
    branch(ctx, p.rnd, Math.sin(lean) * 24, -34, -Math.PI / 2 + 0.5, 16, 4, 2);
  });
}

/** Trâu Mộng nằm nghỉ dưới gốc cây khô (1×1 ô). */
export function drawBuffalo(p: DecorPaint): void {
  atFoot(p, (ctx) => drawMongLying(ctx, 0, -6));
}

/** Giếng làng cạn (1×1 ô): thành đá, lòng giếng khô nứt, giá gỗ có gàu nằm cạnh. */
export function drawDryWell(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 28, 7, 0.25);
    // thân thành giếng
    ctx.beginPath();
    ctx.moveTo(-23, -26);
    ctx.lineTo(-23, -12);
    ctx.quadraticCurveTo(0, -3, 23, -12);
    ctx.lineTo(23, -26);
    ctx.closePath();
    fillInk(ctx, PAL.stone, 2.4);
    for (const [x, y] of [[-12, -17], [0, -13], [12, -17]] as const) line(ctx, x - 5, y, x + 5, y, 1, PAL.stoneDark);
    // miệng giếng + đáy khô nứt
    ell(ctx, 0, -26, 23, 10);
    fillInk(ctx, PAL.stoneLight, 2.4);
    ell(ctx, 0, -26, 16, 6.5);
    fillInk(ctx, '#A8885A', 1.8);
    line(ctx, -8, -27, 2, -24, 1.2, p.pal.crack);
    line(ctx, 2, -24, 9, -28, 1.2, p.pal.crack);
    line(ctx, 2, -24, 3, -21, 1.2, p.pal.crack);
    // giá gỗ + ròng rọc
    for (const s of [-1, 1]) inkStroke(ctx, s * 21, -22, s * 21, -52, 4, PAL.wood);
    inkStroke(ctx, -23, -52, 23, -52, 4, PAL.woodLight);
    ell(ctx, 0, -48, 4, 4);
    fillInk(ctx, PAL.bronze, 1.6);
    line(ctx, 0, -47, 0, -34, 1.4, INK);
    // gàu gỗ treo lơ lửng, khô
    polyPath(ctx, [[-5, -34], [5, -34], [4, -26], [-4, -26]]);
    fillInk(ctx, PAL.woodLight, 1.6);
  });
}

/** Gốc rạ (1×1 ô, vật phẳng): các gốc rơm cụt xếp hàng trên đất khô. */
export function drawStubble(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    for (let row = 0; row < 4; row++) {
      for (let k = 0; k < 6; k++) {
        const x = -26 + k * 10 + (row % 2) * 5 + (p.rnd() - 0.5) * 2;
        const y = -50 + row * 12 + (p.rnd() - 0.5) * 2;
        const lean = (p.rnd() - 0.5) * 3 + (p.variant ? 1 : 0);
        line(ctx, x, y, x + lean, y - 8, 3.4, INK);
        line(ctx, x, y, x + lean, y - 8, 1.6, PAL.goldLight);
        line(ctx, x - 3, y + 1, x + 3, y + 1, 1.2, p.pal.shadowInk);
      }
    }
  });
}

/** Mương cạn (1×1 ô, vật phẳng): rãnh lòng khô nứt uốn qua ô, hai bờ đắp mực. */
export function drawDryDitch(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    const flip = p.variant ? -1 : 1;
    const y = (x: number): number => -32 + flip * Math.sin(x / 11) * 6;
    const half = 8;
    ctx.beginPath();
    for (let x = -32; x <= 32; x += 4) ctx.lineTo(x, y(x) - half);
    for (let x = 32; x >= -32; x -= 4) ctx.lineTo(x, y(x) + half);
    ctx.closePath();
    fillInk(ctx, '#B8955E', 2.2);
    for (const [x, d] of [[-22, -1], [-8, 2], [8, -2], [22, 1]] as const) {
      line(ctx, x, y(x) - half + 2, x + d * 3, y(x) + half - 2, 1.1, p.pal.crack);
    }
  });
}

/** Ô ruộng khô nứt nẻ (V1-SCN-05): nền đất khô + mạng vết nứt nét mực; không có cây lúa xanh. (px, py) = góc ô. */
export function drawDryFieldTile(ctx: Ctx, px: number, py: number, rnd: () => number, crack: string): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const cx = px + 20 + rnd() * 24;
  const cy = py + 20 + rnd() * 24;
  const edges: [number, number][] = [[px, py + 8 + rnd() * 48], [px + 64, py + 8 + rnd() * 48], [px + 8 + rnd() * 48, py], [px + 8 + rnd() * 48, py + 64]];
  ctx.strokeStyle = crack;
  for (const [ex, ey] of edges) {
    const mx = (cx + ex) / 2 + (rnd() - 0.5) * 8;
    const my = (cy + ey) / 2 + (rnd() - 0.5) * 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(mx, my);
    ctx.lineTo(ex, ey);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // nhánh con
    const bx = mx + (rnd() - 0.5) * 14;
    const by = my + (rnd() - 0.5) * 14;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(bx, by);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // mảng đất nhô sẫm màu
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.ellipse(px + 10 + rnd() * 44, py + 10 + rnd() * 44, 2 + rnd() * 2.5, 1.2 + rnd() * 1.4, rnd() * 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(122,78,34,0.32)';
    ctx.fill();
  }
}
