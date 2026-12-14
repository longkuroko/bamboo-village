/** Trang trí Vùng 2 "Núi rừng": thông núi, tảng đá tai mèo, cột đá mốc đường rừng. */
import { PAL } from '../../data/palette';
import { DecorPaint, INK, atFoot, ell, fillInk, groundShadow, inkStroke, line, polyPath } from './draw-kit';

/** Cây thông núi (1×1 ô): tán tam giác 3 tầng xanh sẫm, thân gỗ đứng thẳng kiểu tranh Đông Hồ. */
export function drawPineTree(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    const scale = p.variant ? 0.92 : 1;
    ctx.scale(scale, scale);
    groundShadow(ctx, 0, -6, 22, 6, 0.28);
    inkStroke(ctx, 0, -6, 0, -24, 6.5, '#6B4423');
    const tiers: readonly [number, number, number][] = [
      [-18, 22, -38],
      [-31, 18, -50],
      [-43, 13, -60],
    ];
    tiers.forEach(([baseY, halfW, tipY], idx) => {
      polyPath(ctx, [[-halfW, baseY], [0, tipY], [halfW, baseY], [0, baseY + 4]]);
      fillInk(ctx, idx === 0 ? p.pal.foliageDark : p.pal.foliage, 2.2);
      line(ctx, -halfW * 0.45, baseY - 3, 0, tipY + 6, 1.2, INK);
    });
  });
}

/** Tảng đá tai mèo (1×1 ô): khối đá nhọn xếp tầng có rêu xanh bám ở chân đá. */
export function drawMountainRock(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    const flip = p.variant ? -1 : 1;
    ctx.scale(flip, 1);
    groundShadow(ctx, 0, -7, 25, 7, 0.28);
    // khối chính
    polyPath(ctx, [[-22, -8], [-17, -28], [-4, -42], [11, -34], [22, -14], [18, -6]]);
    fillInk(ctx, PAL.stone, 2.4);
    // mặt sáng bên trái
    polyPath(ctx, [[-17, -28], [-4, -42], [1, -24], [-10, -14]]);
    fillInk(ctx, PAL.stoneLight, 1.5);
    // khối đá phụ bên phải
    polyPath(ctx, [[4, -8], [10, -24], [22, -20], [24, -8]]);
    fillInk(ctx, PAL.stoneDark, 2.0);
    // vệt rêu chân đá
    ell(ctx, -10, -10, 7, 3, -0.1);
    fillInk(ctx, p.pal.foliage, 1.4);
    line(ctx, -4, -36, 4, -22, 1.2, INK);
  });
}

/** Cột đá mốc đường rừng (1×1 ô): 4 phiến đá xếp chồng, buộc dải vải đỏ son báo lối lên núi. */
export function drawStoneCairn(p: DecorPaint): void {
  atFoot(p, (ctx) => {
    groundShadow(ctx, 0, -7, 20, 6, 0.25);
    const layers: readonly [number, number, number, string][] = [
      [-13, 18, 8, PAL.stoneDark],
      [-23, 14, 6.5, PAL.stone],
      [-32, 10, 5.5, PAL.stoneLight],
      [-40, 6.5, 4.5, PAL.stone],
    ];
    for (const [y, rx, ry, col] of layers) {
      ell(ctx, 0, y, rx, ry);
      fillInk(ctx, col, 2.0);
    }
    // dải vải đỏ son buộc quanh tầng giữa
    line(ctx, -11, -25, 11, -25, 3.2, p.pal.accent);
    polyPath(ctx, [[8, -25], [16, -21], [14, -17], [7, -23]]);
    fillInk(ctx, p.pal.accent, 1.5);
    line(ctx, -11, -25, 11, -25, 1, INK);
  });
}
