import { SKILL_MO } from '../data/config';
import { BOAR, isUnstoppableBoss } from '../data/enemies';
import { TOWERS } from '../data/towers';
import type { BattleContext } from './battle-context';
import type { AttackBoost } from './combat';
import { tx, ty } from './grid';
import type { Enemy, MilitiaUnit, Structure } from './types';

const SLOT_OFFSETS: readonly (readonly [number, number])[] = [
  [-0.24, -0.14],
  [0.24, -0.14],
  [0, 0.22],
];

const MOVE_SPEED = 2.8;
const MELEE_DIST = 0.42;
const IDLE_REGEN_RATE = 0.1;
const HIT_FLASH_SEC = 0.08;

/** Hệ thống Dân quân cận chiến cho Điếm canh (Vùng 2): đứng giữ đường, chặn và đánh quái mặt đất. */
export class MilitiaSystem {
  readonly units: MilitiaUnit[] = [];

  constructor(
    private readonly ctx: BattleContext,
    private readonly boost: AttackBoost,
    private readonly drumBuffAt: (s: Structure) => number,
  ) {}

  /** Điểm tập kết của Điếm canh: ô Đường gần nhất trong tầm (nếu không có thì lấy ô gần nhất theo hướng đường). */
  rallyPoint(s: Structure): [number, number] {
    const cx = s.x + 0.5;
    const cy = s.y + 0.5;
    const range = TOWERS.barracks.levels[s.level - 1].range;
    let bestX = cx;
    let bestY = cy;
    let bestD = Infinity;
    for (let i = 0; i < this.ctx.grid.kind.length; i++) {
      if (this.ctx.grid.kind[i] !== 'road') continue;
      const rx = tx(i) + 0.5;
      const ry = ty(i) + 0.5;
      const d = Math.hypot(rx - cx, ry - cy);
      if (d < bestD) {
        bestD = d;
        bestX = rx;
        bestY = ry;
      }
    }
    if (bestD === Infinity) return [cx, cy];
    if (bestD <= range) return [bestX, bestY];
    const ratio = range / bestD;
    return [cx + (bestX - cx) * ratio, cy + (bestY - cy) * ratio];
  }

  onPlaced(s: Structure): void {
    if (s.kind !== 'barracks') return;
    const st = TOWERS.barracks.levels[s.level - 1];
    const count = st.militiaCount ?? 3;
    const hp = Math.round((st.militiaHp ?? 90) * this.ctx.blessings.militiaStatMul);
    const [rx, ry] = this.rallyPoint(s);
    for (let k = 0; k < count; k++) {
      const [ox, oy] = SLOT_OFFSETS[k % SLOT_OFFSETS.length];
      this.units.push({
        id: this.ctx.allocId(),
        barracksId: s.id,
        slot: (k % 3) as 0 | 1 | 2,
        x: s.x + 0.5,
        y: s.y + 0.5,
        homeX: rx + ox,
        homeY: ry + oy,
        hp,
        maxHp: hp,
        dead: false,
        respawnT: 0,
        targetId: null,
        attackCd: 0,
        swingT: 10,
        flashT: 0,
        facing: 0,
        stunT: 0,
      });
    }
  }

  onUpgraded(s: Structure): void {
    if (s.kind !== 'barracks') return;
    const st = TOWERS.barracks.levels[s.level - 1];
    const hp = Math.round((st.militiaHp ?? 90) * this.ctx.blessings.militiaStatMul);
    const [rx, ry] = this.rallyPoint(s);
    for (const u of this.units) {
      if (u.barracksId !== s.id) continue;
      const [ox, oy] = SLOT_OFFSETS[u.slot];
      u.homeX = rx + ox;
      u.homeY = ry + oy;
      u.maxHp = hp;
      if (!u.dead) u.hp = hp;
    }
  }

