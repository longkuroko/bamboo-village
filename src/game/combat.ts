import { SKILL_MO } from '../data/config';
import { KY_LAN_BUFF_BONUS } from '../data/tulinh-balance';
import { TOWERS, TowerDef, TowerKind } from '../data/towers';
import type { BattleContext } from './battle-context';
import { turnToward } from './geometry';
import type { Enemy, Projectile, Structure } from './types';

/** Thứ tự ưu tiên mục tiêu: nhỏ hơn = đã đi xa hơn về phía đình. */
export interface ThreatRanking {
  remaining(e: Enemy): number;
}

/** Nguồn tăng tốc đánh toàn cục (Gõ mõ). */
export interface AttackBoost {
  readonly moActive: number;
}

const ARROW_SPEED = 11;
const ARROW_HIT_SLACK = 0.05;

/** Tháp: nhắm mục tiêu, bắn, và cập nhật đạn (mũi tên, đá, lửa lò rèn). */
export class Combat {
  readonly projectiles: Projectile[] = [];

  constructor(
    private readonly ctx: BattleContext,
    private readonly ranking: ThreatRanking,
    private readonly boost: AttackBoost,
  ) {}

  drumBuffAt(s: Structure): number {
    let best = 0;
    for (const d of this.ctx.structures) {
      if (d.kind !== 'drum' || d === s) continue;
      const st = TOWERS.drum.levels[d.level - 1];
      if (Math.hypot(d.x - s.x, d.y - s.y) <= st.range + 1e-6) best = Math.max(best, st.buff ?? 0);
    }
    return best;
  }

  private findTarget(s: Structure, def: TowerDef, range: number): Enemy | null {
    const cx = s.x + 0.5;
    const cy = s.y + 0.5;
    const r2 = range * range;
    let best: Enemy | null = null;
    let bestRem = Infinity;
    for (const e of this.ctx.enemies) {
      if (e.dead || e.spawnT < 0.05) continue;
      if (def.targets === 'ground' && e.def.flying) continue;
      const dx = e.x + e.ox - cx;
      const dy = e.y + e.oy - cy;
      if (dx * dx + dy * dy > r2) continue;
      const rem = this.ranking.remaining(e);
      if (rem < bestRem) {
        bestRem = rem;
        best = e;
      }
    }
    return best;
  }

