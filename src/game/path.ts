import { GAME } from '../data/config';
import { Grid, isWalkable, neighbors } from './grid';

const N = GAME.cols * GAME.rows;
const nb: number[] = [];

export interface WallInfo {
  /** máu hiện tại theo chỉ số ô; undefined = không có luỹ */
  hpAt(i: number): number | undefined;
}

export interface Mover {
  speed: number;
  breakRate: number;
  /** quái luồn qua luỹ: chi phí cố định của ô luỹ còn máu (Rắn độc = 2) */
  wallCost?: number;
  /** quái lội nước (Tôm binh): chi phí bước qua ô Nước `W` */
  waterCost?: number;
}

/** Kiểm tra ô i có đi qua được bởi loại quái m không (Tôm binh lội được qua ô Nước `W`). */
export function isWalkableFor(g: Grid, m: Mover, i: number): boolean {
  if (isWalkable(g, i)) return true;
  return m.waterCost !== undefined && g.deco[i] === 'water';
}

/** Chi phí bước vào ô i (theo quy tắc tìm đường trong requirement). */
export function enterCost(g: Grid, walls: WallInfo, m: Mover, i: number): number {
  if (!isWalkable(g, i)) {
    if (m.waterCost !== undefined && g.deco[i] === 'water') return m.waterCost;
    return Infinity;
  }
  const hp = walls.hpAt(i);
  if (hp === undefined) return 1;
  if (m.wallCost !== undefined) return m.wallCost;
  if (m.breakRate <= 0) return Infinity;
  // +1e-3: bằng chi phí thì ưu tiên đường không phá luỹ
  return 1 + (hp / m.breakRate) * m.speed + 1e-3;
}

/** Trường chi phí còn lại tới đình cho một loại quái (Dijkstra ngược từ đình). */
export function costField(g: Grid, walls: WallInfo, m: Mover): Float64Array {
  const dist = new Float64Array(N).fill(Infinity);
  const heap = new MinHeap();
  for (const s of g.shrineTiles) {
    dist[s] = 0;
    heap.push(s, 0);
  }
  while (heap.size > 0) {
    const [v, d] = heap.pop();
    if (d > dist[v]) continue;
    const c = enterCost(g, walls, m, v);
    if (!isFinite(c)) continue;
    for (const u of neighbors(v, nb)) {
      if (!isWalkableFor(g, m, u)) continue;
      const nd = d + c;
      if (nd < dist[u]) {
        dist[u] = nd;
        heap.push(u, nd);
      }
    }
  }
  return dist;
}

/** Số bước tới đình, bỏ qua luỹ (dùng để xếp ưu tiên mục tiêu; allowWater = true cho quái lội nước). */
export function stepField(g: Grid, allowWater = false): Float64Array {
  const dist = new Float64Array(N).fill(Infinity);
  const q: number[] = [];
  for (const s of g.shrineTiles) {
    dist[s] = 0;
    q.push(s);
  }
  for (let h = 0; h < q.length; h++) {
    const v = q[h];
    for (const u of neighbors(v, nb)) {
      const ok = isWalkable(g, u) || (allowWater && g.deco[u] === 'water');
      if (!ok || dist[u] !== Infinity) continue;
      dist[u] = dist[v] + 1;
      q.push(u);
    }
  }
  return dist;
}

/** Ô kế tiếp tốt nhất từ ô i; -1 nếu không có. */
export function bestNext(g: Grid, walls: WallInfo, m: Mover, field: Float64Array, i: number): number {
  let best = -1;
  let bestCost = Infinity;
  for (const u of neighbors(i, nb)) {
    const c = enterCost(g, walls, m, u);
    if (!isFinite(c)) continue;
    const total = c + field[u];
    if (total < bestCost - 1e-9) {
      bestCost = total;
      best = u;
    }
  }
  return best;
}

/** Lần theo trường chi phí để ra danh sách ô (xem trước đường đi). */
export function tracePath(g: Grid, walls: WallInfo, m: Mover, field: Float64Array, start: number): number[] {
  const path = [start];
  let cur = start;
  const seen = new Set<number>([start]);
  while (g.kind[cur] !== 'shrine') {
    const nx = bestNext(g, walls, m, field, cur);
    if (nx < 0 || seen.has(nx)) break;
    path.push(nx);
    seen.add(nx);
    cur = nx;
  }
  return path;
}

/** BFS coi mọi luỹ là tường: mọi cửa rừng còn lối tới đình? (TB-19) */
export function allGatesConnected(g: Grid, isWall: (i: number) => boolean): boolean {
  for (const gate of g.gates) {
    const start = gate.y * GAME.cols + gate.x;
    const seen = new Uint8Array(N);
    const q = [start];
    seen[start] = 1;
    let ok = false;
    for (let h = 0; h < q.length && !ok; h++) {
      const v = q[h];
      if (g.kind[v] === 'shrine') {
        ok = true;
        break;
      }
      for (const u of neighbors(v, nb)) {
        if (seen[u] || !isWalkable(g, u) || isWall(u)) continue;
        seen[u] = 1;
        q.push(u);
      }
    }
    if (!ok) return false;
  }
  return true;
}

class MinHeap {
  private ids: number[] = [];
  private keys: number[] = [];
  get size(): number {
    return this.ids.length;
  }
  push(id: number, key: number): void {
    const ids = this.ids;
    const keys = this.keys;
    ids.push(id);
    keys.push(key);
    let i = ids.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (keys[p] <= keys[i]) break;
      [ids[p], ids[i]] = [ids[i], ids[p]];
      [keys[p], keys[i]] = [keys[i], keys[p]];
      i = p;
    }
  }
  pop(): [number, number] {
    const ids = this.ids;
    const keys = this.keys;
    const top: [number, number] = [ids[0], keys[0]];
    const lastId = ids.pop()!;
    const lastKey = keys.pop()!;
    if (ids.length > 0) {
      ids[0] = lastId;
      keys[0] = lastKey;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < ids.length && keys[l] < keys[m]) m = l;
        if (r < ids.length && keys[r] < keys[m]) m = r;
        if (m === i) break;
        [ids[m], ids[i]] = [ids[i], ids[m]];
        [keys[m], keys[i]] = [keys[i], keys[m]];
        i = m;
      }
    }
    return top;
  }
}
