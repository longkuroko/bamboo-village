import { GAME } from '../data/config';
import { BOSS_PHASE2, BossAbility, BossPhaseDef } from '../data/enemies';
import { isTowerKind } from '../data/towers';
import type { BattleContext } from './battle-context';
import type { EnemyFactory } from './enemy-factory';
import { idx, inBounds, isWalkable, tx, ty } from './grid';
import type { Enemy, MilitiaUnit, Structure } from './types';

/** Lấy cấu hình pha hiện tại của boss (nếu đã qua pha 1). */
export function activeBossPhaseDef(e: Enemy): BossPhaseDef | null {
  const phases = e.def.boss?.phases;
  if (!phases || e.bossPhase <= 1) return null;
  return phases[Math.min(e.bossPhase - 2, phases.length - 1)] ?? null;
}

/** Hệ số tốc độ do pha boss hiện tại. */
export function bossPhaseSpeedMul(e: Enemy): number {
  const ph = activeBossPhaseDef(e);
  if (ph?.speedMul !== undefined) return ph.speedMul;
  return e.def.isBoss && e.bossPhase >= 2 ? BOSS_PHASE2.speedMul : 1;
}

/** Hệ số phá luỹ do pha boss hiện tại. */
export function bossPhaseBreakMul(e: Enemy): number {
  return activeBossPhaseDef(e)?.breakRateMul ?? 1;
}

/** Giáp hiệu lực của quái (có tính trường hợp pha 2 làm nứt đá giảm giáp như Gấu Đá Tảng). */
export function effectiveArmor(e: Enemy): number {
  const ph = activeBossPhaseDef(e);
  if (ph?.armorOverride !== undefined) return ph.armorOverride;
  return e.def.armor;
}

/** Hệ số giảm hồi chiêu kỹ năng khi boss sang pha cao hơn. */
export function bossAbilityCdMul(e: Enemy): number {
  const ph = activeBossPhaseDef(e);
  if (ph?.abilityCdMul !== undefined) return ph.abilityCdMul;
  return e.bossPhase >= 2 ? 0.5 : 1;
}

/** Hào quang Cua tướng: tăng giáp cho Tôm binh đứng trong bán kính che chắn. */
export function crabArmorBonus(ctx: BattleContext, target: Enemy): number {
  if (target.def.flying || target.kind !== 'shrimp') return 0;
  let bonus = 0;
  for (const ally of ctx.enemies) {
    if (ally.dead || ally === target || !ally.def.shieldAuraRadius || !ally.def.shieldArmorBonus) continue;
    const dx = target.x - ally.x;
    const dy = target.y - ally.y;
    if (dx * dx + dy * dy <= ally.def.shieldAuraRadius * ally.def.shieldAuraRadius) {
      bonus = Math.max(bonus, ally.def.shieldArmorBonus);
    }
  }
  return bonus;
}

/** Hệ số tăng tốc từ hào quang Boss (vd Chuột Chúa Kho Thóc buff Chuột đồng, Sơn Lâm Hắc Hùng buff quái đất). */
export function bossAuraSpeedMul(ctx: BattleContext, target: Enemy): number {
  let mul = 1;
  for (const b of ctx.enemies) {
    if (b.dead || b === target || !b.def.boss) continue;
    for (const ab of b.def.boss.abilities) {
      if (ab.type !== 'auraHaste') continue;
      if (ab.targetKind && target.kind !== ab.targetKind) continue;
      if (!ab.targetKind && target.def.flying) continue;
      const dx = target.x - b.x;
      const dy = target.y - b.y;
      if (dx * dx + dy * dy <= ab.radius * ab.radius) {
        mul = Math.max(mul, ab.speedMul);
      }
    }
  }
  return mul;
}

/** Kiểm tra xem quái có kỹ năng húc vỡ luỹ khi lao không (Heo Rừng Nanh Bạc). */
export function getRamBreakAbility(e: Enemy): Extract<BossAbility, { type: 'ramBreakWall' }> | null {
  const list = e.def.boss?.abilities;
  if (!list) return null;
  for (const ab of list) if (ab.type === 'ramBreakWall') return ab;
  return null;
}

/** Khởi tạo thời gian hồi chiêu ban đầu cho các kỹ năng định kỳ của boss. */
export function initBossAbilityCds(e: Enemy): number[] {
  const list = e.def.boss?.abilities;
  if (!list) return [];
  return list.map((ab) => {
    switch (ab.type) {
      case 'spawnBrood': return ab.intervalSec;
      case 'leapWall': return ab.cooldownSec * 0.45;
      case 'stunMilitia': return ab.cooldownSec * 0.5;
      case 'mudDisableTower': return ab.cooldownSec * 0.4;
      case 'floodSurge': return ab.cooldownSec * 0.45;
      case 'quakeBreakWalls': return ab.cooldownSec * 0.4;
      case 'rallyAllies': return ab.cooldownSec * 0.45;
      default: return 0;
    }
  });
}

