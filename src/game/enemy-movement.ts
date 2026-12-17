import { SKILL_RAIN, SKILL_TRAU } from '../data/config';
import { BOAR, isUnstoppableBoss } from '../data/enemies';
import { FLOOD, NET, PIT, SPIKE } from '../data/towers';
import type { BattleContext } from './battle-context';
import {
  bossAuraSpeedMul,
  bossPhaseBreakMul,
  bossPhaseSpeedMul,
  getRamBreakAbility,
  tickBossAbilities,
} from './boss-abilities';
import type { BuildingSystem } from './building';
import type { EnemyFactory } from './enemy-factory';
import { turnToward } from './geometry';
import { tx, ty } from './grid';
import type { Navigator } from './navigator';
import type { Enemy } from './types';

const DT_EPS = 1e-9;

/** Di chuyển và hành vi từng khung hình của quái: đi theo đường, phá luỹ, trượt lùi, choáng, chạm bẫy/đình. */
export class EnemyMovement {
  constructor(
    private readonly ctx: BattleContext,
    private readonly navigator: Navigator,
    private readonly building: BuildingSystem,
    private readonly factory: EnemyFactory,
  ) {}

  /** Hệ số tốc trong ô i (Tôm binh/Cua lội nước; Ruộng ngập nước / Lũ dâng; Rắn độc luồn luỹ). */
  private tileSpeedMul(e: Enemy, i: number): number {
    let mul = 1;
    if (e.def.waterSpeedMul !== undefined && this.ctx.grid.deco[i] === 'water') {
      mul *= e.def.waterSpeedMul;
    }
    const s = this.ctx.structAt[i];
    if (!e.def.flying && ((s && s.kind === 'flood') || this.ctx.floodTimers.has(i))) {
      mul *= e.def.waterSpeedMul !== undefined ? FLOOD.waterEnemySlowMul : FLOOD.slowMul;
    }
    if (e.def.wallSpeedMul !== undefined && s && s.kind === 'wall' && s.hp > 0) {
      mul *= e.def.wallSpeedMul;
    }
    return mul;
  }

  /** Quái vừa bước vào ô i: chạm đình thì trừ máu đình, chạm bẫy thì kích hoạt. */
  onEnterTile(e: Enemy, i: number): void {
    if (this.ctx.grid.kind[i] === 'shrine') {
      this.ctx.reachShrine(e);
      return;
    }
    if (e.def.flying) return; // quái bay lơ lửng qua bẫy, không kích hoạt
    const s = this.ctx.structAt[i];
    if (((s && s.kind === 'flood') || this.ctx.floodTimers.has(i)) && e.burnT > 0) {
      e.burnT = 0;
    }
    if (!s) return;
    if (s.kind === 'spike') {
      s.durability--;
      s.hitT = 0;
      this.ctx.fx.sparks(s.x + 0.5, s.y + 0.5, 4, '#E4CFA6');
      this.ctx.emit({ type: 'trap' });
      const slip = e.def.slipperyArrowMul !== undefined && e.bossPhase === 1 ? e.def.slipperyArrowMul : 1;
      this.ctx.damage(e, Math.max(1, Math.round(SPIKE.damage * slip)));
      if (s.durability <= 0) {
        this.ctx.fx.decal('spikebreak', s.x + 0.5, s.y + 0.5, 0.8);
        this.ctx.fx.dust(s.x + 0.5, s.y + 0.6, 6);
        this.ctx.removeStructure(s);
      }
    } else if (s.kind === 'pit') {
      this.ctx.fx.decal('pit', s.x + 0.5, s.y + 0.5, 1.4);
      this.ctx.fx.dust(s.x + 0.5, s.y + 0.5, 10, '#B79766', 0.6);
      this.ctx.fx.leaves(s.x + 0.5, s.y + 0.5, 6);
      this.ctx.removeStructure(s);
      this.ctx.emit({ type: 'trap' });
      if (e.def.small) {
        this.ctx.fx.text(e.x, e.y - 0.4, 'Sập hố!', '#FFF8EA', 14, 0.8, true);
        this.ctx.kill(e, true);
      } else {
        this.ctx.damage(e, PIT.damage + this.ctx.blessings.pitBonusDamage, { ignoreArmor: true });
      }
    } else if (s.kind === 'net') {
      s.durability--;
      s.hitT = 0;
      this.ctx.fx.sparks(s.x + 0.5, s.y + 0.5, 5, '#A8E0F0');
      this.ctx.emit({ type: 'trap' });
      const dmg = e.kind === 'shrimp' ? NET.shrimpDamage : NET.damage;
      this.ctx.damage(e, dmg);
      if (!e.dead) {
        if (isUnstoppableBoss(e.def)) {
          e.slowT = Math.max(e.slowT, NET.bossSlowSec);
        } else {
          e.charging = false;
          e.straightCount = 0;
          e.stunT = Math.max(e.stunT, NET.rootSec);
          this.ctx.fx.text(e.x, e.y - 0.4, 'Mắc lưới!', '#A8E0F0', 14, 0.85, true);
        }
      }
      if (s.durability <= 0) {
        this.ctx.fx.dust(s.x + 0.5, s.y + 0.6, 5, '#D8C7A0', 0.4);
        this.ctx.removeStructure(s);
      }
    }
  }

