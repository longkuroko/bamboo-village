/**
 * Bảng mẫu mọi loại trang trí cảnh quan (V1-SCN-02): `?debug=1&shot=decor`.
 * Nền giấy, mỗi loại một ô có nhãn; hàng trên bản ban ngày, hàng dưới bản ban đêm (cùng lớp phủ như trong trận).
 */
import { GAME } from '../data/config';
import { PAL } from '../data/palette';
import { DecorKind, SCENES, ScenePalette } from '../data/scenes';
import { NIGHT_DARK_LAYER, NIGHT_MOON_TINT } from '../game/night-contrast';
import { DECOR_REGISTRY } from '../game/scenery/registry';

const T = GAME.tile;
const CELL_PAD = 28;
const LABEL_H = 22;
const SHEET_W = 1280;
const SECTION_GAP = 36;

interface Cell {
  kind: DecorKind;
  palette: ScenePalette;
  x: number;
  y: number;
  w: number;
  h: number;
}

function layout(): { cells: Cell[]; height: number } {
  const cells: Cell[] = [];
  let x = 0;
  let y = 0;
  let rowH = 0;
  for (const scene of SCENES) {
    for (const kind of new Set(scene.decor.map((d) => d.kind))) {
      const spec = DECOR_REGISTRY[kind];
      const w = spec.w * T + CELL_PAD;
      const h = spec.h * T + CELL_PAD + LABEL_H;
      if (x + w > SHEET_W) { x = 0; y += rowH; rowH = 0; }
      cells.push({ kind, palette: scene.palette, x, y, w, h });
      x += w;
      rowH = Math.max(rowH, h);
    }
  }
  return { cells, height: y + rowH };
}

function paintSection(ctx: CanvasRenderingContext2D, cells: Cell[], night: boolean): void {
  for (const c of cells) {
    const spec = DECOR_REGISTRY[c.kind];
    ctx.save();
    ctx.beginPath();
    ctx.rect(c.x, c.y, c.w, c.h);
    ctx.clip();
    ctx.fillStyle = c.palette.blockGround;
    ctx.fillRect(c.x + 4, c.y + 4, c.w - 8, c.h - 8);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(c.x + 4, c.y + 4, c.w - 8, CELL_PAD / 2 + 4);
    let n = 7;
    spec.draw({
      ctx, box: { x: c.x + CELL_PAD / 2, y: c.y + LABEL_H + CELL_PAD / 2, w: spec.w * T, h: spec.h * T },
      variant: 0, pal: c.palette, rnd: () => (n = (n * 16807) % 2147483647) / 2147483647,
    });
    if (night) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgba(${NIGHT_MOON_TINT.rgb.join(',')},${NIGHT_MOON_TINT.alpha})`;
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(${NIGHT_DARK_LAYER.rgb.join(',')},${NIGHT_DARK_LAYER.alpha})`;
      ctx.fillRect(c.x, c.y, c.w, c.h);
    }
    ctx.restore();
    ctx.fillStyle = night ? PAL.white : PAL.ink;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(c.kind, c.x + 10, c.y + 17);
  }
}

/** Dựng bảng mẫu lên toàn màn hình (đè lên game, chỉ dùng khi debug). */
export function showDecorSheet(parent: HTMLElement): void {
  const { cells, height } = layout();
  const canvas = document.createElement('canvas');
  canvas.width = SHEET_W;
  canvas.height = (height + SECTION_GAP) * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paintSection(ctx, cells, false);
  ctx.save();
  ctx.translate(0, height + SECTION_GAP);
  paintSection(ctx, cells, true);
  ctx.restore();
  const wrap = document.createElement('div');
  wrap.className = 'decor-sheet';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;background:#F2E3C6';
  canvas.style.cssText = 'display:block;max-width:none';
  wrap.append(canvas);
  parent.append(wrap);
}