/** Đồng bộ hồi chiêu khi boss vừa chuyển pha (giữ tương thích broodT cho test cũ). */
export function onBossPhaseAdvanced(e: Enemy): void {
  const cdMul = bossAbilityCdMul(e);
  const list = e.def.boss?.abilities ?? [];
  for (let i = 0; i < list.length; i++) {
    const ab = list[i];
    if (ab.type === 'spawnBrood') {
      const cap = ab.intervalSec * cdMul;
      e.abilityCds[i] = Math.min(e.abilityCds[i] ?? cap, cap);
      e.broodT = Math.min(e.broodT, cap);
    } else if (ab.type === 'leapWall' || ab.type === 'stunMilitia' || ab.type === 'mudDisableTower' || ab.type === 'floodSurge' || ab.type === 'quakeBreakWalls' || ab.type === 'rallyAllies') {
      const cap = ab.cooldownSec * cdMul;
      e.abilityCds[i] = Math.min(e.abilityCds[i] ?? cap, cap);
    }
  }
}

/**
 * Thử vồ vượt qua 1 ô luỹ đơn (Cọp Ba Móng / Cọp Rừng Chúa):
 * Chỉ nhảy được khi ô kế trước là luỹ tre và ô ngay sau luỹ theo đúng hướng đó là ô đi được KHÔNG có luỹ.
 * Luỹ 2 lớp liền nhau hoặc ô Cản sẽ chặn cú vồ.
 */
function tryLeapWall(ctx: BattleContext, e: Enemy): boolean {
  if (e.state !== 'break' || e.wall < 0) return false;
  const fx = tx(e.from);
  const fy = ty(e.from);
  const wx = tx(e.wall);
  const wy = ty(e.wall);
  const dx = wx - fx;
  const dy = wy - fy;
  const lx = wx + dx;
  const ly = wy + dy;
  if (!inBounds(lx, ly)) return false;
  const land = idx(lx, ly);
  if (!isWalkable(ctx.grid, land)) return false;
  const afterWall = ctx.structAt[land];
  if (afterWall && afterWall.kind === 'wall' && afterWall.hp > 0) return false;

  // Thực hiện cú vồ qua luỹ
  e.from = land;
  e.to = land;
  e.t = 0;
  e.entered = true;
  e.state = 'move';
  e.wall = -1;
  e.x = lx + 0.5;
  e.y = ly + 0.5;
  e.hist.push(land);
  if (e.hist.length > 64) e.hist.splice(0, e.hist.length - 64);
  ctx.fx.dust(wx + 0.5, wy + 0.5, 8, '#C9A877', 0.5);
  ctx.fx.ring(lx + 0.5, ly + 0.5, 0.15, 0.85, 0.35, 'rgba(227,167,47,0.9)', 3);
  ctx.fx.text(lx + 0.5, ly + 0.1, 'Vồ luỹ!', '#F3CB6B', 14, 0.75, true);
  return true;
}

/** Đập đất / gầm làm choáng Dân quân trong bán kính. */
function tryStunMilitia(ctx: BattleContext, militia: readonly MilitiaUnit[], e: Enemy, radius: number, stunSec: number): boolean {
  const r2 = radius * radius;
  let hit = 0;
  for (const u of militia) {
    if (u.dead) continue;
    const dx = u.x - e.x;
    const dy = u.y - e.y;
    if (dx * dx + dy * dy <= r2) {
      u.stunT = Math.max(u.stunT, stunSec);
      hit++;
    }
  }
  if (hit > 0) {
    ctx.fx.ring(e.x, e.y, 0.2, radius, 0.45, 'rgba(179,58,43,0.85)', 3);
    ctx.fx.dust(e.x, e.y, 8, '#C9A877', 0.45);
    ctx.fx.text(e.x, e.y - 0.55, 'Choáng!', '#FF8A65', 14, 0.7, true);
    return true;
  }
  return false;
}