  /** Cập nhật một con quái còn sống: cháy, đẻ rắn (boss), đi theo đường/phá luỹ/trượt lùi/choáng. */
  update(e: Enemy, dt: number): void {
    e.spawnT += dt;
    if (e.flashT > 0) e.flashT -= dt;
    if (e.burnT > 0 && !e.def.burnImmune) {
      e.burnT -= dt;
      e.hp -= e.burnDps * dt;
      if (Math.random() < dt * 8) this.ctx.fx.embers(e.x + e.ox, e.y + e.oy, 1);
      if (e.hp <= 0) {
        this.ctx.kill(e, true);
        return;
      }
      this.ctx.checkBossPhase2(e);
    }
    if (e.def.isBoss) {
      tickBossAbilities(this.ctx, this.factory, this.ctx.militia, e, dt);
    }
    if (e.state === 'pushed') {
      e.engagedBy = null;
      this.updateSlide(e, dt);
      return;
    }
    if (e.stunT > 0) {
      e.engagedBy = null;
      e.stunT -= dt;
      if (e.stunT <= 0) {
        e.stunT = 0;
        e.state = 'move';
        // hết choáng: tính lại đường từ vị trí mới (bị choáng giữa hai ô thì đi tiếp đoạn đang dở)
        if (e.to === e.from) this.navigator.chooseNext(e);
      }
      return;
    }
    if (e.stumbleT > 0) {
      e.stumbleT = Math.max(0, e.stumbleT - dt);
      return;
    }
    if (e.slowT > 0) e.slowT = Math.max(0, e.slowT - dt);
    if (e.rallyT > 0) e.rallyT = Math.max(0, e.rallyT - dt);
    if (e.engagedBy !== null && !isUnstoppableBoss(e.def)) {
      e.attackT += dt;
      return;
    }
    if (e.state === 'break') {
      const w = this.ctx.structAt[e.wall];
      if (!w || w.kind !== 'wall') {
        e.state = 'move';
        this.navigator.chooseNext(e);
        return;
      }
      e.attackT += dt;
      w.hp -= e.def.breakRate * bossPhaseBreakMul(e) * dt;
      w.hitT = 0;
      if (Math.random() < dt * 5) this.ctx.fx.leaves(w.x + 0.5, w.y + 0.4, 1);
      if (w.hp <= 0) this.building.destroyWall(w);
      return;
    }
    if (e.to === e.from) {
      this.navigator.chooseNext(e);
      if (e.to === e.from) return;
    }
    const phaseMul = bossPhaseSpeedMul(e);
    const auraMul = bossAuraSpeedMul(this.ctx, e);
    let slowMul = e.slowT > 0 ? SKILL_TRAU.bossSlowMul : 1;
    if (this.ctx.rainActive > 0 && !e.def.flying) {
      slowMul = Math.min(slowMul, SKILL_RAIN.groundSlowMul);
    }
    const ramAb = getRamBreakAbility(e);
    const rallyMul = e.rallyT > 0 ? 1.2 : 1;
    let time = dt;
    let guard = 0;
    while (time > DT_EPS && !e.dead && guard++ < 8) {
      const chargeMul = e.charging ? (ramAb ? ramAb.chargeMul : e.kind === 'boar' ? BOAR.chargeMul : 1) : 1;
      const base = e.speed * phaseMul * auraMul * slowMul * chargeMul * rallyMul;
      // nửa đầu đoạn: đang ở ô from; nửa sau: đã vào ô to (tốc có thể khác — Rắn độc trong ô luỹ)
      const v = base * this.tileSpeedMul(e, e.t < 0.5 ? e.from : e.to);
      const boundary = e.t < 0.5 ? 0.5 : 1;
      const need = (boundary - e.t) / v;
      if (time < need) {
        e.t += v * time;
        time = 0;
      } else {
        e.t = boundary;
        time -= need;
      }
      if (!e.entered && e.t >= 0.5) {
        e.entered = true;
        this.onEnterTile(e, e.to);
        if (e.dead) return;
      }
      if (e.t >= 1) {
        const doneDx = tx(e.to) - tx(e.from);
        const doneDy = ty(e.to) - ty(e.from);
        e.from = e.to;
        e.hist.push(e.from);
        if (e.hist.length > 64) e.hist.splice(0, e.hist.length - 64);
        this.navigator.chooseNext(e);
        if (e.kind === 'boar' || ramAb) {
          this.onBoarTileComplete(e, doneDx, doneDy, ramAb);
          if (e.stumbleT > 0) {
            e.t = 0;
            break;
          }
        }
        if ((e.state as Enemy['state']) === 'break' || e.to === e.from) break;
      }
    }
    if ((e.kind === 'boar' || ramAb) && e.charging && e.state === 'move' && Math.random() < dt * 10) {
      this.ctx.fx.dust(e.x - Math.cos(e.angle) * 0.25, e.y - Math.sin(e.angle) * 0.25, 1, '#C9A877', 0.25);
    }
    const fx0 = tx(e.from) + 0.5;
    const fy0 = ty(e.from) + 0.5;
    const tx0 = tx(e.to) + 0.5;
    const ty0 = ty(e.to) + 0.5;
    e.x = fx0 + (tx0 - fx0) * e.t;
    e.y = fy0 + (ty0 - fy0) * e.t;
    if (e.to !== e.from) {
      const target = Math.atan2(ty0 - fy0, tx0 - fx0);
      e.angle = turnToward(e.angle, target, dt * 10);
    }
    e.walk += dt * e.def.speed * 6;
    if ((e.kind === 'wisp' || e.kind === 'boss-great-wisp') && Math.random() < dt * 10) this.ctx.fx.wispSpark(e.x, e.y);
    if (this.hasTrail(e)) this.pushTrail(e);
  }

