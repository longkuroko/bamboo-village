import { GAME } from '../data/config';
import {
  BuildKind, NET, SPIKE, TOWERS, WALL, buildCost, isBuildEnabled, isRegion2Build, isRegion3Build, isRegion4Build, isTowerKind,
} from '../data/towers';
import type { BattleContext } from './battle-context';
import { idx } from './grid';
import { allGatesConnected } from './path';
import type { PlaceCheck, Structure } from './types';

export type StructureLifecycle = (event: 'placed' | 'upgraded' | 'removed', s: Structure) => void;

/** Xây dựng: kiểm tra ô, đặt/nâng cấp/bán/gỡ công trình và luỹ bị phá. Không biết cách quái di chuyển. */
export class BuildingSystem {
  /**
   * @param onWallsChanged gọi mỗi khi tập luỹ đổi (đặt, bán, đổ) để tìm đường tính lại
   * @param onStructureChange thông báo đặt/nâng/gỡ công trình cho hệ thống phụ (như Dân quân Điếm canh)
   */
  constructor(
    private readonly ctx: BattleContext,
    private readonly onWallsChanged: () => void,
    private readonly onStructureChange?: StructureLifecycle,
  ) {}

  private isOver(): boolean {
    return this.ctx.phase === 'won' || this.ctx.phase === 'lost';
  }

  checkPlace(kind: BuildKind, x: number, y: number, ignoreCost = false): PlaceCheck {
    if (this.isOver()) return { ok: false };
    if (x < 0 || y < 0 || x >= GAME.cols || y >= GAME.rows) return { ok: false };
    const i = idx(x, y);
    const k = this.ctx.grid.kind[i];
    if (this.ctx.structAt[i]) return { ok: false, reason: 'Ô này đã có công trình' };
    if (!isBuildEnabled(kind)) return { ok: false, reason: 'Công trình này chưa mở trong phiên bản hiện tại' };
    if (isRegion2Build(kind) && !this.ctx.hasEconomy) return { ok: false, reason: 'Mở khoá từ Vùng 2 (Núi rừng)' };
    if (isRegion3Build(kind) && this.ctx.level.region < 3) return { ok: false, reason: 'Mở khoá từ Vùng 3 (Sông nước)' };
    if (isRegion4Build(kind) && this.ctx.level.region < 4) return { ok: false, reason: 'Mở khoá từ Vùng 4 (Đình làng cổ)' };
    if (isTowerKind(kind)) {
      if (k !== 'build') return { ok: false, reason: 'Tháp chỉ đặt trên ô Đất xây' };
    } else {
      if (k !== 'road') return { ok: false, reason: 'Bẫy và luỹ chỉ đặt trên ô Đường' };
    }
    if (kind === 'wall') {
      if (this.tileHasEnemy(i)) return { ok: false, reason: 'Không đặt luỹ lên ô đang có quái' };
      const ok = allGatesConnected(this.ctx.grid, (j) => j === i || this.ctx.structAt[j]?.kind === 'wall');
      if (!ok) return { ok: false, reason: 'Phải chừa ít nhất một lối về đình' };
    }
    if (!ignoreCost && this.ctx.bamboo < buildCost(kind)) return { ok: false, reason: 'Không đủ tre' };
    return { ok: true };
  }

  private tileHasEnemy(i: number): boolean {
    for (const e of this.ctx.enemies) {
      if (e.dead) continue;
      if (e.from === i) return true;
      if (e.to === i && e.t > 0) return true;
    }
    return false;
  }

  place(kind: BuildKind, x: number, y: number): PlaceCheck {
    const chk = this.checkPlace(kind, x, y);
    if (!chk.ok) return chk;
    const i = idx(x, y);
    const cost = buildCost(kind);
    this.ctx.bamboo -= cost;
    const s: Structure = {
      id: this.ctx.allocId(), kind, i, x, y, level: 1, spent: cost, cd: 0, angle: Math.PI / 2,
      fireT: 10, hp: 0, maxHp: 0, durability: 0, hitT: 10, drumBuff: 0, disabledT: 0, bornT: 0, beatT: Math.random(),
    };
    const bl = this.ctx.blessings;
    if (kind === 'wall') {
      s.hp = s.maxHp = Math.round(WALL.hp * bl.wallHpMul);
    } else if (kind === 'spike') {
      s.durability = SPIKE.durability + bl.trapBonusDurability;
    } else if (kind === 'net') {
      s.durability = NET.durability + bl.trapBonusDurability;
    }
    this.ctx.structures.push(s);
    this.ctx.structAt[i] = s;
    this.ctx.fx.dust(x + 0.5, y + 0.6, 8, '#C9A877', 0.5);
    if (kind === 'wall') {
      this.ctx.fx.leaves(x + 0.5, y + 0.4, 6);
      this.onWallsChanged();
    }
    this.onStructureChange?.('placed', s);
    this.ctx.emit({ type: 'build', kind });
    return { ok: true };
  }

