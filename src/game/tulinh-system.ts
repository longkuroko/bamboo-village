/**
 * Hệ thống Nhiệm vụ & Triệu hồi Tứ Linh (Long – Lân – Quy – Phụng) + Tứ Linh Tụ Hội / Ấn Sơn Hà
 * cho Màn Ẩn Cuối — Đêm Hội Ngọc Vực.
 *
 * Chỉ kích hoạt khi `level.id === SECRET_LEVEL_ID`; các màn chiến dịch 1..16 hoàn toàn không bị ảnh hưởng.
 */
import { isUnstoppableBoss } from '../data/enemies';
import {
  KIM_QUY_MIN_SHRINE_HP,
  RONG_THAN_BOSS_FLAT,
  RONG_THAN_BOSS_HP_SHARE,
  RONG_THAN_BOSS_SLOW_SEC,
  RONG_THAN_DAMAGE,
  RONG_THAN_HEAL,
  RONG_THAN_STUN_SEC,
} from '../data/tulinh-balance';
import { GuardianId, SECRET_LEVEL_ID } from '../data/level-secret';
import { isTowerKind } from '../data/towers';
import type { BattleContext } from './battle-context';
import { pushBack } from './knockback';
import type { Enemy, Structure } from './types';

export type TulinhStatus = 'locked' | 'ready' | 'paidReady' | 'cooling';
export type SonHaStatus = 'locked' | 'ready' | 'cooling';

export interface TulinhSummonFx {
  id: GuardianId | 'sonHa';
  t: number;
  dur: number;
  /** tile coordinates the effect lands on (enemies struck by Rồng Thần, towers buffed by Kỳ Lân) */
  targets?: { x: number; y: number }[];
}

export const TULINH_DRAGON_COST = 200;

export const TULINH_COOLDOWN_SEC: Record<GuardianId, number> = {
  kyLan: 65,
  kimQuy: 70,
  phuongHoang: 80,
  rongThan: 100,
};

export const SON_HA_COOLDOWN_SEC = 90;

export const TULINH_KEYS: Record<GuardianId, string> = {
  kimQuy: 'z',
  kyLan: 'x',
  phuongHoang: 'c',
  rongThan: 'v',
};

export const SON_HA_KEY = 'b';

export const SON_HA_META = {
  title: 'Ấn Sơn Hà',
  power: 'Đẩy lùi & choáng quái trong 6,5 ô · Ngắt chiêu Boss 1s · Vá luỹ tre',
} as const;

export const TULINH_META: Record<GuardianId, { title: string; power: string }> = {
  kimQuy: {
    title: 'Kim Quy',
    power: 'Khiên bất tử Đình 8s · Hồi +5 máu · Vá luỹ tre',
  },
  kyLan: {
    title: 'Kỳ Lân',
    power: '+45% tốc & sát thương tháp 6s · Choáng quanh Đình',
  },
  phuongHoang: {
    title: 'Phượng Hoàng',
    power: 'Mưa lửa toàn sân · Hồi toàn bộ Dân quân · Giảm 50% hồi chiêu',
  },
  rongThan: {
    title: 'Rồng Thần',
    power: 'Lôi đình giáng toàn màn (700 sát thương, Boss mất thêm 18% máu) · Choáng 2,5s · Hồi +3 máu Đình',
  },
};

export interface TulinhHooks {
  healShrine(amount: number): void;
  healAndRebuildWalls(cells: readonly number[]): number;
  reviveMilitia(): number;
  halveCooldowns(): void;
  maxShrineHp(): number;
}

export class TulinhSystem {
  readonly enabled: boolean;
  readonly states: Record<GuardianId, 'locked' | 'ready' | 'paidReady'> = {
    kimQuy: 'locked',
    kyLan: 'locked',
    phuongHoang: 'locked',
    rongThan: 'locked',
  };
  readonly cooldowns: Record<GuardianId, number> = {
    kimQuy: 0,
    kyLan: 0,
    phuongHoang: 0,
    rongThan: 0,
  };
  readonly missionCompleted: Record<GuardianId, boolean> = {
    kimQuy: false,
    kyLan: false,
    phuongHoang: false,
    rongThan: false,
  };

