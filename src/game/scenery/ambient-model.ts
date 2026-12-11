/**
 * Vật động của cảnh (V1-SCN-09) — mô hình thuần: từ (thời gian THỰC, ban đêm, mức hiệu ứng) tính ra danh sách
 * vật cần vẽ. Không giữ trạng thái, không đọc trận (logic game không biết cảnh tồn tại), nên tua x2 không làm nhanh
 * và kết quả mô phỏng không đổi. Phần vẽ ở `ambient-draw.ts`.
 */
import { GAME } from '../../data/config';
import { AmbientKind, SceneDef } from '../../data/scenes';
import { Grid, idx } from '../grid';
import { decoratedTiles } from './scene-painter';

const T = GAME.tile;
const MAP_W = GAME.cols * T;
const MAP_H = GAME.rows * T;

/** Trần số vật động cảnh quan cùng lúc ở mức Bình thường (V1-SCN-09 [GĐ]). */
export const AMBIENT_CAP = 60;
/** Tỉ lệ số vật còn lại khi "Giảm hiệu ứng" (Bảng E). */
export const REDUCED_AMBIENT_SCALE = 0.4;
/** Bóng mây/sương mờ đục tối đa (V1-SCN-09). */
export const MAX_SHADE_ALPHA = 0.3;
/** Vật bay ngang qua đường không lớn hơn 0.4 ô (V1-SCN-09). */
export const MAX_FLYER_SIZE = 0.4 * T;

export interface AmbientSprite {
  kind: AmbientKind;
  layer: 'ground' | 'high';
  x: number;
  y: number;
  /** kích thước (px): đường kính ngoài của vật */
  size: number;
  alpha: number;
  /** góc quay / hướng (rad) */
  angle: number;
  /** pha dùng cho dáng (vỗ cánh, lắc) */
  phase: number;
}

/** Một nguồn vật động: `count(reduced)` vật, mỗi vật tính từ chỉ số i. */
interface Emitter {
  count: (reduced: boolean) => number;
  at: (i: number, rt: number, night: number) => AmbientSprite | null;
}

const scaled = (n: number, reduced: boolean): number => (reduced ? Math.max(1, Math.round(n * REDUCED_AMBIENT_SCALE)) : n);
const wrap = (v: number, period: number): number => ((v % period) + period) % period;

/** Cò: hình vẽ rộng ~35/22 kích thước danh nghĩa → tổng chiều dài vẫn ≤ 0.4 ô. */
export const STORK_SIZE = 16;
export const STORK_EXTENT_RATIO = 35 / 22;

const stork: Emitter = {
  count: (r) => scaled(3, r),
  at: (i, rt, night) => {
    const speed = 54 + i * 11;
    const span = MAP_W + 160;
    const x = wrap(rt * speed + i * 470, span) - 80;
    return {
      kind: 'stork', layer: 'high', x, y: 60 + i * 74 + Math.sin(rt * 0.7 + i) * 8, size: STORK_SIZE,
      alpha: 1 - Math.min(1, night * 2), angle: 0, phase: rt * 5 + i,
    };
  },
};

const cloud: Emitter = {
  count: (r) => scaled(2, r),
  at: (i, rt) => ({
    kind: 'cloud', layer: 'ground', x: wrap(rt * (9 + i * 3) + i * 700, MAP_W + 600) - 300, y: 150 + i * 330,
    size: 300, alpha: 0.12, angle: 0, phase: i,
  }),
};

const dust: Emitter = {
  count: (r) => scaled(2, r),
  at: (i, rt) => ({
    kind: 'dust', layer: 'ground', x: wrap(rt * (22 + i * 6) + i * 610, MAP_W + 80) - 40, y: 250 + i * 200 + Math.sin(rt * 0.5 + i) * 30,
    size: 0.36 * T, alpha: 0.7, angle: rt * 4 + i, phase: i,
  }),
};

const dryLeaf: Emitter = {
  count: (r) => scaled(6, r),
  at: (i, rt) => ({
    kind: 'dryLeaf', layer: 'high', x: wrap(rt * (38 + i * 5) + i * 230, MAP_W + 60) - 30, y: 90 + i * 110 + Math.sin(rt * 1.4 + i * 2) * 26,
    size: 9, alpha: 1, angle: rt * 2.2 + i, phase: i,
  }),
};

