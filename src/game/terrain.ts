import { GAME } from '../data/config';
import { PAL } from '../data/palette';
import { MVP_PALETTE, SceneDef, ScenePalette } from '../data/scenes';
import { Deco, Grid, idx, inBounds } from './grid';
import { drawDryFieldTile } from './scenery/dry-decor';
import { decoratedTiles, sceneDrawItems } from './scenery/scene-painter';
import { drawBambooClump, groundShadow } from './sprites';

type Ctx = CanvasRenderingContext2D;
const T = GAME.tile;

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

let paperTex: HTMLCanvasElement | null = null;
/** Vân giấy dó (dùng chung cho canvas và CSS). */
export function paperTexture(): HTMLCanvasElement {
  if (paperTex) return paperTex;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const r = rng(7);
  for (let k = 0; k < 1400; k++) {
    const x = r() * S;
    const y = r() * S;
    const a = r() * 0.08;
    g.fillStyle = r() < 0.6 ? `rgba(90,60,30,${a})` : `rgba(255,255,240,${a * 1.5})`;
    g.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  g.lineCap = 'round';
  for (let k = 0; k < 90; k++) {
    const x = r() * S;
    const y = r() * S;
    const a = r() * Math.PI;
    const l = 4 + r() * 14;
    g.strokeStyle = `rgba(120,90,50,${0.05 + r() * 0.08})`;
    g.lineWidth = 0.6 + r() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + r() * 3, y + Math.sin(a) * l * 0.5 + r() * 3, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  paperTex = c;
  return c;
}

const ROADLIKE = new Set<Deco>(['road', 'bridge', 'gate', 'shrine']);
const WATERLIKE = new Set<Deco>(['water', 'bridge']);

function decoAt(g: Grid, x: number, y: number): Deco | null {
  return inBounds(x, y) ? g.deco[idx(x, y)] : null;
}

function wobble(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, r: () => number, amp = 1.2): void {
  const n = 4;
  ctx.moveTo(x1, y1);
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    const j = k === n ? 0 : (r() - 0.5) * amp * 2;
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const len = Math.hypot(nx, ny) || 1;
    ctx.lineTo(x1 + (x2 - x1) * t + (nx / len) * j, y1 + (y2 - y1) * t + (ny / len) * j);
  }
}

const FLOATING_DECO = new Set<Deco>(['tree', 'bamboo', 'house', 'wall']);

/** Màu nền một ô theo bảng màu của màn (V1-SCN-01). */
function tileFill(d: Deco, pal: ScenePalette, isSecret = false): string {
  if (d === 'water' || d === 'bridge') return isSecret ? '#1D3856' : PAL.water;
  if (d === 'paddy') return pal.paddy;
  if (d === 'dryfield') return pal.dryfield;
  if (d === 'shrine' || d === 'statue') return pal.plaza;
  if (ROADLIKE.has(d)) return pal.roadTile;
  return FLOATING_DECO.has(d) ? pal.blockGround : pal.buildTile;
}

/** Lát đá cổ kiểu sân đình cho Đêm Hội Ngọc Vực. */
function drawSecretFlagstoneTile(ctx: Ctx, px: number, py: number, gx: number, gy: number, r: () => number): void {
  const cols = 2;
  const rows = 3;
  const cw = T / cols;
  const ch = T / rows;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, T, T);
  ctx.clip();
  for (let row = 0; row < rows; row++) {
    const off = ((row + gy) % 2) * (cw * 0.45);
    for (let col = -1; col <= cols; col++) {
      const bx = px + col * cw + off;
      const by = py + row * ch;
      const shade = ((gx + gy + col + row) & 1) === 0 ? 'rgba(255,248,232,0.16)' : 'rgba(92,76,56,0.14)';
      ctx.fillStyle = r() < 0.25 ? 'rgba(130,110,84,0.18)' : shade;
      ctx.fillRect(bx + 1.5, by + 1.5, cw - 3, ch - 3);
      ctx.strokeStyle = 'rgba(58,46,35,0.34)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx + 1, by + 1, cw - 2, ch - 2);
    }
  }
  ctx.restore();
}

/**
 * Vẽ toàn bộ địa hình tĩnh của bản đồ (gọi một lần, lưu vào canvas phụ).
 * `scene` = bảng màu + vật trang trí của màn (V1-SCN); không có thì vẽ như MVP.
 */