  onRemoved(s: Structure): void {
    if (s.kind !== 'barracks') return;
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (u.barracksId !== s.id) continue;
      this.releaseTarget(u);
      this.units.splice(i, 1);
    }
  }

  /** Hồi sinh toàn bộ Dân quân đã ngã xuống tại điểm tập kết (Phượng Hoàng). */
  reviveAll(): number {
    let n = 0;
    for (const u of this.units) {
      if (!u.dead) continue;
      u.dead = false;
      u.respawnT = 0;
      u.hp = u.maxHp;
      u.x = u.homeX;
      u.y = u.homeY;
      u.stunT = 0;
      u.targetId = null;
      this.ctx.fx.sparks(u.x, u.y - 0.1, 6, '#F3CB6B');
      n++;
    }
    return n;
  }

  aliveFor(barracksId: number): [number, number] {
    let alive = 0;
    let total = 0;
    for (const u of this.units) {
      if (u.barracksId !== barracksId) continue;
      total++;
      if (!u.dead) alive++;
    }
    return [alive, total];
  }

  private findEnemy(id: number | null): Enemy | null {
    if (id === null) return null;
    return this.ctx.enemies.find((e) => e.id === id) ?? null;
  }

  private releaseTarget(u: MilitiaUnit): void {
    const e = this.findEnemy(u.targetId);
    if (e && e.engagedBy === u.id) e.engagedBy = null;
    u.targetId = null;
  }

  private canFight(e: Enemy, cx: number, cy: number, range: number): boolean {
    if (e.dead || e.def.flying || e.spawnT < 0.05) return false;
    if (e.state === 'pushed' || e.stunT > 0) return false;
    return Math.hypot(e.x + e.ox - cx, e.y + e.oy - cy) <= range + 0.55;
  }

  private pickTarget(u: MilitiaUnit, cx: number, cy: number, range: number): Enemy | null {
    let bestFree: Enemy | null = null;
    let bestFreeD = Infinity;
    let bestAssist: Enemy | null = null;
    let bestAssistD = Infinity;
    for (const e of this.ctx.enemies) {
      if (!this.canFight(e, cx, cy, range)) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (!isUnstoppableBoss(e.def) && e.engagedBy === null) {
        if (d < bestFreeD) {
          bestFreeD = d;
          bestFree = e;
        }
      } else if (d < bestAssistD) {
        bestAssistD = d;
        bestAssist = e;
      }
    }
    return bestFree ?? bestAssist;
  }

  private damageUnit(u: MilitiaUnit, raw: number, respawnSec: number): void {
    if (u.dead) return;
    u.hp -= raw;
    u.flashT = HIT_FLASH_SEC;
    if (u.hp <= 0) {
      u.hp = 0;
      u.dead = true;
      u.respawnT = respawnSec;
      this.releaseTarget(u);
      this.ctx.fx.dust(u.x, u.y, 6, '#C9A877', 0.35);
    }
  }

  private enemyMeleeDps(e: Enemy): number {
    return Math.max(8, e.def.shrineDamage * 10 + e.def.breakRate * 0.25);
  }

  tick(dt: number): void {
    const barracksById = new Map<number, Structure>();
    for (const s of this.ctx.structures) if (s.kind === 'barracks') barracksById.set(s.id, s);

    for (const u of this.units) {
      const b = barracksById.get(u.barracksId);
      if (!b) continue;
      const st = TOWERS.barracks.levels[b.level - 1];
      const respawnSec = (st.militiaRespawn ?? 9) * this.ctx.blessings.militiaRespawnMul;
      u.swingT += dt;
      if (u.flashT > 0) u.flashT = Math.max(0, u.flashT - dt);

      if (u.dead) {
        u.respawnT -= dt;
        if (u.respawnT <= 0) {
          u.dead = false;
          u.hp = u.maxHp;
          u.x = b.x + 0.5;
          u.y = b.y + 0.5;
          u.attackCd = 0;
          u.stunT = 0;
          this.ctx.fx.sparks(u.x, u.y, 5, '#F3CB6B');
        }
        continue;
      }

      if (u.stunT > 0) {
        u.stunT = Math.max(0, u.stunT - dt);
        this.releaseTarget(u);
        continue;
      }

      const cx = b.x + 0.5;
      const cy = b.y + 0.5;
      const buff = this.drumBuffAt(b) + (this.boost.moActive > 0 ? SKILL_MO.attackSpeedBonus : 0);
      u.attackCd = Math.max(0, u.attackCd - dt * (1 + buff));

      let target = this.findEnemy(u.targetId);
      if (target && !this.canFight(target, cx, cy, st.range)) {
        this.releaseTarget(u);
        target = null;
      }
      if (!target) {
        target = this.pickTarget(u, cx, cy, st.range);
        if (target) {
          u.targetId = target.id;
          if (!isUnstoppableBoss(target.def) && target.engagedBy === null) {
            target.engagedBy = u.id;
            // Chặn Lợn lòi / Heo Rừng Nanh Bạc đang lao: hứng đòn húc một lần và triệt tiêu đà lao
            if ((target.kind === 'boar' || target.kind === 'boss-silver-boar') && target.charging) {
              target.charging = false;
              target.straightCount = 0;
              this.damageUnit(u, Math.round(BOAR.ramDamage * (target.kind === 'boss-silver-boar' ? 0.65 : 0.45)), respawnSec);
              if (u.dead) continue;
            }
          }
        }
      }

      if (target) {
        const tx0 = target.x + target.ox;
        const ty0 = target.y + target.oy;
        const dx = tx0 - u.x;
        const dy = ty0 - u.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.01) u.facing = Math.atan2(dy, dx);
        if (d > MELEE_DIST) {
          const step = Math.min(d - MELEE_DIST * 0.8, MOVE_SPEED * dt);
          u.x += (dx / d) * step;
          u.y += (dy / d) * step;
        } else {
          // Đánh cận chiến
          if (u.attackCd <= 0) {
            u.attackCd = 1 / st.rate;
            u.swingT = 0;
            this.ctx.damage(target, Math.round(st.damage * this.ctx.blessings.militiaStatMul));
            this.ctx.fx.sparks(tx0, ty0 - 0.1, 2, '#FFF1C9');
            this.ctx.emit({ type: 'militiaHit' });
            if (target.dead) {
              this.releaseTarget(u);
              continue;
            }
          }
          // Quái đang bị chặn (hoặc Trùm không thể chặn) đánh trả dân quân
          if (target.engagedBy === u.id || isUnstoppableBoss(target.def)) {
            const dps = this.enemyMeleeDps(target) * (isUnstoppableBoss(target.def) ? 0.5 : 1);
            this.damageUnit(u, dps * dt, respawnSec);
          }
        }
      } else {
        // Về điểm tập kết và hồi máu khi rảnh
        const dx = u.homeX - u.x;
        const dy = u.homeY - u.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.03) {
          const step = Math.min(d, MOVE_SPEED * dt);
          u.x += (dx / d) * step;
          u.y += (dy / d) * step;
          u.facing = Math.atan2(dy, dx);
        } else if (u.hp < u.maxHp) {
          u.hp = Math.min(u.maxHp, u.hp + u.maxHp * IDLE_REGEN_RATE * dt);
        }
      }
    }
  }
}