/** Lá đa rơi từ tán cây đa (Màn 4): chu kỳ 9–13 s, trôi nhẹ sang trái và lắc. */
const banyanLeaf: Emitter = {
  count: (r) => scaled(6, r),
  at: (i, rt) => {
    const period = 9 + (i % 3) * 2;
    const t = wrap(rt + i * 1.7, period) / period;
    return {
      kind: 'banyanLeaf', layer: 'high', x: 1110 + (i % 3) * 52 - t * 70 + Math.sin(t * 9 + i) * 14, y: 80 + t * 400,
      size: 8, alpha: t > 0.85 ? (1 - t) / 0.15 : 1, angle: Math.sin(t * 9 + i) * 0.9 + i, phase: i,
    };
  },
};

/** Gợn nước lan rộng rồi mờ dần trên các ô nước còn trống (không có vật trang trí). */
function rippleEmitter(tiles: readonly number[]): Emitter {
  const n = Math.min(8, tiles.length);
  return {
    count: (r) => (tiles.length ? scaled(n, r) : 0),
    at: (i, rt) => {
      const tile = tiles[(i * 5) % tiles.length];
      const t = wrap(rt * 0.45 + i * 0.31, 1);
      return {
        kind: 'ripple', layer: 'ground', x: (tile % GAME.cols) * T + 14 + ((i * 23) % 36), y: Math.floor(tile / GAME.cols) * T + 14 + ((i * 17) % 36),
        size: 8 + t * 22, alpha: 0.6 * (1 - t), angle: 0, phase: i,
      };
    },
  };
}

/** Vịt bơi qua lại dọc các đoạn nước trống ≥ 2 ô liền nhau theo cột. */
function duckEmitter(lanes: readonly { x: number; y0: number; y1: number }[]): Emitter {
  return {
    count: (r) => (lanes.length ? scaled(Math.min(2, lanes.length), r) : 0),
    at: (i, rt) => {
      const lane = lanes[i % lanes.length];
      const len = lane.y1 - lane.y0;
      const u = wrap(rt * 13 + i * 40, len * 2);
      const down = u < len;
      return {
        kind: 'duck', layer: 'ground', x: lane.x + Math.sin(rt * 1.3 + i) * 6, y: lane.y0 + (down ? u : len * 2 - u),
        size: 0.3 * T, alpha: 1, angle: down ? Math.PI / 2 : -Math.PI / 2, phase: rt * 3 + i,
      };
    },
  };
}

/** Các ô nước còn trống: loại nước (không phải cầu) và không có vật trang trí chiếm. */
function freeWaterTiles(grid: Grid, scene: SceneDef): number[] {
  const taken = decoratedTiles(scene);
  const out: number[] = [];
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) if (grid.deco[idx(x, y)] === 'water' && !taken.has(idx(x, y))) out.push(idx(x, y));
  }
  return out;
}

function duckLanes(tiles: readonly number[]): { x: number; y0: number; y1: number }[] {
  const free = new Set(tiles);
  const lanes: { x: number; y0: number; y1: number }[] = [];
  for (let x = 0; x < GAME.cols; x++) {
    let y = 0;
    while (y < GAME.rows) {
      if (!free.has(idx(x, y))) { y++; continue; }
      let end = y;
      while (end + 1 < GAME.rows && free.has(idx(x, end + 1))) end++;
      if (end - y >= 2) lanes.push({ x: x * T + T / 2, y0: y * T + T / 2, y1: end * T + T / 2 });
      y = end + 1;
    }
  }
  return lanes;
}

export class AmbientField {
  private readonly emitters: Emitter[];

  constructor(emitters: Emitter[]) {
    this.emitters = emitters;
  }

  /** Số vật đang hiện (cho bộ đếm debug và trần). */
  count(reduced: boolean): number {
    return this.emitters.reduce((n, e) => n + e.count(reduced), 0);
  }

  sample(rt: number, night: number, reduced: boolean): AmbientSprite[] {
    const out: AmbientSprite[] = [];
    for (const e of this.emitters) {
      const n = e.count(reduced);
      for (let i = 0; i < n; i++) {
        const s = e.at(i, rt, night);
        if (s && s.alpha > 0.01) out.push(s);
      }
    }
    return out;
  }
}

export function buildAmbientField(scene: SceneDef, grid: Grid): AmbientField {
  const water = scene.ambient.some((k) => k === 'ripple' || k === 'duck') ? freeWaterTiles(grid, scene) : [];
  const make: Record<AmbientKind, () => Emitter> = {
    stork: () => stork, cloud: () => cloud, dust: () => dust, dryLeaf: () => dryLeaf, banyanLeaf: () => banyanLeaf,
    ripple: () => rippleEmitter(water), duck: () => duckEmitter(duckLanes(water)),
  };
  return new AmbientField(scene.ambient.map((k) => make[k]()));
}

export const AMBIENT_MAP_SIZE = { w: MAP_W, h: MAP_H } as const;