export function drawTerrain(ctx: Ctx, g: Grid, seed: number, scene?: SceneDef): void {
  const pal = scene?.palette ?? MVP_PALETTE;
  const isSecret = scene?.levelId === 17;
  const W = g.cols * T;
  const H = g.rows * T;
  const r = rng(seed * 7919 + 13);
  ctx.fillStyle = PAL.paper;
  ctx.fillRect(0, 0, W, H);

  // Lớp nền từng ô
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      ctx.fillStyle = tileFill(g.deco[idx(x, y)], pal, isSecret);
      ctx.fillRect(x * T, y * T, T + 0.5, T + 0.5);
    }
  }

  // Cỏ: ô đất xây có khung luống nhẹ và vài ngọn cỏ
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const d = g.deco[idx(x, y)];
      if (d !== 'grass' && d !== 'tree' && d !== 'bamboo' && d !== 'house') continue;
      const px = x * T;
      const py = y * T;
      if (d === 'grass') {
        ctx.beginPath();
        ctx.roundRect(px + 4, py + 4, T - 8, T - 8, 9);
        ctx.fillStyle = isSecret ? 'rgba(242,227,198,0.1)' : 'rgba(255,250,220,0.22)';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = isSecret ? 'rgba(42,60,34,0.34)' : 'rgba(95,120,50,0.28)';
        ctx.stroke();
      }
      for (let k = 0; k < 4; k++) {
        const gx = px + 8 + r() * (T - 16);
        const gy = py + 10 + r() * (T - 16);
        ctx.beginPath();
        ctx.moveTo(gx - 3, gy);
        ctx.lineTo(gx - 1, gy - 5);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + 0.5, gy - 6);
        ctx.moveTo(gx + 3, gy);
        ctx.lineTo(gx + 2, gy - 4);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = r() < 0.5 ? 'rgba(79,106,42,0.55)' : 'rgba(110,139,61,0.5)';
        ctx.stroke();
      }
      if (r() < 0.15) {
        // hoa dại nhỏ
        const fx = px + 10 + r() * (T - 20);
        const fy = py + 10 + r() * (T - 20);
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = r() < 0.5 ? '#E8C35A' : '#F2F0E6';
        ctx.fill();
      }
    }
  }

  // Ruộng lúa; ruộng khô nứt nẻ (V1-SCN-05) không có cây lúa
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const dd = g.deco[idx(x, y)];
      if (dd === 'dryfield') {
        drawDryFieldTile(ctx, x * T, y * T, r, pal.crack);
        continue;
      }
      if (dd !== 'paddy') continue;
      const px = x * T;
      const py = y * T;
      ctx.fillStyle = 'rgba(95,134,166,0.25)';
      ctx.fillRect(px, py + 40, T, 10);
      for (let row = 0; row < 4; row++) {
        for (let k = 0; k < 5; k++) {
          const sx = px + 7 + k * 12 + (row % 2) * 5;
          const sy = py + 12 + row * 14;
          ctx.beginPath();
          ctx.moveTo(sx - 3, sy - 6);
          ctx.lineTo(sx, sy);
          ctx.lineTo(sx + 3, sy - 6);
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy - 7);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = row % 2 ? '#5D7A2C' : '#6E8B3D';
          ctx.stroke();
        }
      }
    }
  }

  // Nước: sóng và lá sen
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const d = g.deco[idx(x, y)];
      if (!WATERLIKE.has(d)) continue;
      const px = x * T;
      const py = y * T;
      for (let k = 0; k < 3; k++) {
        const wx = px + 8 + r() * 36;
        const wy = py + 12 + k * 18 + r() * 4;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 5, wy - 4, wx + 10, wy);
        ctx.quadraticCurveTo(wx + 15, wy + 4, wx + 20, wy);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(220,235,245,0.55)';
        ctx.stroke();
      }
      if (d === 'water' && r() < (isSecret ? 0.65 : 0.35)) {
        const lx = px + 14 + r() * 36;
        const ly = py + 14 + r() * 36;
        ctx.beginPath();
        ctx.arc(lx, ly, isSecret ? 9 : 8, 0.3, Math.PI * 2 - 0.3);
        ctx.lineTo(lx, ly);
        ctx.closePath();
        ctx.fillStyle = isSecret ? '#4E7D4A' : PAL.green;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = PAL.ink;
        ctx.stroke();
        if (r() < (isSecret ? 0.65 : 0.4)) {
          ctx.beginPath();
          for (let p = 0; p < 5; p++) {
            const a = -Math.PI / 2 + (p - 2) * 0.45;
            ctx.ellipse(lx + 10 + Math.cos(a) * 3, ly - 6 + Math.sin(a) * 3, 2.6, 4.5, a + Math.PI / 2, 0, Math.PI * 2);
          }
          ctx.fillStyle = isSecret ? '#F29EB2' : '#E8A3A8';
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }
  }

  // Đường: vệt bánh xe & sỏi (hoặc lát đá cổ ở Đêm Hội Ngọc Vực)
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const d = g.deco[idx(x, y)];
      if (d !== 'road' && d !== 'gate') continue;
      const px = x * T;
      const py = y * T;
      if (isSecret) {
        drawSecretFlagstoneTile(ctx, px, py, x, y, r);
        continue;
      }
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.ellipse(px + 8 + r() * 48, py + 8 + r() * 48, 1.5 + r() * 2, 1 + r() * 1.5, r() * 3, 0, Math.PI * 2);
        ctx.fillStyle = r() < 0.5 ? 'rgba(140,105,60,0.45)' : 'rgba(250,240,210,0.6)';
        ctx.fill();
      }
    }
  }

  // Sân đình lát gạch
  {
    const sx = g.shrine.x * T;
    const sy = g.shrine.y * T;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, T * 2, T * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(140,110,70,0.45)';
    ctx.lineWidth = 1;
    for (let k = 0; k <= 8; k++) {
      ctx.beginPath();
      ctx.moveTo(sx, sy + k * 16);
      ctx.lineTo(sx + T * 2, sy + k * 16);
      ctx.stroke();
      for (let j = 0; j <= 8; j++) {
        const xx = sx + j * 16 + (k % 2) * 8;
        ctx.beginPath();
        ctx.moveTo(xx, sy + k * 16);
        ctx.lineTo(xx, sy + k * 16 + 16);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (isSecret) {
      // Lan can bát giác chạm khắc bao quanh sân Đình Ngọc Vực
      const cx = sx + T;
      const cy = sy + T;
      const rad = T * 0.96;
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4 + Math.PI / 8;
        const vx = cx + Math.cos(a) * rad;
        const vy = cy + Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.strokeStyle = '#6E6050';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = PAL.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Bờ: đường, nước, ruộng — viền mực lượn tay
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      const d = g.deco[idx(x, y)];
      const px = x * T;
      const py = y * T;
      const sides: [number, number, number, number, number, number][] = [
        [0, -1, px, py, px + T, py],
        [1, 0, px + T, py, px + T, py + T],
        [0, 1, px + T, py + T, px, py + T],
        [-1, 0, px, py + T, px, py],
      ];
      for (const [dx, dy, x1, y1, x2, y2] of sides) {
        const n = decoAt(g, x + dx, y + dy);
        if (ROADLIKE.has(d) && d !== 'bridge') {
          if (n === null || ROADLIKE.has(n)) continue;
          const ix = -dx * 3;
          const iy = -dy * 3;
          ctx.beginPath();
          ctx.moveTo(x1 + ix * 2, y1 + iy * 2);
          ctx.lineTo(x2 + ix * 2, y2 + iy * 2);
          ctx.lineWidth = 6;
          ctx.strokeStyle = 'rgba(190,150,88,0.55)';
          ctx.stroke();
          ctx.beginPath();
          wobble(ctx, x1 + ix * 0.3, y1 + iy * 0.3, x2 + ix * 0.3, y2 + iy * 0.3, r);
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = PAL.ink;
          ctx.stroke();
        } else if (WATERLIKE.has(d)) {
          if (n === null || WATERLIKE.has(n)) continue;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineWidth = 7;
          ctx.strokeStyle = '#B79766';
          ctx.stroke();
          ctx.beginPath();
          wobble(ctx, x1 - dx * 3.5, y1 - dy * 3.5, x2 - dx * 3.5, y2 - dy * 3.5, r);
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = PAL.ink;
          ctx.stroke();
        } else if (d === 'paddy' || d === 'dryfield') {
          if (n === d) continue;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#B99A62';
          ctx.stroke();
          ctx.beginPath();
          wobble(ctx, x1 - dx * 4, y1 - dy * 4, x2 - dx * 4, y2 - dy * 4, r);
          ctx.lineWidth = 2;
          ctx.strokeStyle = PAL.ink;
          ctx.stroke();
        }
      }
    }
  }

  // Cầu gỗ (Màn Ẩn: cầu đá có lan can)
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      if (g.deco[idx(x, y)] !== 'bridge') continue;
      const px = x * T;
      const py = y * T;
      const horiz = decoAt(g, x - 1, y) !== 'water' || decoAt(g, x + 1, y) !== 'water';
      ctx.save();
      if (!horiz) {
        ctx.translate(px + T / 2, py + T / 2);
        ctx.rotate(Math.PI / 2);
        ctx.translate(-(px + T / 2), -(py + T / 2));
      }
      if (isSecret) drawStoneBridgeTile(ctx, px, py, x + y);
      else drawWoodBridgeTile(ctx, px, py);
      ctx.restore();
    }
  }

  // Vật cản nổi (cây, tre, nhà mặc định + trang trí của màn) — vẽ theo thứ tự y
  const decorated = decoratedTiles(scene);
  const floating: { y: number; draw: () => void }[] = [];
  for (let y = 0; y < g.rows; y++) {
    for (let x = 0; x < g.cols; x++) {
      if (decorated.has(idx(x, y))) continue;
      const d = g.deco[idx(x, y)];
      const cx = x * T + T / 2;
      const cy = y * T + T / 2;
      if (d === 'tree') floating.push({ y: (y + 1) * T, draw: () => drawTree(ctx, cx, cy, r, pal) });
      else if (d === 'bamboo') floating.push({ y: (y + 1) * T, draw: () => drawBambooClump(ctx, cx, cy + 4, 0, x * 31 + y * 17, { dark: true, count: 7 }) });
      else if (d === 'house') floating.push({ y: (y + 1) * T, draw: () => drawHouse(ctx, cx, cy, r) });
      else if (d === 'wall') floating.push({ y: (y + 1) * T, draw: () => drawCitadelWall(ctx, x * T, y * T, g, x, y) });
    }
  }
  for (const item of sceneDrawItems(scene)) floating.push({ y: item.y, draw: () => item.draw(ctx) });
  floating.sort((a, b) => a.y - b.y);
  for (const f of floating) f.draw();

  // Vân giấy + viền tối nhẹ
  const tex = paperTexture();
  const pat = ctx.createPattern(tex, 'repeat');
  if (pat) {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
  vg.addColorStop(0, 'rgba(60,40,20,0)');
  vg.addColorStop(1, 'rgba(60,40,20,0.2)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

function drawTree(ctx: Ctx, x: number, y: number, r: () => number, pal: ScenePalette): void {
  groundShadow(ctx, x + 2, y + 18, 24, 8);
  ctx.beginPath();
  ctx.rect(x - 4, y + 2, 8, 16);
  ctx.fillStyle = PAL.wood;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  const blobs: [number, number, number][] = [[-11, -2, 13], [11, -3, 13], [0, -14, 15], [0, 2, 12]];
  const dark = r() < 0.5;
  for (const [bx, by, rr] of blobs) {
    ctx.beginPath();
    ctx.arc(x + bx, y + by, rr, 0, Math.PI * 2);
    ctx.fillStyle = dark ? pal.foliageDark : pal.foliage;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
  for (const [bx, by, rr] of blobs) {
    ctx.beginPath();
    ctx.arc(x + bx - rr * 0.25, y + by - rr * 0.3, rr * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#6E8B3D' : PAL.greenLight;
    ctx.fill();
  }
  // vài quả/hoa
  if (r() < 0.5) {
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x - 12 + r() * 24, y - 18 + r() * 20, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = PAL.red;
      ctx.fill();
    }
  }
}

/** Wooden plank bridge tile, deck running left→right (callers rotate for vertical bridges). */
function drawWoodBridgeTile(ctx: Ctx, px: number, py: number): void {
  groundShadow(ctx, px + T / 2, py + T / 2 + 14, T / 2, 8, 0.25);
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.rect(px + k * 8, py + 8, 8, T - 16);
    ctx.fillStyle = k % 2 ? PAL.woodLight : '#A3703C';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
  for (const yy of [py + 8, py + T - 8]) {
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + T, yy);
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PAL.woodDark;
    ctx.stroke();
  }
}

/** Granite arch bridge tile with carved balustrades, deck running left→right. */
function drawStoneBridgeTile(ctx: Ctx, px: number, py: number, variant: number): void {
  // arch opening seen on the downstream face
  ctx.beginPath();
  ctx.ellipse(px + T / 2, py + T - 6, T * 0.32, 10, 0, Math.PI, 0);
  ctx.fillStyle = 'rgba(10, 18, 34, 0.75)';
  ctx.fill();
  groundShadow(ctx, px + T / 2, py + T - 2, T / 2, 6, 0.3);
  // deck of granite slabs
  ctx.beginPath();
  ctx.rect(px, py + 9, T, T - 18);
  ctx.fillStyle = PAL.stoneLight;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = PAL.stoneDark;
  const slab = T / 4;
  for (let k = 1; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(px + k * slab, py + 10);
    ctx.lineTo(px + k * slab, py + T - 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(px + ((variant % 2) + 0.5) * slab, py + T / 2);
  ctx.lineTo(px + ((variant % 2) + 1.5) * slab, py + T / 2);
  ctx.stroke();
  // balustrades: rail + posts with lotus-bud finials on both edges
  for (const ry of [py + 7, py + T - 9]) {
    ctx.beginPath();
    ctx.rect(px, ry - 2, T, 5);
    ctx.fillStyle = PAL.stone;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    for (const k of [0, 0.5, 1]) {
      const kx = px + k * T + (k === 0 ? 4 : k === 1 ? -4 : 0);
      ctx.beginPath();
      ctx.rect(kx - 3, ry - 7, 6, 9);
      ctx.fillStyle = PAL.stoneLight;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(kx, ry - 8.5, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#E8B230';
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.lineWidth = 1.8;
    }
  }
}

/** Vermilion citadel wall tile with a gold-capped crenellated top; neighbouring wall tiles merge seamlessly. */
function drawCitadelWall(ctx: Ctx, px: number, py: number, g: Grid, gx: number, gy: number): void {
  const top = py + 10;
  ctx.beginPath();
  ctx.rect(px, top, T, T - 10);
  ctx.fillStyle = '#B5392B';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  // brick courses
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(42, 31, 23, 0.55)';
  for (let k = 1; k < 4; k++) {
    const yy = top + (k * (T - 10)) / 4;
    ctx.beginPath();
    ctx.moveTo(px, yy);
    ctx.lineTo(px + T, yy);
    ctx.stroke();
    const off = (k + gx + gy) % 2 ? T / 3 : (2 * T) / 3;
    ctx.beginPath();
    ctx.moveTo(px + off, yy - (T - 10) / 4);
    ctx.lineTo(px + off, yy);
    ctx.stroke();
  }
  // crenellations
  const merlons = 3;
  const mw = T / merlons - 6;
  for (let m = 0; m < merlons; m++) {
    const mx = px + 3 + m * (T / merlons);
    ctx.beginPath();
    ctx.rect(mx, py, mw, 12);
    ctx.fillStyle = '#C9473A';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
  // gold coping line
  ctx.beginPath();
  ctx.moveTo(px, top);
  ctx.lineTo(px + T, top);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#E8B230';
  ctx.stroke();
  // hanging lantern on wall tiles facing open ground to the south
  if (inBounds(gx, gy + 1) && g.deco[idx(gx, gy + 1)] !== 'wall' && (gx + gy) % 3 === 0) {
    ctx.beginPath();
    ctx.ellipse(px + T / 2, py + T - 14, 5, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F3CB6B';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
}

function drawHouse(ctx: Ctx, x: number, y: number, r: () => number): void {
  groundShadow(ctx, x, y + 20, 28, 8);
  ctx.beginPath();
  ctx.rect(x - 22, y - 2, 44, 20);
  ctx.fillStyle = '#C9A26B';
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(x - 5, y + 4, 10, 14);
  ctx.fillStyle = '#4A3322';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.rect(x + 10, y + 3, 8, 7);
  ctx.fillStyle = '#E3A72F';
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 2);
  ctx.lineTo(x + 30, y + 2);
  ctx.lineTo(x + 18, y - 24);
  ctx.lineTo(x - 18, y - 24);
  ctx.closePath();
  ctx.fillStyle = PAL.thatch;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = PAL.thatchDark;
  ctx.lineWidth = 1;
  for (let k = -32; k <= 32; k += 5) {
    ctx.beginPath();
    ctx.moveTo(x + k * 0.6, y - 24);
    ctx.lineTo(x + k, y + 3);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x - 19, y - 24);
  ctx.lineTo(x + 19, y - 24);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
  if (r() < 0.6) {
    // đống rơm
    ctx.beginPath();
    ctx.ellipse(x + 24, y + 16, 9, 7, 0, Math.PI, 0);
    ctx.lineTo(x + 33, y + 18);
    ctx.lineTo(x + 15, y + 18);
    ctx.closePath();
    ctx.fillStyle = PAL.goldLight;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
  }
}