  shrineShieldT = 0;
  qilinBuffT = 0;
  convergenceActive = false;
  sonHaState: 'locked' | 'ready' = 'locked';
  sonHaCd = 0;

  ancientTreeReachedShrine = false;
  bloodMoonLoss = 0;
  readonly brokenWallCells: number[] = [];
  readonly activeFx: TulinhSummonFx[] = [];

  constructor(
    private readonly ctx: BattleContext,
    private readonly hooks: TulinhHooks,
  ) {
    this.enabled = ctx.level.id === SECRET_LEVEL_ID;
  }

  get bossDamageMul(): number {
    return this.enabled && this.convergenceActive ? 1.15 : 1;
  }

  cooldownMax(id: GuardianId): number {
    return TULINH_COOLDOWN_SEC[id] * this.ctx.blessings.skillCooldownMul;
  }

  get sonHaCooldownMax(): number {
    return SON_HA_COOLDOWN_SEC * this.ctx.blessings.skillCooldownMul;
  }

  displayStatus(id: GuardianId): TulinhStatus {
    if (this.states[id] === 'locked') return 'locked';
    if (this.cooldowns[id] > 0) return 'cooling';
    return this.states[id];
  }

  displaySonHaStatus(): SonHaStatus {
    if (this.sonHaState === 'locked') return 'locked';
    if (this.sonHaCd > 0) return 'cooling';
    return 'ready';
  }

  isActive(id: GuardianId): boolean {
    if (id === 'kimQuy') return this.shrineShieldT > 0;
    if (id === 'kyLan') return this.qilinBuffT > 0;
    return false;
  }

