import { ALL_ENEMY_KINDS, ENEMIES, EnemyKind } from '../data/enemies';
import { WALL } from '../data/towers';
import type { BattleContext } from './battle-context';
import { idx, tx, ty } from './grid';
import { WallInfo, bestNext, costField, stepField, tracePath } from './path';
import type { Enemy } from './types';

/** mọi loại quái đều đi theo đường (kể cả quái bay — chỉ khác hình dáng và luật bẫy/tháp) */
const PATH_KINDS: readonly EnemyKind[] = ALL_ENEMY_KINDS;

/**
 * Tìm đường cho quái: giữ trường chi phí của từng loại quái, chọn ô kế tiếp, tính lại khi luỹ đổi,
 * và xem trước đường đi (dùng cho UI/bot). Không biết gì về việc vẽ hay chiến đấu.
 */
export class Navigator {
  /** số bước tới đình, bỏ qua luỹ — dùng xếp ưu tiên mục tiêu */
  readonly steps: Float64Array;
  private readonly waterSteps: Float64Array;
  private readonly fields = new Map<EnemyKind, Float64Array>();

  constructor(private readonly ctx: BattleContext) {
    this.steps = stepField(ctx.grid, false);
    this.waterSteps = stepField(ctx.grid, true);
    this.recomputeFields();
  }

  private recomputeFields(): void {
    for (const k of PATH_KINDS) this.fields.set(k, costField(this.ctx.grid, this.ctx.walls, ENEMIES[k]));
  }

  /** Luỹ vừa đặt/bán/đổ: tính lại trường chi phí và để quái đang đi cân nhắc quay đầu. */
  onWallsChanged(): void {
    this.recomputeFields();
    for (const e of this.ctx.enemies) {
      if (e.dead) continue;
      if (e.state === 'pushed' || e.stunT > 0) continue; // tính lại đường sau khi hết choáng
      const f = this.fields.get(e.kind)!;
      if (e.state === 'break') {
        e.state = 'move';
        e.to = e.from;
        e.t = 0;
        this.chooseNext(e);
      } else if (e.to !== e.from && e.t > 0) {
        const cont = 1 - e.t + f[e.to];
        const back = e.t + f[e.from];
        if (back < cont - 1e-6) {
          const a = e.from;
          e.from = e.to;
          e.to = a;
          e.t = 1 - e.t;
          e.entered = e.t >= 0.5;
          e.charging = false;
          e.straightCount = 0;
          e.dirX = tx(e.to) - tx(e.from);
          e.dirY = ty(e.to) - ty(e.from);
        }
      }
    }
    this.ctx.emit({ type: 'wallsChanged' });
  }

  /**
   * Đường đi dự kiến từ mỗi cửa rừng (theo Chuột đồng — quái đất phổ biến nhất).
   * @param extraWall   giả định có thêm một luỹ đầy máu ở ô này (xem trước khi đặt)
   * @param removedWall giả định ô luỹ này đã bị bán/gỡ (xem trước khi bán)
   */
  previewPaths(extraWall = -1, removedWall = -1): number[][] {
    const { grid, walls } = this.ctx;
    const hypothetical = extraWall >= 0 || removedWall >= 0;
    const useWalls: WallInfo = !hypothetical ? walls : {
      hpAt: (i) => {
        if (i === extraWall) return WALL.hp;
        if (i === removedWall) return undefined;
        return walls.hpAt(i);
      },
    };
    const m = ENEMIES.rat;
    const field = !hypothetical ? this.fields.get('rat')! : costField(grid, useWalls, m);
    return grid.gates.map((g) => tracePath(grid, useWalls, m, field, idx(g.x, g.y)));
  }

  /** Chọn ô kế tiếp cho quái; gặp luỹ mà phải phá thì chuyển sang trạng thái `break`. */
  chooseNext(e: Enemy): void {
    const { grid, walls, structAt } = this.ctx;
    const f = this.fields.get(e.kind)!;
    const n = bestNext(grid, walls, e.def, f, e.from);
    e.t = 0;
    e.entered = true;
    if (n < 0) {
      e.to = e.from;
      return;
    }
    const s = structAt[n];
    if (s && s.kind === 'wall' && e.def.wallCost === undefined) {
      e.state = 'break';
      e.wall = n;
      e.to = e.from;
      e.angle = Math.atan2(ty(n) - ty(e.from), tx(n) - tx(e.from));
      return;
    }
    e.state = 'move';
    e.to = n;
    e.entered = false;
  }

  /** Quãng đường còn lại tới đình — nhỏ hơn = đã đi xa hơn (TB-14). */
  remaining(e: Enemy): number {
    const st = e.def.waterCost !== undefined ? this.waterSteps : this.steps;
    if (e.state !== 'move' || e.to === e.from) return st[e.from];
    return st[e.to] + (1 - e.t);
  }
}
