/** Hình học đặt trang trí: khung pixel, ô chiếm, hạt giống — dùng chung cho vẽ và kiểm tra (V1-SCN-07). */
import { GAME } from '../../data/config';
import type { DecorPlacement } from '../../data/scenes';
import { idx } from '../grid';
import type { DecorBox } from './draw-kit';
import { DECOR_REGISTRY, DecorSpec, Overhang } from './registry';

const T = GAME.tile;

export function specOf(p: DecorPlacement): DecorSpec {
  return DECOR_REGISTRY[p.kind];
}

/** Các chỉ số ô (idx) vật chiếm. */
export function occupiedTiles(p: DecorPlacement): number[] {
  const { w, h } = specOf(p);
  const out: number[] = [];
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) out.push(idx(p.x + dx, p.y + dy));
  return out;
}

export function boxOf(p: DecorPlacement): DecorBox {
  const { w, h } = specOf(p);
  return { x: p.x * T, y: p.y * T, w: w * T, h: h * T };
}

/** Khung bao toàn bộ phần vẽ: khung vật + số nhô ra. */
export function paintedBounds(p: DecorPlacement): DecorBox & { r: number; b: number } {
  const box = boxOf(p);
  const o: Overhang = specOf(p).overhang;
  const x = box.x - o.left;
  const y = box.y - o.top;
  const w = box.w + o.left + o.right;
  const h = box.h + o.top + o.bottom;
  return { x, y, w, h, r: x + w, b: y + h };
}

/** Hạt giống tất định theo màn và ô: nền tĩnh vẽ lại ra y hệt. */
export function placementSeed(levelId: number, p: DecorPlacement): number {
  return (levelId * 7919 + p.x * 131 + p.y * 17 + p.kind.length * 29) >>> 0;
}