/** Quẫy bùn (Cá Trê Tinh Pha 2): phủ bùn tạm tắt 1 tháp tấn công gần nhất trong bán kính. */
function tryMudDisableTower(ctx: BattleContext, e: Enemy, radius: number, disableSec: number): boolean {
  const r2 = radius * radius;
  let best: Structure | null = null;
  let bestD2 = Infinity;
  for (const s of ctx.structures) {
    if (!isTowerKind(s.kind) || s.kind === 'drum' || s.kind === 'farm') continue;
    if ((s.disabledT ?? 0) > 0.2) continue;
    const dx = s.x + 0.5 - e.x;
    const dy = s.y + 0.5 - e.y;
    const d2 = dx * dx + dy * dy;
    if (d2 <= r2 && d2 < bestD2) {
      bestD2 = d2;
      best = s;
    }
  }
  if (!best) return false;
  best.disabledT = Math.max(best.disabledT ?? 0, disableSec);
  ctx.fx.ring(e.x, e.y, 0.25, 1.4, 0.4, 'rgba(92,70,46,0.85)', 4);
  ctx.fx.dust(best.x + 0.5, best.y + 0.4, 10, '#6B5238', 0.55);
  ctx.fx.text(best.x + 0.5, best.y + 0.05, 'Bùn lấp!', '#E0B884', 15, 0.9, true);
  ctx.emit({ type: 'mudTower', x: best.x, y: best.y });
  return true;
}

/** Lũ dâng (Thuồng luồng Pha 2+): làm ngập tạm thời các ô Đường trống gần Boss để giảm tốc/dập lửa. */
function tryFloodSurge(ctx: BattleContext, e: Enemy, tileCount: number, durationSec: number): boolean {
  const candidates: { cell: number; d2: number }[] = [];
  for (let i = 0; i < ctx.grid.kind.length; i++) {
    if (ctx.grid.kind[i] !== 'road') continue;
    const s = ctx.structAt[i];
    if (s && s.kind === 'wall' && s.hp > 0) continue;
    const dx = tx(i) + 0.5 - e.x;
    const dy = ty(i) + 0.5 - e.y;
    const d2 = dx * dx + dy * dy;
    if (d2 <= 16) candidates.push({ cell: i, d2 });
  }
  if (!candidates.length) return false;
  candidates.sort((a, b) => a.d2 - b.d2);
  let applied = 0;
  for (const c of candidates) {
    if (applied >= tileCount) break;
    ctx.floodTimers.set(c.cell, Math.max(ctx.floodTimers.get(c.cell) ?? 0, durationSec));
    ctx.fx.ring(tx(c.cell) + 0.5, ty(c.cell) + 0.5, 0.1, 0.75, 0.5, 'rgba(47,75,110,0.85)', 3);
    applied++;
  }
  if (applied > 0) {
    ctx.fx.text(e.x, e.y - 0.6, 'Lũ dâng!', '#9FF6EA', 15, 0.9, true);
    ctx.emit({ type: 'floodSurge', count: applied });
  }
  return applied > 0;
}

/** Địa chấn phá luỹ / Hồ Hoả: gây sát thương lên toàn bộ Luỹ tre trong bán kính + làm choáng nhẹ dân quân. */
function tryQuakeBreakWalls(
  ctx: BattleContext,
  militia: readonly MilitiaUnit[],
  e: Enemy,
  radius: number,
  wallDamage: number,
  stunSec = 0,
): boolean {
  const r2 = radius * radius;
  let hits = 0;
  let militiaHits = 0;
  for (let i = ctx.structures.length - 1; i >= 0; i--) {
    const s = ctx.structures[i];
    if (s.kind !== 'wall') continue;
    const dx = s.x + 0.5 - e.x;
    const dy = s.y + 0.5 - e.y;
    if (dx * dx + dy * dy > r2) continue;
    s.hp -= wallDamage;
    s.hitT = 0;
    hits++;
    if (s.hp <= 0) {
      ctx.fx.decal('collapse', s.x + 0.5, s.y + 0.5, 0.9);
      ctx.fx.leaves(s.x + 0.5, s.y + 0.4, 10);
      ctx.fx.dust(s.x + 0.5, s.y + 0.6, 10);
      ctx.removeStructure(s);
      ctx.emit({ type: 'wallBreak' });
    }
  }
  if (stunSec > 0) {
    for (const u of militia) {
      if (u.dead) continue;
      const dx = u.x - e.x;
      const dy = u.y - e.y;
      if (dx * dx + dy * dy <= r2) {
        u.stunT = Math.max(u.stunT, stunSec);
        militiaHits++;
      }
    }
  }
  if (hits === 0 && militiaHits === 0) return false;
  ctx.fx.ring(e.x, e.y, 0.2, radius, 0.55, 'rgba(179,58,43,0.9)', 4, 'rgba(179,58,43,0.16)');
  ctx.fx.dust(e.x, e.y, 12, '#8B5A2B', 0.6);
  ctx.fx.text(e.x, e.y - 0.65, e.kind === 'boss-nine-tail' ? 'Hồ Hoả!' : 'Địa chấn!', '#FF8A65', 15, 0.9, true);
  return true;
}

