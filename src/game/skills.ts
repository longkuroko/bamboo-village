import { GAME, SKILL_MO, SKILL_RAIN, SKILL_TRAU } from '../data/config';
import { isUnstoppableBoss } from '../data/enemies';
import type { BattleContext } from './battle-context';
import { pushBack } from './knockback';

/** Kỹ năng chủ động của người chơi: Gõ mõ báo động, Gọi trâu và Mưa rào. Giữ trạng thái hồi chiêu. */
export class SkillSystem {
  moActive = 0;
  moCd = 0;
  moT = 10;
  /** hồi chiêu Gọi trâu còn lại (giây); 0 = sẵn sàng */
  trauCd = 0;
  /** số quái đã bị trâu húc trong trận (số liệu màn kết trận) */
  trauHits = 0;
  /** thời lượng Mưa rào còn lại (giây); > 0 = trời đang mưa */
  rainActive = 0;
  /** hồi chiêu Mưa rào còn lại (giây); 0 = sẵn sàng */
  rainCd = 0;

  constructor(private readonly ctx: BattleContext) {}

  get hasTrau(): boolean {
    return !!this.ctx.level.skills?.trau;
  }

  get hasRain(): boolean {
    return !!this.ctx.level.skills?.rain;
  }

  get moCooldownMax(): number {
    return SKILL_MO.cooldownSec * this.ctx.blessings.skillCooldownMul;
  }

  get trauCooldownMax(): number {
    return SKILL_TRAU.cooldownSec * this.ctx.blessings.skillCooldownMul;
  }

  get rainCooldownMax(): number {
    return SKILL_RAIN.cooldownSec * this.ctx.blessings.skillCooldownMul;
  }

  canUseMo(): boolean {
    return this.ctx.phase === 'night' && this.moCd <= 0;
  }

  useMo(): boolean {
    if (!this.canUseMo()) return false;
    const { ctx } = this;
    this.moActive = SKILL_MO.durationSec + ctx.blessings.bonusMoDurationSec;
    this.moCd = this.moCooldownMax;
    this.moT = 0;
    const c = ctx.grid.shrineCenter;
    ctx.fx.ring(c.x, c.y, 0.5, 9, 1.4, 'rgba(227,167,47,0.9)', 5);
    ctx.fx.ring(c.x, c.y, 0.3, 6, 1.0, 'rgba(179,58,43,0.8)', 3);
    ctx.emit({ type: 'mo' });
    return true;
  }

  canUseTrau(): boolean {
    return this.hasTrau && this.ctx.phase === 'night' && this.trauCd <= 0;
  }

  /**
   * Gọi trâu tại tâm ô (tx, ty) — V1-SKL-03..05. Quái đất (trừ boss) có tâm trong vùng: nhận dame,
   * bị đẩy lùi tối đa 3 ô theo đúng đường đã đi rồi choáng; boss chỉ nhận dame + chậm; Ma trơi không ảnh hưởng.
   */
  useTrau(tileX: number, tileY: number): boolean {
    if (!this.canUseTrau()) return false;
    if (tileX < 0 || tileY < 0 || tileX >= GAME.cols || tileY >= GAME.rows) return false;
    const { ctx } = this;
    const cx = tileX + 0.5;
    const cy = tileY + 0.5;
    const r2 = SKILL_TRAU.radius * SKILL_TRAU.radius;
    let hits = 0;
    for (const e of ctx.enemies) {
      if (e.dead || e.def.flying) continue;
      const dx = e.x + e.ox - cx;
      const dy = e.y + e.oy - cy;
      if (dx * dx + dy * dy > r2) continue;
      hits++;
      ctx.damage(e, SKILL_TRAU.damage + ctx.blessings.bonusTrauDamage);
      if (e.dead) continue;
      if (isUnstoppableBoss(e.def)) {
        e.slowT = SKILL_TRAU.bossSlowSec;
        continue;
      }
      const cap = e.def.boss?.pushCapTiles ?? SKILL_TRAU.pushTiles;
      pushBack(ctx, e, cap);
    }
    this.trauCd = this.trauCooldownMax;
    this.trauHits += hits;
    const sc = ctx.grid.shrineCenter;
    const dir = Math.atan2(cy - sc.y, cx - sc.x);
    ctx.fx.ring(cx, cy, 0.3, SKILL_TRAU.radius, 0.6, 'rgba(139,90,43,0.9)', 4);
    ctx.fx.stampede(cx, cy, SKILL_TRAU.radius, dir);
    ctx.fx.dust(cx, cy, ctx.fx.profile.reduced ? 4 : 12, '#C9A877', 1.4);
    ctx.emit({ type: 'trau', x: tileX, y: tileY, hits });
    return true;
  }

  canUseRain(): boolean {
    return this.hasRain && this.ctx.phase === 'night' && this.rainCd <= 0;
  }

  /**
   * Mưa rào toàn bản đồ (v1.5 Sông nước — PRD §3.2):
   *  - Kéo dài 7s: làm chậm 40% mọi quái đất, dập hiệu ứng Bỏng, và gây sát thương liên tục lên quái bay (Ma trơi, Ong).
   */
  useRain(): boolean {
    if (!this.canUseRain()) return false;
    const { ctx } = this;
    this.rainActive = SKILL_RAIN.durationSec + ctx.blessings.bonusRainDurationSec;
    this.rainCd = this.rainCooldownMax;
    for (const e of ctx.enemies) {
      if (!e.dead && e.burnT > 0) e.burnT = 0;
    }
    const c = ctx.grid.shrineCenter;
    ctx.fx.ring(c.x, c.y, 0.6, 11, 1.1, 'rgba(92,168,214,0.85)', 4);
    ctx.emit({ type: 'rain' });
    return true;
  }

  /** Giảm hồi chiêu/thời lượng theo thời gian và áp sát thương mưa lên quái bay. */
  tick(dt: number): void {
    if (this.moActive > 0) this.moActive = Math.max(0, this.moActive - dt);
    if (this.moCd > 0) this.moCd = Math.max(0, this.moCd - dt);
    if (this.trauCd > 0) this.trauCd = Math.max(0, this.trauCd - dt);
    if (this.rainCd > 0) this.rainCd = Math.max(0, this.rainCd - dt);
    if (this.rainActive > 0) {
      this.rainActive = Math.max(0, this.rainActive - dt);
      for (const e of this.ctx.enemies) {
        if (e.dead) continue;
        if (e.burnT > 0) e.burnT = 0;
        if (e.def.flying) {
          this.ctx.damage(e, SKILL_RAIN.airDps * dt, { ignoreArmor: true, silent: true });
        }
      }
    }
  }

  /** Mốc thời gian từ lần Gõ mõ gần nhất (cho phần vẽ). */
  advanceClock(dt: number): void {
    this.moT += dt;
  }

  debugResetCooldowns(): void {
    this.moCd = 0;
    this.trauCd = 0;
    this.rainCd = 0;
  }
}
