import { GAME, SKILL_TRAU } from '../data/config';
import { BOSS_BROOD } from '../data/enemies';
import { PIT, SPIKE } from '../data/towers';
import type { BattleContext } from './battle-context';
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

  /** Hệ số tốc trong ô i (Rắn độc trong ô luỹ còn máu ×0.5). */
  private tileSpeedMul(e: Enemy, i: number): number {
    if (e.def.wallSpeedMul === undefined) return 1;
    const s = this.ctx.structAt[i];
    return s && s.kind === 'wall' && s.hp > 0 ? e.def.wallSpeedMul : 1;
  }

  /** Quái vừa bước vào ô i: chạm đình thì trừ máu đình, chạm bẫy thì kích hoạt. */
  onEnterTile(e: Enemy, i: number): void {
    if (this.ctx.grid.kind[i] === 'shrine') {
      this.ctx.reachShrine(e);
      return;
    }
    const s = this.ctx.structAt[i];
    if (!s) return;
    if (s.kind === 'spike') {
      s.durability--;
      s.hitT = 0;
      this.ctx.fx.sparks(s.x + 0.5, s.y + 0.5, 4, '#E4CFA6');
      this.ctx.emit({ type: 'trap' });
      this.ctx.damage(e, SPIKE.damage);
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
        this.ctx.damage(e, PIT.damage, { ignoreArmor: true });
      }
    }
  }

  /** Cập nhật một con quái còn sống: cháy, đẻ rắn (boss), bay/đi/phá luỹ/trượt lùi/choáng. */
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
    }
    if (e.kind === 'boss') {
      e.broodT -= dt;
      if (e.broodT <= 0) {
        e.broodT += GAME.bossSpawnIntervalSec;
        this.factory.spawnBrood(e, BOSS_BROOD.periodic);
      }
    }
    if (e.def.flying) {
      const c = this.ctx.grid.shrineCenter;
      const dx = c.x - e.x;
      const dy = c.y - e.y;
      const d = Math.hypot(dx, dy);
      const step = e.speed * dt;
      if (d <= Math.max(0.35, step)) {
        this.ctx.reachShrine(e);
        return;
      }
      e.x += (dx / d) * step;
      e.y += (dy / d) * step;
      e.angle = Math.atan2(dy, dx);
      e.walk += dt * 3;
      if (Math.random() < dt * 10) this.ctx.fx.wispSpark(e.x, e.y);
      return;
    }
    if (e.state === 'pushed') {
      this.updateSlide(e, dt);
      return;
    }
    if (e.stunT > 0) {
      e.stunT -= dt;
      if (e.stunT <= 0) {
        e.stunT = 0;
        e.state = 'move';
        // hết choáng: tính lại đường từ vị trí mới (bị choáng giữa hai ô thì đi tiếp đoạn đang dở)
        if (e.to === e.from) this.navigator.chooseNext(e);
      }
      return;
    }
    if (e.slowT > 0) e.slowT = Math.max(0, e.slowT - dt);
    if (e.state === 'break') {
      const w = this.ctx.structAt[e.wall];
      if (!w || w.kind !== 'wall') {
        e.state = 'move';
        this.navigator.chooseNext(e);
        return;
      }
      e.attackT += dt;
      w.hp -= e.def.breakRate * dt;
      w.hitT = 0;
      if (Math.random() < dt * 5) this.ctx.fx.leaves(w.x + 0.5, w.y + 0.4, 1);
      if (w.hp <= 0) this.building.destroyWall(w);
      return;
    }
    if (e.to === e.from) {
      this.navigator.chooseNext(e);
      if (e.to === e.from) return;
    }
    const base = e.speed * (e.slowT > 0 ? SKILL_TRAU.bossSlowMul : 1);
    let time = dt;
    let guard = 0;
    while (time > DT_EPS && !e.dead && guard++ < 8) {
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
        e.from = e.to;
        e.hist.push(e.from);
        if (e.hist.length > 64) e.hist.splice(0, e.hist.length - 64);
        this.navigator.chooseNext(e);
        if ((e.state as Enemy['state']) === 'break' || e.to === e.from) break;
      }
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
    if (e.kind === 'boss' || e.kind === 'snake' || e.kind === 'venom') this.pushTrail(e);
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
    if (e.kind === 'snake' || e.kind === 'venom') this.pushTrail(e);
    if (!e.slide.length) {
      e.state = 'move';
      e.stunT = SKILL_TRAU.stunSec;
      e.x = tx(e.from) + 0.5;
      e.y = ty(e.from) + 0.5;
    }
  }

  private pushTrail(e: Enemy): void {
    const tr = e.trail;
    const lx = tr[0];
    const ly = tr[1];
    const spacing = e.kind === 'boss' ? 0.09 : 0.05;
    if (Math.hypot(e.x - lx, e.y - ly) >= spacing) {
      tr.unshift(e.x, e.y);
      tr.length = Math.min(tr.length, 48);
    }
  }
}
