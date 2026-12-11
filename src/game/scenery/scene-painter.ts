/**
 * Dựng danh sách vẽ trang trí cho nền tĩnh (V1-SCN-02, 08): mỗi vật là một mục có khoá y để xếp xen với
 * cây/tre/nhà mặc định. Không đọc/ghi trạng thái trận — chỉ là phần vẽ.
 */
import type { SceneDef } from '../../data/scenes';
import { boxOf, occupiedTiles, placementSeed, specOf } from './scene-layout';

export interface SceneDrawItem {
  /** y đáy khung (px) — vẽ từ trên xuống dưới */
  y: number;
  draw(ctx: CanvasRenderingContext2D): void;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Các ô đã có vật trang trí: cây/tre/nhà mặc định ở đó không vẽ nữa. */
export function decoratedTiles(scene: SceneDef | undefined): Set<number> {
  const set = new Set<number>();
  if (!scene) return set;
  for (const p of scene.decor) for (const i of occupiedTiles(p)) set.add(i);
  return set;
}

export function sceneDrawItems(scene: SceneDef | undefined): SceneDrawItem[] {
  if (!scene) return [];
  return scene.decor.map((p) => {
    const box = boxOf(p);
    const spec = specOf(p);
    return {
      // hoạ tiết phẳng xếp trước vật có khối cùng hàng
      y: box.y + box.h - (spec.volume ? 0 : 1),
      draw: (ctx) => spec.draw({
        ctx, box, variant: p.variant ?? 0, rnd: seededRandom(placementSeed(scene.levelId, p)), pal: scene.palette,
      }),
    };
  });
}
