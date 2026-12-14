import { GAME, SKILL_MO, SKILL_TRAU } from '../data/config';
import { isUnstoppableBoss } from '../data/enemies';
import type { BattleContext } from './battle-context';
import { pushBack } from './knockback';

/** Kỹ năng chủ động của người chơi: Gõ mõ báo động và Gọi trâu (V1-SKL). Giữ trạng thái hồi chiêu. */
export class SkillSystem {
  moActive = 0;
  moCd = 0;
  moT = 10;
  /** hồi chiêu Gọi trâu còn lại (giây); 0 = sẵn sàng */
  trauCd = 0;
  /** số quái đã bị trâu húc trong trận (số liệu màn kết trận) */
  trauHits = 0;

  constructor(private readonly ctx: BattleContext) {}

  get hasTrau(): boolean {
    return !!this.ctx.level.skills?.trau;
  }

  canUseMo(): boolean {
    return this.ctx.phase === 'night' && this.moCd <= 0;
  }

  useMo(): boolean {
    if (!this.canUseMo()) return false;
    const { ctx } = this;
    this.moActive = SKILL_MO.durationSec;
    this.moCd = SKILL_MO.cooldownSec;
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
      ctx.damage(e, SKILL_TRAU.damage);
      if (e.dead) continue;
      if (isUnstoppableBoss(e.def)) {
        e.slowT = SKILL_TRAU.bossSlowSec;
        continue;
      }
      const cap = e.def.boss?.pushCapTiles ?? SKILL_TRAU.pushTiles;
      pushBack(ctx, e, cap);
    }
    this.trauCd = SKILL_TRAU.cooldownSec;
    this.trauHits += hits;
    const sc = ctx.grid.shrineCenter;
    const dir = Math.atan2(cy - sc.y, cx - sc.x);
    ctx.fx.ring(cx, cy, 0.3, SKILL_TRAU.radius, 0.6, 'rgba(139,90,43,0.9)', 4);
    ctx.fx.stampede(cx, cy, SKILL_TRAU.radius, dir);
    ctx.fx.dust(cx, cy, ctx.fx.profile.reduced ? 4 : 12, '#C9A877', 1.4);
    ctx.emit({ type: 'trau', x: tileX, y: tileY, hits });
    return true;
  }

  /** Giảm hồi chiêu/thời lượng theo thời gian (gọi một lần mỗi bước, sau khi tháp đã đọc `moActive`). */
  tick(dt: number): void {
    if (this.moActive > 0) this.moActive = Math.max(0, this.moActive - dt);
    if (this.moCd > 0) this.moCd = Math.max(0, this.moCd - dt);
    if (this.trauCd > 0) this.trauCd = Math.max(0, this.trauCd - dt);
  }

  /** Mốc thời gian từ lần Gõ mõ gần nhất (cho phần vẽ). */
  advanceClock(dt: number): void {
    this.moT += dt;
  }

  debugResetCooldowns(): void {
    this.moCd = 0;
    this.trauCd = 0;
  }
}