/** Hồ Yêu Hiệu Triệu (Cửu Vĩ Yêu Hồ): cường hoá toàn bộ đàn quái đang có trên sân. */
function tryRallyAllies(ctx: BattleContext, e: Enemy, durationSec: number): boolean {
  let count = 0;
  for (const ally of ctx.enemies) {
    if (ally.dead) continue;
    ally.rallyT = Math.max(ally.rallyT, durationSec);
    count++;
  }
  if (count === 0) return false;
  ctx.fx.ring(e.x, e.y, 0.3, 2.8, 0.65, 'rgba(200,62,43,0.95)', 4, 'rgba(243,203,107,0.2)');
  ctx.fx.sparks(e.x, e.y, 14, '#F3CB6B');
  ctx.fx.text(e.x, e.y - 0.75, 'Hồ Yêu Hiệu Triệu!', '#F3CB6B', 16, 1.1, true);
  ctx.emit({ type: 'bossRally', kind: e.kind, count });
  return true;
}

/** Cập nhật toàn bộ kỹ năng định kỳ của boss trong khung hình dt. */
export function tickBossAbilities(
  ctx: BattleContext,
  factory: EnemyFactory,
  militia: readonly MilitiaUnit[],
  e: Enemy,
  dt: number,
): void {
  if (!e.def.isBoss) return;
  const cfg = e.def.boss;
  if (!cfg) {
    // Fallback cho boss cũ chưa gắn BossConfig
    const interval = e.bossPhase >= 2 ? BOSS_PHASE2.broodIntervalSec : GAME.bossSpawnIntervalSec;
    e.broodT -= dt;
    if (e.broodT <= 0) {
      e.broodT += interval;
      factory.spawnBrood(e, 2);
    }
    return;
  }

  const cdMul = bossAbilityCdMul(e);
  for (let i = 0; i < cfg.abilities.length; i++) {
    const ab = cfg.abilities[i];
    if (ab.type === 'spawnBrood') {
      const interval = ab.intervalSec * cdMul;
      const cur = (e.abilityCds[i] ?? interval) - dt;
      if (cur <= 0) {
        e.abilityCds[i] = cur + interval;
        e.broodT = e.abilityCds[i];
        factory.spawnBrood(e, ab.count, ab.kind);
      } else {
        e.abilityCds[i] = cur;
        e.broodT = cur;
      }
    } else if (ab.type === 'leapWall') {
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && e.state === 'break' && tryLeapWall(ctx, e)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    } else if (ab.type === 'stunMilitia') {
      if (ab.minPhase && e.bossPhase < ab.minPhase) continue;
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && tryStunMilitia(ctx, militia, e, ab.radius, ab.stunSec)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    } else if (ab.type === 'mudDisableTower') {
      if (ab.minPhase && e.bossPhase < ab.minPhase) continue;
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && tryMudDisableTower(ctx, e, ab.radius, ab.disableSec)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    } else if (ab.type === 'floodSurge') {
      if (ab.minPhase && e.bossPhase < ab.minPhase) continue;
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && tryFloodSurge(ctx, e, ab.tileCount, ab.durationSec)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    } else if (ab.type === 'quakeBreakWalls') {
      if (ab.minPhase && e.bossPhase < ab.minPhase) continue;
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && tryQuakeBreakWalls(ctx, militia, e, ab.radius, ab.wallDamage, ab.stunSec)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    } else if (ab.type === 'rallyAllies') {
      if (ab.minPhase && e.bossPhase < ab.minPhase) continue;
      const cur = Math.max(0, (e.abilityCds[i] ?? 0) - dt);
      e.abilityCds[i] = cur;
      if (cur <= 0 && tryRallyAllies(ctx, e, ab.durationSec)) {
        e.abilityCds[i] = ab.cooldownSec * cdMul;
      }
    }
  }
  if (e.bossPhase >= 2 && Math.random() < dt * 6) ctx.fx.smoke(e.x, e.y, 0.35);
}

/** Kích hoạt hiệu ứng khi boss bị hạ (đẻ bầy cuối hoặc tách thân). */
export function onBossDefeated(factory: EnemyFactory, e: Enemy): void {
  const cfg = e.def.boss;
  if (!cfg) {
    if (e.def.isBoss) factory.spawnBrood(e, 4);
    return;
  }
  for (const ab of cfg.abilities) {
    if (ab.type === 'spawnBrood' && ab.onDeath && ab.onDeath > 0) {
      factory.spawnBrood(e, ab.onDeath, ab.kind);
    } else if (ab.type === 'splitOnDeath' && ab.count > 0) {
      factory.spawnBrood(e, ab.count, ab.kind);
    }
  }
}
