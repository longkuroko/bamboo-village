import { GAME } from '../data/config';

export type TileKind = 'build' | 'road' | 'block' | 'gate' | 'shrine';
export type Deco = 'grass' | 'road' | 'bridge' | 'gate' | 'shrine' | 'tree' | 'bamboo' | 'water' | 'paddy' | 'house' | 'dryfield' | 'statue' | 'wall';

export interface Pt {
  x: number;
  y: number;
}

export interface Grid {
  cols: number;
  rows: number;
  kind: TileKind[];
  deco: Deco[];
  gates: Pt[];
  shrineTiles: number[];
  /** góc trên-trái của đình */
  shrine: Pt;
  /** tâm đình (toạ độ ô, số thực) */
  shrineCenter: Pt;
}

export const idx = (x: number, y: number): number => y * GAME.cols + x;
export const tx = (i: number): number => i % GAME.cols;
export const ty = (i: number): number => Math.floor(i / GAME.cols);
export const inBounds = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < GAME.cols && y < GAME.rows;

export function parseMap(map: string[]): Grid {
  const cols = GAME.cols;
  const rows = GAME.rows;
  if (map.length !== rows) throw new Error(`Bản đồ phải có ${rows} hàng`);
  const kind: TileKind[] = [];
  const deco: Deco[] = [];
  const gates: Pt[] = [];
  const shrineTiles: number[] = [];
  for (let y = 0; y < rows; y++) {
    const row = map[y];
    if (row.length !== cols) throw new Error(`Hàng ${y} phải có ${cols} ô`);
    for (let x = 0; x < cols; x++) {
      const c = row[x];
      switch (c) {
        case '.': kind.push('build'); deco.push('grass'); break;
        case '#': kind.push('road'); deco.push('road'); break;
        case '=': kind.push('road'); deco.push('bridge'); break;
        case 'G': kind.push('gate'); deco.push('gate'); gates.push({ x, y }); break;
        case 'D': kind.push('shrine'); deco.push('shrine'); shrineTiles.push(idx(x, y)); break;
        case 'T': kind.push('block'); deco.push('tree'); break;
        case 'B': kind.push('block'); deco.push('bamboo'); break;
        case 'W': kind.push('block'); deco.push('water'); break;
        case 'R': kind.push('block'); deco.push('paddy'); break;
        case 'H': kind.push('block'); deco.push('house'); break;
        case 'K': kind.push('block'); deco.push('dryfield'); break;
        case 'S': kind.push('block'); deco.push('statue'); break;
        case 'X': kind.push('block'); deco.push('wall'); break;
        default: throw new Error(`Ký hiệu bản đồ lạ: ${c}`);
      }
    }
  }
  const sx = Math.min(...shrineTiles.map(tx));
  const sy = Math.min(...shrineTiles.map(ty));
  return {
    cols, rows, kind, deco, gates, shrineTiles,
    shrine: { x: sx, y: sy },
    shrineCenter: { x: sx + 1, y: sy + 1 },
  };
}

export function isWalkable(g: Grid, i: number): boolean {
  const k = g.kind[i];
  return k === 'road' || k === 'gate' || k === 'shrine';
}

const DIRS: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function neighbors(i: number, out: number[]): number[] {
  out.length = 0;
  const x = tx(i);
  const y = ty(i);
  for (const [dx, dy] of DIRS) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(nx, ny)) out.push(idx(nx, ny));
  }
  return out;
}
