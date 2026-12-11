import { SPAWN_GAP } from '../data/config';
import type { EnemyKind } from '../data/enemies';
import type { WaveGroup } from '../data/levels';

/** Một lệnh xuất quái: loại quái, thời điểm (giây kể từ đầu đợt) và cửa rừng. */
export interface SpawnOrder {
  kind: EnemyKind;
  at: number;
  gate: number;
}

const DT_EPS = 1e-9;

/**
 * Hàng đợi xuất quái của đợt đang chạy (cộng hàng đợi debug). Chỉ lo thời điểm — việc tạo quái thật
 * do nơi gọi làm với các lệnh đến hạn mà `takeDue` / `takeDebugDue` trả về.
 */
export class WaveSpawner {
  private queue: SpawnOrder[] = [];
  private readonly debugOrders: SpawnOrder[] = [];
  private clock = 0;

  /** Hàng đợi debug (Vitest có thể đẩy lệnh trực tiếp). */
  get debugQueue(): SpawnOrder[] {
    return this.debugOrders;
  }

  /** Còn quái của đợt chưa xuất? */
  get pending(): boolean {
    return this.queue.length > 0;
  }

  /** Lập hàng đợi cho một đợt: các nhóm nối tiếp nhau, chia luân phiên các cửa rừng. */
  begin(def: readonly WaveGroup[], gateCount: number): void {
    this.clock = 0;
    this.queue.length = 0;
    let at = 0;
    let n = 0;
    for (const group of def) {
      for (let i = 0; i < group.count; i++) {
        this.queue.push({ kind: group.kind, at, gate: n % gateCount });
        at += SPAWN_GAP[group.kind] ?? 1;
        n++;
      }
    }
  }

  /** Tiến đồng hồ đợt và trả các lệnh đã đến hạn (theo thứ tự). */
  takeDue(dt: number): SpawnOrder[] {
    const due: SpawnOrder[] = [];
    if (!this.queue.length) return due;
    this.clock += dt;
    while (this.queue.length && this.queue[0].at <= this.clock + DT_EPS) due.push(this.queue.shift()!);
    return due;
  }

  /** Sinh n quái loại kind luân phiên các cửa rừng (debug / Vitest). */
  queueDebug(kind: EnemyKind, n: number, gap: number): void {
    for (let k = 0; k < n; k++) this.debugOrders.push({ kind, at: k * gap, gate: k });
  }

  clearDebug(): void {
    this.debugOrders.length = 0;
  }

  takeDebugDue(dt: number): SpawnOrder[] {
    const due: SpawnOrder[] = [];
    if (!this.debugOrders.length) return due;
    for (const q of this.debugOrders) q.at -= dt;
    while (this.debugOrders.length && this.debugOrders[0].at <= 0) due.push(this.debugOrders.shift()!);
    return due;
  }
}
