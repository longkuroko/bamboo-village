import { SPAWN_GAP } from '../data/config';
import { ENEMIES, EnemyKind } from '../data/enemies';
import type { WaveGroup } from '../data/levels';

/** Một lệnh xuất quái: loại quái, thời điểm (giây kể từ đầu đợt) và cửa rừng. */
export interface SpawnOrder {
  kind: EnemyKind;
  at: number;
  gate: number;
  hpScale?: number;
}

const DT_EPS = 1e-9;
/** Khoảng lặng trước khi Boss xuất hiện sau nhóm quái thường để Boss đi sau hẳn đội hình. */
export const BOSS_ENTRANCE_GAP_SEC = 2.5;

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

  /**
   * Lập hàng đợi cho một đợt: mọi quái thường xuất trước, sau đó nghỉ một nhịp rồi mới xuất Boss
   * để Boss luôn đi sau các quái khác (áp dụng chung cho mọi màn có Boss).
   */
  begin(def: readonly WaveGroup[], gateCount: number, activeGates?: readonly number[]): void {
    this.clock = 0;
    this.queue.length = 0;
    const regular = def.filter((g) => !ENEMIES[g.kind].isBoss);
    const bosses = def.filter((g) => !!ENEMIES[g.kind].isBoss);
    const pool = activeGates && activeGates.length > 0
      ? activeGates.filter((g) => g >= 0 && g < gateCount)
      : null;
    let at = 0;
    let n = 0;
    const pushGroup = (group: WaveGroup): void => {
      for (let i = 0; i < group.count; i++) {
        const gate = pool && pool.length > 0 ? pool[n % pool.length] : n % gateCount;
        this.queue.push({ kind: group.kind, at, gate, hpScale: group.hpScale });
        at += SPAWN_GAP[group.kind] ?? 1;
        n++;
      }
    };
    for (const group of regular) pushGroup(group);
    if (regular.length > 0 && bosses.length > 0) at += BOSS_ENTRANCE_GAP_SEC;
    for (const group of bosses) pushGroup(group);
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