  /** Dựng lại 1 ô Luỹ tre miễn phí trên ô trống (Kim Quy vá luỹ; spent = 0 để không cày tre khi bán). */
  placeFreeWall(i: number, x: number, y: number): boolean {
    if (!this.checkPlace('wall', x, y, true).ok) return false;
    const s: Structure = {
      id: this.ctx.allocId(), kind: 'wall', i, x, y, level: 1, spent: 0, cd: 0, angle: Math.PI / 2,
      fireT: 10, hp: 0, maxHp: 0, durability: 0, hitT: 10, drumBuff: 0, disabledT: 0, bornT: 0, beatT: 0,
    };
    s.hp = s.maxHp = Math.round(WALL.hp * this.ctx.blessings.wallHpMul);
    this.ctx.structures.push(s);
    this.ctx.structAt[i] = s;
    this.ctx.fx.leaves(x + 0.5, y + 0.4, 6);
    this.onWallsChanged();
    this.onStructureChange?.('placed', s);
    return true;
  }

  upgradeCost(s: Structure): number | null {
    if (!isTowerKind(s.kind) || s.level >= 3) return null;
    const def = TOWERS[s.kind];
    if (s.level === 1) return def.upgradeCost;
    return Math.round(def.upgradeCost3 * this.ctx.blessings.tier3CostMul);
  }

  upgrade(s: Structure): PlaceCheck {
    if (this.isOver()) return { ok: false };
    const cost = this.upgradeCost(s);
    if (cost === null) return { ok: false, reason: 'Đã đạt cấp tối đa' };
    if (this.ctx.bamboo < cost) return { ok: false, reason: 'Không đủ tre' };
    this.ctx.bamboo -= cost;
    s.spent += cost;
    s.level = (s.level + 1) as 2 | 3;
    s.bornT = 0;
    this.ctx.fx.sparks(s.x + 0.5, s.y + 0.3, s.level === 3 ? 20 : 14, s.level === 3 ? '#B33A2B' : '#F3CB6B');
    this.ctx.fx.ring(s.x + 0.5, s.y + 0.5, 0.2, s.level === 3 ? 1.15 : 0.9, 0.45, s.level === 3 ? 'rgba(179,58,43,0.95)' : 'rgba(227,167,47,0.95)', 3);
    this.onStructureChange?.('upgraded', s);
    this.ctx.emit({ type: 'upgrade' });
    return { ok: true };
  }

  sellValue(s: Structure): number {
    if (this.ctx.phase === 'day' && this.ctx.waveIndex === 0) return s.spent;
    const rate = this.ctx.blessings.nightSellRefund ?? GAME.sellRefund;
    return Math.floor(s.spent * rate);
  }

  sell(s: Structure): number {
    if (this.isOver() || this.ctx.structAt[s.i] !== s) return 0;
    const v = this.sellValue(s);
    this.ctx.bamboo += v;
    this.removeStructure(s);
    this.ctx.fx.dust(s.x + 0.5, s.y + 0.6, 10);
    this.ctx.emit({ type: 'sell' });
    return v;
  }

  removeStructure(s: Structure): void {
    const k = this.ctx.structures.indexOf(s);
    if (k >= 0) this.ctx.structures.splice(k, 1);
    if (this.ctx.structAt[s.i] === s) this.ctx.structAt[s.i] = undefined;
    if (s.kind === 'wall') this.onWallsChanged();
    this.onStructureChange?.('removed', s);
  }

  /** Luỹ bị quái phá đổ. */
  destroyWall(w: Structure): void {
    this.ctx.fx.decal('collapse', w.x + 0.5, w.y + 0.5, 0.9);
    this.ctx.fx.leaves(w.x + 0.5, w.y + 0.4, 10);
    this.ctx.fx.dust(w.x + 0.5, w.y + 0.6, 10);
    this.removeStructure(w);
    this.ctx.emit({ type: 'wallBreak' });
  }
}