  /** Cập nhật một tháp: hồi chiêu, xoay nòng, bắn khi đủ nhịp. */
  updateTower(s: Structure, dt: number): void {
    const kind = s.kind as TowerKind;
    const def = TOWERS[kind];
    const st = def.levels[s.level - 1];
    s.fireT += dt;
    if (kind === 'drum') {
      s.beatT += dt;
      return;
    }
    if (kind === 'farm') {
      s.beatT += dt;
      return;
    }
    if (kind === 'barracks') {
      s.drumBuff = this.drumBuffAt(s);
      s.beatT += dt;
      return;
    }
    if ((s.disabledT ?? 0) > 0) {
      s.disabledT = Math.max(0, (s.disabledT ?? 0) - dt);
      return;
    }
    if (kind === 'forge' && Math.random() < dt * 2.5) {
      this.ctx.fx.smoke(s.x + 0.67, s.y + 0.5, 0.5 + (s.level > 1 ? 0.02 : 0));
    }
    s.drumBuff = this.drumBuffAt(s);
    const qilinBonus = (this.ctx.qilinBuffT ?? 0) > 0 ? KY_LAN_BUFF_BONUS : 0;
    const buff = s.drumBuff + (this.boost.moActive > 0 ? SKILL_MO.attackSpeedBonus : 0) + qilinBonus;
    s.cd = Math.max(0, s.cd - dt * (1 + buff));
    const target = this.findTarget(s, def, st.range);
    if (!target) return;
    const cx = s.x + 0.5;
    const cy = s.y + 0.5;
    const ang = Math.atan2(target.y + target.oy - cy, target.x + target.ox - cx);
    s.angle = turnToward(s.angle, ang, dt * 14);
    if (s.cd > 0) return;
    s.cd = 1 / st.rate;
    s.fireT = 0;
    const qilinDmgMul = (this.ctx.qilinBuffT ?? 0) > 0 ? 1 + KY_LAN_BUFF_BONUS : 1;
    const dmg = Math.round(st.damage * this.ctx.blessings.towerDamageMul * qilinDmgMul);
    if (kind === 'archer') {
      this.projectiles.push({
        kind: 'arrow', x: cx, y: cy - 0.1, sx: cx, sy: cy - 0.1, ex: target.x, ey: target.y, t: 0, dur: 0,
        target, damage: dmg, splash: 0, angle: ang, level: s.level, done: false,
      });
      this.ctx.emit({ type: 'arrow' });
    } else if (kind === 'catapult') {
      const ex = target.x + target.ox;
      const ey = target.y + target.oy;
      this.projectiles.push({
        kind: 'stone', x: cx, y: cy, sx: cx, sy: cy, ex, ey, t: 0, dur: def.flightSec ?? 0.6,
        target: null, damage: dmg, splash: st.splash ?? 1, angle: ang, level: s.level, done: false,
      });
      this.ctx.emit({ type: 'stoneLaunch' });
    } else if (kind === 'forge') {
      this.ctx.fx.flame(cx, cy, ang, st.range, s.level);
      this.ctx.fx.ring(cx, cy, 0.3, st.range, 0.3, 'rgba(240,138,36,0.0)', 2, 'rgba(240,138,36,0.16)');
      const r2 = st.range * st.range;
      for (const e of this.ctx.enemies) {
        if (e.dead || e.def.flying) continue;
        const dx = e.x + e.ox - cx;
        const dy = e.y + e.oy - cy;
        if (dx * dx + dy * dy > r2) continue;
        if (!e.def.burnImmune && this.ctx.rainActive <= 0) {
          const dps = st.burnDps ?? 0;
          e.burnDps = e.burnT > 0 ? Math.max(e.burnDps, dps) : dps;
          e.burnT = def.burnSec ?? 3;
        }
        this.ctx.damage(e, dmg);
      }
      this.ctx.fx.embers(cx, cy - 0.1, 3);
      this.ctx.emit({ type: 'forge' });
    }
  }

  /** Bay/rơi các đạn đang có; trúng thì gây dame (mũi tên) hoặc nổ lan (đá). */
  updateProjectiles(dt: number): void {
    const ps = this.projectiles;
    for (const p of ps) {
      if (p.kind === 'arrow') {
        const tgt = p.target;
        if (tgt && !tgt.dead) {
          p.ex = tgt.x + tgt.ox;
          p.ey = tgt.y + tgt.oy;
        }
        const dx = p.ex - p.x;
        const dy = p.ey - p.y;
        const d = Math.hypot(dx, dy);
        const step = ARROW_SPEED * dt;
        p.angle = Math.atan2(dy, dx);
        if (d <= step + ARROW_HIT_SLACK) {
          p.done = true;
          if (tgt && !tgt.dead) {
            const slip = tgt.def.slipperyArrowMul !== undefined && tgt.bossPhase === 1 ? tgt.def.slipperyArrowMul : 1;
            this.ctx.damage(tgt, Math.max(1, Math.round(p.damage * slip)));
            this.ctx.fx.sparks(p.ex, p.ey, 2, '#FFF1C9');
            this.ctx.emit({ type: 'hit' });
          }
        } else {
          p.x += (dx / d) * step;
          p.y += (dy / d) * step;
          p.t += dt;
        }
      } else {
        p.t += dt;
        const k = Math.min(1, p.t / p.dur);
        p.x = p.sx + (p.ex - p.sx) * k;
        p.y = p.sy + (p.ey - p.sy) * k;
        if (k >= 1) {
          p.done = true;
          this.ctx.fx.explosion(p.ex, p.ey, p.splash);
          this.ctx.emit({ type: 'boom' });
          const r2 = p.splash * p.splash;
          for (const e of this.ctx.enemies) {
            if (e.dead || e.def.flying) continue;
            const ddx = e.x + e.ox - p.ex;
            const ddy = e.y + e.oy - p.ey;
            if (ddx * ddx + ddy * ddy <= r2) this.ctx.damage(e, p.damage);
          }
        }
      }
    }
    for (let i = ps.length - 1; i >= 0; i--) if (ps[i].done) ps.splice(i, 1);
  }
}
