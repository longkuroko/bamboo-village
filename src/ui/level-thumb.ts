import { LEVELS } from '../data/levels';
import { sceneFor } from '../data/scenes';
import { parseMap } from '../game/grid';
import { shrinePainter } from '../game/scenery/shrine-painter';
import { drawTerrain } from '../game/terrain';
import { iconUrl } from './icon-url';

const THUMB_W = 240;
const THUMB_H = 144;
const SCALE = 2;
/** kích thước bản đồ gốc (px) mà địa hình được vẽ theo */
const MAP_W = 1280;
const MAP_H = 768;
const TILE_PX = 64;

/** Vẽ ảnh thu nhỏ bản đồ của một màn lên canvas thẻ Chọn màn. */
export function drawLevelThumb(c: HTMLCanvasElement, levelId: number): void {
  const level = LEVELS.find((l) => l.id === levelId)!;
  c.width = THUMB_W * SCALE;
  c.height = THUMB_H * SCALE;
  const ctx = c.getContext('2d')!;
  ctx.scale((THUMB_W * SCALE) / MAP_W, (THUMB_H * SCALE) / MAP_H);
  const grid = parseMap(level.map);
  const scene = sceneFor(levelId);
  drawTerrain(ctx, grid, level.terrainSeed, scene);
  if (scene?.shrineStyle && scene.shrineStyle !== 'classic') {
    shrinePainter(scene.shrineStyle)(ctx, grid.shrine.x * TILE_PX, grid.shrine.y * TILE_PX, 0, 9);
    return;
  }
  const img = new Image();
  img.onload = () => ctx.drawImage(img, grid.shrine.x * TILE_PX, grid.shrine.y * TILE_PX, TILE_PX * 2, TILE_PX * 2);
  img.src = iconUrl('shrine', TILE_PX * 2);
}