  private hasTrail(e: Enemy): boolean {
    return e.kind === 'boss' || e.kind === 'snake' || e.kind === 'venom' || e.kind === 'boss-water-snake' || e.kind === 'boss-python';
  }

  /** Trượt lùi qua các tâm ô (không kích hoạt bẫy), xong thì choáng. */
  private updateSlide(e: Enemy, dt: number): void {
    let step = SKILL_TRAU.slideSpeed * dt;
    while (step > DT_EPS && e.slide.length) {
      const nx = e.slide[0];
      const ny = e.slide[1];
      const dx = nx - e.x;
      const dy = ny - e.y;
      const d = Math.hypot(dx, dy);
      if (d <= step) {
        e.x = nx;
        e.y = ny;
        step -= d;
        e.slide.splice(0, 2);
      } else {
        e.x += (dx / d) * step;
        e.y += (dy / d) * step;
        step = 0;
      }
    }
    if (this.hasTrail(e)) this.pushTrail(e);
    if (!e.slide.length) {
      e.state = 'move';
      e.stunT = e.def.boss?.pushStunSec ?? SKILL_TRAU.stunSec;
      e.x = tx(e.from) + 0.5;
      e.y = ty(e.from) + 0.5;
    }
  }

  /**
   * V1-ENM-09 & Heo Rừng Nanh Bạc: Luật lao trên đường thẳng, húc luỹ và khựng ở khúc cua.
   */
  private onBoarTileComplete(
    e: Enemy,
    doneDx: number,
    doneDy: number,
    ramAb: ReturnType<typeof getRamBreakAbility>,
  ): void {
    const needTiles = ramAb ? ramAb.straightTiles : BOAR.straightTiles;
    const stumbleSec = ramAb ? ramAb.stumbleSec : BOAR.turnStumbleSec;
    if (doneDx === e.dirX && doneDy === e.dirY) {
      e.straightCount++;
    } else {
      e.dirX = doneDx;
      e.dirY = doneDy;
      e.straightCount = 1;
    }
    if (e.straightCount >= needTiles) e.charging = true;

    if (e.state === 'break') {
      const w = this.ctx.structAt[e.wall];
      if (e.charging && w && w.kind === 'wall') {
        if (ramAb) {
          // Heo Rừng Nanh Bạc: húc vỡ ngay 1 luỹ tre rồi mất đà
          w.hp = 0;
          w.hitT = 0;
          this.ctx.fx.dust(w.x + 0.5, w.y + 0.5, 12, '#C9A877', 0.7);
          this.ctx.fx.ring(w.x + 0.5, w.y + 0.5, 0.15, 1.1, 0.4, 'rgba(179,58,43,0.92)', 4);
          this.ctx.fx.text(w.x + 0.5, w.y + 0.1, 'Húc vỡ!', '#FF8A65', 16, 0.8, true);
          this.building.destroyWall(w);
        } else {
          w.hp -= BOAR.ramDamage;
          w.hitT = 0;
          this.ctx.fx.dust(w.x + 0.5, w.y + 0.5, 8, '#C9A877', 0.6);
          this.ctx.fx.ring(w.x + 0.5, w.y + 0.5, 0.15, 0.9, 0.35, 'rgba(179,58,43,0.85)', 3);
          this.ctx.fx.text(w.x + 0.5, w.y + 0.1, `-${BOAR.ramDamage}`, '#FF8A65', 16, 0.7, true);
          if (w.hp <= 0) this.building.destroyWall(w);
        }
      }
      e.charging = false;
      e.straightCount = 0;
      return;
    }

    if (e.to === e.from) return;
    const nextDx = tx(e.to) - tx(e.from);
    const nextDy = ty(e.to) - ty(e.from);
    if (nextDx !== e.dirX || nextDy !== e.dirY) {
      if (e.charging) {
        e.charging = false;
        e.stumbleT = stumbleSec;
      }
      e.straightCount = 0;
      e.dirX = nextDx;
      e.dirY = nextDy;
    }
  }

  private pushTrail(e: Enemy): void {
    const tr = e.trail;
    const lx = tr[0];
    const ly = tr[1];
    const spacing = e.kind === 'boss' || e.kind === 'boss-python' ? 0.09 : e.kind === 'boss-water-snake' ? 0.07 : 0.05;
    if (Math.hypot(e.x - lx, e.y - ly) >= spacing) {
      tr.unshift(e.x, e.y);
      tr.length = Math.min(tr.length, 48);
    }
  }
}
