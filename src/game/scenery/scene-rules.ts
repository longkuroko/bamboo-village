/**
 * Luật "không che luật chơi" cho cảnh quan (V1-SCN-07), kiểm được bằng dữ liệu — không cần vẽ.
 * Trả về danh sách lỗi (rỗng = đạt). Dùng trong tests/scenery.test.ts.
 */
import { GAME } from '../../data/config';
import type { SceneDef } from '../../data/scenes';
import { Grid, idx, inBounds } from '../grid';
import { occupiedTiles, paintedBounds, specOf } from './scene-layout';

const T = GAME.tile;
/** phần vẽ được tràn sang ô Đất xây/Đường kề bên tối đa bấy nhiêu px (V1-SCN-07a) */
export const MAX_SPILL_PX = 16;

/** Độ lấn của hình chữ nhật `b` vào ô (tx, ty): min(trục x, trục y); 0 nếu không giao. */
function penetration(b: { x: number; y: number; r: number; b: number }, tx: number, ty: number): number {
  const ox = Math.min(b.r, (tx + 1) * T) - Math.max(b.x, tx * T);
  const oy = Math.min(b.b, (ty + 1) * T) - Math.max(b.y, ty * T);
  return ox > 0 && oy > 0 ? Math.min(ox, oy) : 0;
}

export function sceneProblems(grid: Grid, scene: SceneDef): string[] {
  const problems: string[] = [];
  const taken = new Map<number, string>();
  for (const p of scene.decor) {
    const spec = specOf(p);
    const name = `${p.kind}@${p.x},${p.y}`;
    // (a) mọi ô vật chiếm nằm trong lưới, là ô Cản và đúng loại nền cho phép
    for (const i of occupiedTiles(p)) {
      const x = i % GAME.cols;
      const y = Math.floor(i / GAME.cols);
      if (!inBounds(x, y)) { problems.push(`${name}: ô (${x},${y}) ngoài lưới`); continue; }
      if (grid.kind[i] !== 'block') problems.push(`${name}: ô (${x},${y}) là ${grid.kind[i]}, không phải ô Cản`);
      if (!spec.grounds.includes(grid.deco[i])) problems.push(`${name}: nền ${grid.deco[i]} không hợp loại này`);
      const other = taken.get(i);
      if (other) problems.push(`${name}: chồng ô (${x},${y}) với ${other}`);
      taken.set(i, name);
    }
    // (a) phần vẽ tràn sang ô Đất xây/Đường ≤ 16 px; (c) không chạm ô cửa rừng/đình
    const bounds = paintedBounds(p);
    for (let y = 0; y < grid.rows; y++) {
      for (let x = 0; x < grid.cols; x++) {
        const k = grid.kind[idx(x, y)];
        if (k === 'block') continue;
        const depth = penetration(bounds, x, y);
        if (depth === 0) continue;
        if (k === 'gate' || k === 'shrine') problems.push(`${name}: che ô ${k} (${x},${y})`);
        else if (depth > MAX_SPILL_PX) problems.push(`${name}: tràn ${depth.toFixed(0)} px sang ô ${k} (${x},${y})`);
      }
    }
  }
  return problems;
}
