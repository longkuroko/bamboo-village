/** Dụng cụ chung cho các hàm vẽ trang trí cảnh quan (viền mực, bóng đổ, toạ độ gốc ở chân vật). */
import type { ScenePalette } from '../../data/scenes';
import { PAL } from '../../data/palette';

export { ell, fillInk, groundShadow, ink, line, mix } from '../sprites';

export type Ctx = CanvasRenderingContext2D;
export const INK = PAL.ink;

/** Khung pixel mà vật chiếm (số ô × 64 px). */
export interface DecorBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Mọi thứ một hàm vẽ trang trí cần; toạ độ vẽ tính từ GIỮA CẠNH DƯỚI khung (chân vật). */
export interface DecorPaint {
  ctx: Ctx;
  box: DecorBox;
  variant: number;
  /** tất định theo (màn, ô) — nền tĩnh vẽ lại ra y hệt */
  rnd: () => number;
  pal: ScenePalette;
}

/** Hàm vẽ trang trí: vẽ ở toạ độ cục bộ, gốc (0,0) = giữa cạnh dưới khung, y âm là hướng lên. */
export type DecorDrawFn = (p: DecorPaint) => void;

/** Chạy `fn` trong hệ toạ độ gốc ở chân vật. */
export function atFoot(p: DecorPaint, fn: (ctx: Ctx) => void): void {
  const { ctx, box } = p;
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h);
  fn(ctx);
  ctx.restore();
}

/** Đường khép kín từ danh sách điểm. */
export function polyPath(ctx: Ctx, pts: readonly (readonly [number, number])[]): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** Cành/thân cây: nét mực dày bên dưới, nét màu mảnh hơn bên trên (viền mực bắt buộc). */
export function inkStroke(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, color: string): void {
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = w + 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.stroke();
}