  tick(dt: number): void {
    if (!this.enabled) return;
    if (this.shrineShieldT > 0) this.shrineShieldT = Math.max(0, this.shrineShieldT - dt);
    if (this.qilinBuffT > 0) this.qilinBuffT = Math.max(0, this.qilinBuffT - dt);
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
      if (this.cooldowns[id] > 0) this.cooldowns[id] = Math.max(0, this.cooldowns[id] - dt);
    }
    if (this.sonHaCd > 0) this.sonHaCd = Math.max(0, this.sonHaCd - dt);
    for (let i = this.activeFx.length - 1; i >= 0; i--) {
      this.activeFx[i].t += dt;
      if (this.activeFx[i].t >= this.activeFx[i].dur) this.activeFx.splice(i, 1);
    }
  }

  private unlockFree(id: GuardianId): void {
    if (!this.enabled) return;
    this.missionCompleted[id] = true;
    if (this.states[id] === 'locked' || this.states[id] === 'paidReady') {
      this.states[id] = 'ready';
      this.ctx.emit({ type: 'tulinhUnlock', id, paid: false });
    }
  }

  onWallDestroyed(cell: number): void {
    if (!this.enabled) return;
    if (!this.brokenWallCells.includes(cell)) this.brokenWallCells.push(cell);
  }

  onStructureUpgraded(structures: readonly Structure[]): void {
    if (!this.enabled || this.missionCompleted.phuongHoang) return;
    let tier3Count = 0;
    let hasForge3 = false;
    for (const s of structures) {
      if (!isTowerKind(s.kind) || s.level < 3) continue;
      tier3Count++;
      if (s.kind === 'forge') hasForge3 = true;
    }
    if (tier3Count >= 3 && hasForge3) {
      this.unlockFree('phuongHoang');
    }
  }

  onEnemyReachedShrine(e: Enemy): void {
    if (!this.enabled) return;
    if (e.kind === 'boss-ancient-tree') this.ancientTreeReachedShrine = true;
  }

  onShrineDamaged(dmg: number, waveIndex: number): void {
    if (!this.enabled) return;
    if (waveIndex >= 11 && waveIndex <= 14) {
      this.bloodMoonLoss += dmg;
    }
  }

  onEnemyKilled(e: Enemy): void {
    if (!this.enabled) return;
    if (e.kind === 'boss-ancient-tree' && !this.ancientTreeReachedShrine && !this.missionCompleted.kyLan) {
      this.unlockFree('kyLan');
    }
  }

  onBossPhase2(e: Enemy, shrineHp: number): void {
    if (!this.enabled) return;
    if (e.kind === 'boss-nine-tail' && this.states.rongThan === 'locked' && shrineHp <= 10) {
      this.states.rongThan = 'paidReady';
      this.ctx.emit({ type: 'tulinhUnlock', id: 'rongThan', paid: true });
    }
  }

  onWaveCleared(waveCompleted: number, shrineHp: number): void {
    if (!this.enabled) return;
    if (waveCompleted === 5 && shrineHp >= KIM_QUY_MIN_SHRINE_HP && !this.missionCompleted.kimQuy) {
      this.unlockFree('kimQuy');
    }
    if (waveCompleted === 14) {
      if (this.bloodMoonLoss <= 5 && !this.missionCompleted.rongThan) {
        this.unlockFree('rongThan');
      }
      if (
        !this.convergenceActive
        && this.missionCompleted.kimQuy
        && this.missionCompleted.kyLan
        && this.missionCompleted.phuongHoang
        && this.missionCompleted.rongThan
      ) {
        this.convergenceActive = true;
        this.sonHaState = 'ready';
        this.hooks.healShrine(2);
        const c = this.ctx.grid.shrineCenter;
        this.ctx.fx.ring(c.x, c.y, 0.4, 5, 1.1, 'rgba(243,203,107,0.95)', 5);
        this.ctx.fx.sparks(c.x, c.y, 24, '#8CE8D8');
        this.ctx.emit({ type: 'tulinhConvergence' });
      }
    }
  }

  summon(id: GuardianId): { ok: boolean; reason?: string } {
    if (!this.enabled) return { ok: false };
    const st = this.states[id];
    if (st === 'locked') return { ok: false, reason: 'Chưa mở khoá Linh Thú này' };
    if (this.cooldowns[id] > 0) {
      return { ok: false, reason: `${TULINH_META[id].title} đang hồi chiêu (${Math.ceil(this.cooldowns[id])}s)` };
    }

    if (st === 'paidReady') {
      if (this.ctx.bamboo < TULINH_DRAGON_COST) {
        return { ok: false, reason: `Cần ${TULINH_DRAGON_COST} tre để đánh thức Rồng Thần` };
      }
      this.ctx.bamboo -= TULINH_DRAGON_COST;
    }

    this.cooldowns[id] = this.cooldownMax(id);
    const c = this.ctx.grid.shrineCenter;
    const targets = this.collectTargets(id);

    if (id === 'kimQuy') {
      this.shrineShieldT = 8;
      this.hooks.healShrine(5);
      const patched = this.hooks.healAndRebuildWalls(this.brokenWallCells);
      this.brokenWallCells.length = 0;
      this.ctx.fx.ring(c.x, c.y, 0.3, 3.6, 0.9, 'rgba(88,214,184,0.95)', 5);
      this.ctx.fx.sparks(c.x, c.y, 18, '#58D6B8');
      this.ctx.fx.text(c.x, c.y - 1.2, patched > 0 ? 'Kim Quy · Khiên 8s & Vá luỹ!' : 'Kim Quy · Khiên 8s!', '#8CE8D8', 18, 1.2, true);
    } else if (id === 'kyLan') {
      this.qilinBuffT = 6;
      const r2 = 5.5 * 5.5;
      for (const e of this.ctx.enemies) {
        if (e.dead) continue;
        const dx = e.x - c.x;
        const dy = e.y - c.y;
        if (dx * dx + dy * dy <= r2) {
          e.stunT = Math.max(e.stunT, 2.0);
        }
      }
      this.ctx.fx.ring(c.x, c.y, 0.4, 5.5, 0.9, 'rgba(240,185,58,0.95)', 5);
      this.ctx.fx.sparks(c.x, c.y, 20, '#F3CB6B');
      this.ctx.fx.text(c.x, c.y - 1.2, 'Kỳ Lân · +45% Tháp!', '#F3CB6B', 18, 1.2, true);
    } else if (id === 'phuongHoang') {
      this.hooks.reviveMilitia();
      this.hooks.halveCooldowns();
      for (const e of [...this.ctx.enemies]) {
        if (e.dead) continue;
        if (!e.def.burnImmune) {
          e.burnDps = Math.max(e.burnDps, 45);
          e.burnT = Math.max(e.burnT, 4);
        }
        this.ctx.damage(e, 150, { ignoreArmor: true, silent: true });
      }
      this.ctx.fx.ring(c.x, c.y, 0.5, 9, 1.0, 'rgba(232,84,50,0.9)', 5);
      this.ctx.fx.sparks(c.x, c.y, 26, '#E85432');
      this.ctx.fx.text(c.x, c.y - 1.2, 'Phượng Hoàng · Mưa Lửa!', '#FF8A65', 18, 1.2, true);
    } else {
      // Rồng Thần: Lôi đình toàn màn hình
      for (const e of [...this.ctx.enemies]) {
        if (e.dead) continue;
        const dmg = e.def.isBoss ? RONG_THAN_BOSS_FLAT + e.maxHp * RONG_THAN_BOSS_HP_SHARE : RONG_THAN_DAMAGE;
        this.ctx.damage(e, dmg, { ignoreArmor: true });
        if (e.dead) continue;
        if (isUnstoppableBoss(e.def)) {
          e.slowT = Math.max(e.slowT, RONG_THAN_BOSS_SLOW_SEC);
        } else {
          pushBack(this.ctx, e, 3);
          e.stunT = Math.max(e.stunT, RONG_THAN_STUN_SEC);
        }
      }
      this.hooks.healShrine(RONG_THAN_HEAL);
      this.ctx.fx.ring(c.x, c.y, 0.6, 11, 1.0, 'rgba(76,212,192,0.95)', 5);
      this.ctx.fx.sparks(c.x, c.y, 28, '#4CD4C0');
      this.ctx.fx.text(c.x, c.y - 1.2, 'Rồng Thần · Lôi Đình!', '#8CE8D8', 20, 1.3, true);
    }

    this.activeFx.push({ id, t: 0, dur: id === 'rongThan' ? 1.9 : 1.6, targets });
    this.ctx.emit({ type: 'tulinhSummon', id });
    return { ok: true };
  }

  /** Tile positions the visual effect should land on, captured before damage removes any enemy. */
  private collectTargets(id: GuardianId): { x: number; y: number }[] {
    if (id === 'rongThan') {
      return this.ctx.enemies.filter((e) => !e.dead).map((e) => ({ x: e.x + e.ox, y: e.y + e.oy }));
    }
    if (id === 'kyLan') {
      return this.ctx.structures.filter((s) => isTowerKind(s.kind)).map((s) => ({ x: s.x, y: s.y }));
    }
    return [];
  }

  summonSonHa(): { ok: boolean; reason?: string } {
    if (!this.enabled) return { ok: false };
    if (this.sonHaState === 'locked') return { ok: false, reason: 'Cần hoàn thành đủ 4/4 nhiệm vụ Tứ Linh trước' };
    if (this.sonHaCd > 0) return { ok: false, reason: `Ấn Sơn Hà đang hồi chiêu (${Math.ceil(this.sonHaCd)}s)` };

    this.sonHaCd = this.sonHaCooldownMax;
    const c = this.ctx.grid.shrineCenter;
    const r2 = 6.5 * 6.5;
    for (const e of this.ctx.enemies) {
      if (e.dead) continue;
      const dx = e.x - c.x;
      const dy = e.y - c.y;
      if (dx * dx + dy * dy > r2) continue;
      if (isUnstoppableBoss(e.def)) {
        e.stunT = Math.max(e.stunT, 1.0);
        e.slowT = Math.max(e.slowT, 3.5);
      } else {
        pushBack(this.ctx, e, 3);
        e.stunT = Math.max(e.stunT, 2.5);
      }
    }
    this.hooks.healAndRebuildWalls([]);
    this.ctx.fx.ring(c.x, c.y, 0.3, 6.5, 1.1, 'rgba(200,62,43,0.95)', 6, 'rgba(243,203,107,0.2)');
    this.ctx.fx.sparks(c.x, c.y, 32, '#F3CB6B');
    this.ctx.fx.text(c.x, c.y - 1.3, 'Ấn Sơn Hà · Trấn ải!', '#FFF8EA', 22, 1.4, true);
    this.activeFx.push({ id: 'sonHa', t: 0, dur: 1.8 });
    this.ctx.emit({ type: 'tulinhSummon', id: 'sonHa' });
    return { ok: true };
  }

  missionHint(id: GuardianId, structures: readonly Structure[], waveIndex: number, shrineHp: number): string {
    const st = this.displayStatus(id);
    const cdMax = Math.round(this.cooldownMax(id));
    if (st === 'cooling') {
      return `Đang hồi chiêu (${Math.ceil(this.cooldowns[id])}s / ${cdMax}s) · ${TULINH_META[id].power}`;
    }
    if (st === 'ready') return `Sẵn sàng (hồi ${cdMax}s) · ${TULINH_META[id].power}`;
    if (st === 'paidReady') return `Thức tỉnh (${TULINH_DRAGON_COST} tre · hồi ${cdMax}s) · ${TULINH_META[id].power}`;

    if (id === 'kimQuy') {
      return `Xong Đợt 5 giữ Đình ≥ ${KIM_QUY_MIN_SHRINE_HP} máu (Đ${Math.min(waveIndex, 5)}/5 · Đình ${shrineHp})`;
    }
    if (id === 'kyLan') {
      return this.ancientTreeReachedShrine
        ? 'Mộc Tinh đã chạm Đình — lỡ nhiệm vụ'
        : 'Hạ Mộc Tinh Cổ Thụ (Đ5) trước khi chạm Đình';
    }
    if (id === 'phuongHoang') {
      let tier3 = 0;
      let hasForge3 = false;
      for (const s of structures) {
        if (!isTowerKind(s.kind) || s.level < 3) continue;
        tier3++;
        if (s.kind === 'forge') hasForge3 = true;
      }
      return `Nâng 3 tháp Cấp 3 có Lò rèn (${tier3}/3 · Lò C3: ${hasForge3 ? 'Có' : 'Chưa'})`;
    }
    return `Đ11–14 Đình mất ≤ 5 máu (đã mất ${this.bloodMoonLoss}/5)`;
  }

  sonHaHint(): string {
    const st = this.displaySonHaStatus();
    const cdMax = Math.round(this.sonHaCooldownMax);
    if (st === 'locked') return 'Cần hoàn thành đủ 4/4 nhiệm vụ Tứ Linh trước';
    if (st === 'cooling') return `Đang hồi chiêu (${Math.ceil(this.sonHaCd)}s / ${cdMax}s) · ${SON_HA_META.power}`;
    return `Sẵn sàng (hồi ${cdMax}s) · ${SON_HA_META.power}`;
  }

  /** Debug: mở sẵn cả 4 Tứ Linh + Ấn Sơn Hà để kiểm thử ngay. */
  debugUnlockAll(): void {
    if (!this.enabled) return;
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
      this.missionCompleted[id] = true;
      this.states[id] = 'ready';
      this.cooldowns[id] = 0;
    }
    this.convergenceActive = true;
    this.sonHaState = 'ready';
    this.sonHaCd = 0;
  }

  debugResetCooldowns(): void {
    if (!this.enabled) return;
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
      this.cooldowns[id] = 0;
    }
    this.sonHaCd = 0;
  }
}
