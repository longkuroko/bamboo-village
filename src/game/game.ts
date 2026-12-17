import { BlessingId, BlessingModifiers, compileBlessings } from '../data/blessings';
import { GAME, RICE } from '../data/config';
import { DIFFICULTIES, Difficulty, DifficultyDef, startBambooFor } from '../data/difficulty';
import { BOSS_PHASE2, EnemyKind, bossTierOf } from '../data/enemies';
import { FEATURES } from '../data/features';
import { GuardianId, MoonPhaseInfo, secretMoonPhaseForWave } from '../data/level-secret';
import { LevelDef } from '../data/levels';
import {
  BuildKind, TOWERS, isTowerKind,
} from '../data/towers';
import type { BattleContext } from './battle-context';
import { crabArmorBonus, effectiveArmor, onBossDefeated, onBossPhaseAdvanced } from './boss-abilities';
import { BuildingSystem } from './building';
import { Combat } from './combat';
import { EnemyFactory } from './enemy-factory';
import { EnemyMovement } from './enemy-movement';
import { Fx } from './fx';
export { turnToward } from './geometry';
import { MilitiaSystem } from './militia';
import { Navigator } from './navigator';
import { SkillSystem } from './skills';
import { TulinhSystem } from './tulinh-system';
import { SpawnOrder, WaveSpawner } from './wave-spawner';
import type { Enemy, GameEvent, MilitiaUnit, Phase, PlaceCheck, Projectile, Structure } from './types';
import { Grid, isWalkable, parseMap } from './grid';
import { WallInfo } from './path';

export type { Enemy, GameEvent, MilitiaUnit, PlaceCheck, Phase, Projectile, Structure } from './types';

/** V1-VIS-01: nháy sáng khi trúng đòn ≤ 80 ms (≤ 5 khung ở 60 fps). */
const HIT_FLASH_SEC = 0.075;

export class Game implements BattleContext {
  readonly level: LevelDef;
  readonly difficulty: Difficulty;
  readonly diff: DifficultyDef;
  readonly blessings: BlessingModifiers;
  readonly maxShrineHp: number;
  readonly grid: Grid;
  readonly fx = new Fx();
  private readonly skills = new SkillSystem(this);
  private readonly navigator: Navigator;
  private readonly combat: Combat;
  private readonly building: BuildingSystem;
  private readonly factory: EnemyFactory;
  private readonly movement: EnemyMovement;
  private readonly militiaSystem: MilitiaSystem;
  readonly tulinh: TulinhSystem;

  phase: Phase = 'day';
  time = 0;
  bamboo: number;
  rice: number;
  repairCd = 0;
  shrineHp: number = GAME.shrineHp;
  private firstShrineHitUsed = false;
  waveIndex = 0;
  waveActive = false;
  intermission: number | null = null;
  /** 0 = ngày, 1 = đêm */
  night = 0;
  dawnT = 0;
  loseT = 0;
  stars = 0;
  shrineHitT = 10;
  bossAnnounced = false;
  private bossDragonClimaxFired = false;
  private readonly announcedBossIds = new Set<number>();

  readonly floodTimers = new Map<number, number>();
  structures: Structure[] = [];
  structAt: (Structure | undefined)[];
  enemies: Enemy[] = [];

  private readonly spawner = new WaveSpawner();
  private previewGatesOverride: readonly number[] | null = null;

  /** Giữ tên cũ: tests/difficulty.test.ts đẩy lệnh thẳng vào hàng đợi debug. */
  get debugQueue(): SpawnOrder[] {
    return this.spawner.debugQueue;
  }
  private nextId = 1;
  private listeners: ((e: GameEvent) => void)[] = [];

  readonly walls: WallInfo = {
    hpAt: (i: number) => {
      const s = this.structAt[i];
      return s && s.kind === 'wall' ? s.hp : undefined;
    },
  };

  constructor(level: LevelDef, difficulty: Difficulty = 'normal', unlockedBlessings: readonly BlessingId[] = []) {
    this.level = level;
    this.difficulty = difficulty;
    this.diff = DIFFICULTIES[difficulty];
    this.blessings = compileBlessings(unlockedBlessings);
    this.maxShrineHp = GAME.shrineHp + this.blessings.bonusShrineHp;
    this.shrineHp = this.maxShrineHp;
    this.grid = parseMap(level.map);
    if (level.gateNames?.length && level.waves.length === 0) {
      this.previewGatesOverride = [0];
    }
    this.bamboo = startBambooFor(level.startBamboo, difficulty) + this.blessings.bonusStartBamboo;
    this.rice = this.hasRiceRepair ? RICE.startRice : 0;
    this.structAt = new Array(GAME.cols * GAME.rows).fill(undefined);
    this.navigator = new Navigator(this);
    this.combat = new Combat(this, this.navigator, this.skills);
    this.militiaSystem = new MilitiaSystem(this, this.skills, (s) => this.combat.drumBuffAt(s));
    this.tulinh = new TulinhSystem(this, {
      healShrine: (amt) => {
        this.shrineHp = Math.min(this.maxShrineHp, this.shrineHp + amt);
      },
      healAndRebuildWalls: (cells) => {
        let count = 0;
        for (const s of this.structures) {
          if (s.kind === 'wall' && s.hp < s.maxHp) {
            s.hp = s.maxHp;
            this.fx.sparks(s.x + 0.5, s.y + 0.3, 6, '#8CE8D8');
            count++;
          }
        }
        for (const cell of cells) {
          if (this.building.placeFreeWall(cell, cell % GAME.cols, Math.floor(cell / GAME.cols))) count++;
        }
        return count;
      },
      reviveMilitia: () => this.militiaSystem.reviveAll(),
      halveCooldowns: () => {
        this.moCd *= 0.5;
        this.trauCd *= 0.5;
        this.rainCd *= 0.5;
      },
      maxShrineHp: () => this.maxShrineHp,
    });
    this.building = new BuildingSystem(
      this,
      () => this.navigator.onWallsChanged(),
      (ev, s) => {
        if (ev === 'placed') this.militiaSystem.onPlaced(s);
        else if (ev === 'upgraded') {
          this.militiaSystem.onUpgraded(s);
          this.tulinh.onStructureUpgraded(this.structures);
        } else {
          this.militiaSystem.onRemoved(s);
          if (s.kind === 'wall' && s.hp <= 0) this.tulinh.onWallDestroyed(s.i);
        }
      },
    );
    this.factory = new EnemyFactory(this, this.navigator);
    this.movement = new EnemyMovement(this, this.navigator, this.building, this.factory);
  }

  allocId(): number {
    return this.nextId++;
  }

  on(fn: (e: GameEvent) => void): void {
    this.listeners.push(fn);
  }

  emit(e: GameEvent): void {
    for (const l of this.listeners) l(e);
  }

  /** số bước tới đình (bỏ qua luỹ) theo ô */
  get steps(): Float64Array {
    return this.navigator.steps;
  }

  get projectiles(): Projectile[] {
    return this.combat.projectiles;
  }

  get militia(): MilitiaUnit[] {
    return this.militiaSystem.units;
  }

  /** Vùng 2+ mở Ruộng/Lúa/Sửa đình và Điếm canh (Dân quân cận chiến). */
  get hasEconomy(): boolean {
    return this.level.region >= 2;
  }

  /** Ruộng lúa + Sửa đình: cần Vùng 2+ và cờ `riceRepair` bật. */
  get hasRiceRepair(): boolean {
    return this.hasEconomy && FEATURES.riceRepair;
  }

  militiaAliveFor(barracksId: number): [number, number] {
    return this.militiaSystem.aliveFor(barracksId);
  }

  get repairCost(): number {
    return RICE.repairCost;
  }

  get repairHeal(): number {
    return RICE.repairHeal;
  }

  canRepairShrine(): boolean {
    return this.hasRiceRepair && !this.isOver && this.repairCd <= 0
      && this.rice >= this.repairCost && this.shrineHp < this.maxShrineHp;
  }

  /** Sửa đình làng bằng Lúa (Vùng 2+): tốn 25 lúa hồi +3 máu đình (có cộng hưởng Cây Phúc Làng), hồi chiêu 10 s. */
  repairShrine(): boolean {
    if (!this.canRepairShrine()) return false;
    this.rice -= this.repairCost;
    const before = this.shrineHp;
    this.shrineHp = Math.min(this.maxShrineHp, this.shrineHp + this.repairHeal);
    const heal = this.shrineHp - before;
    this.repairCd = RICE.repairCooldownSec;
    const c = this.grid.shrineCenter;
    this.fx.sparks(c.x, c.y - 0.3, 14, '#7BC950');
    this.fx.ring(c.x, c.y, 0.3, 1.8, 0.55, 'rgba(123,201,80,0.9)', 3);
    this.fx.text(c.x, c.y - 1.1, `+${heal} máu đình`, '#A9E866', 18, 1.1, true);
    this.emit({ type: 'repair', heal });
    return true;
  }

  private harvestFarms(): void {
    let total = 0;
    for (const s of this.structures) {
      if (s.kind !== 'farm') continue;
      const yieldRice = TOWERS.farm.levels[s.level - 1].ricePerWave ?? 0;
      if (yieldRice <= 0) continue;
      total += yieldRice;
      this.fx.sparks(s.x + 0.5, s.y + 0.3, 8, '#F3CB6B');
      this.fx.text(s.x + 0.5, s.y + 0.1, `+${yieldRice} lúa`, '#F3CB6B', 14, 1.0, true);
    }
    if (total > 0) {
      this.rice += total;
      this.emit({ type: 'harvest', rice: total });
    }
  }

  get totalWaves(): number {
    return this.level.waves.length;
  }

  get isOver(): boolean {
    return this.phase === 'won' || this.phase === 'lost';
  }

  /** Đợt kế tiếp (chỉ số 0-based) để hiển thị trên nút đợt; null nếu hết. */
  get nextWaveIndex(): number | null {
    return this.waveIndex < this.totalWaves ? this.waveIndex : null;
  }

  aliveCount(): number {
    let n = 0;
    for (const e of this.enemies) if (!e.dead) n++;
    return n;
  }

  get boss(): Enemy | undefined {
    const rank = { weak: 1, medium: 2, strong: 3 } as const;
    let best: Enemy | undefined;
    let bestScore = -1;
    let bestRem = Infinity;
    for (const e of this.enemies) {
      if (e.dead || !e.def.isBoss) continue;
      const t = bossTierOf(e.def);
      const score = t ? rank[t] : 3;
      const rem = this.navigator.remaining(e);
      if (score > bestScore || (score === bestScore && rem < bestRem)) {
        bestScore = score;
        bestRem = rem;
        best = e;
      }
    }
    return best;
  }

  // ───────────────────────── Đợt quái ─────────────────────────

  canStartWave(): boolean {
    if (this.totalWaves === 0 || this.isOver || this.phase === 'dawn') return false;
    if (this.phase === 'day') return this.waveIndex === 0;
    return this.intermission !== null;
  }

  /** Bấm nút đợt: Ban ngày → bắt đầu đợt 1; giữa các đợt → gọi sớm. */
  pressWave(): boolean {
    if (!this.canStartWave()) return false;
    if (this.phase === 'night' && this.intermission !== null) {
      const bonus = Math.floor(this.intermission);
      if (bonus > 0) {
        this.bamboo += bonus;
        this.emit({ type: 'earlyBonus', bonus });
      }
    }
    this.startWave();
    return true;
  }

  /** Danh sách chỉ số cửa mở ở đợt `waveIdx` (0-based). */
  gatesForWave(waveIdx: number): number[] {
    const spec = this.level.waveGates?.[waveIdx];
    const total = this.grid.gates.length;
    if (spec && spec.length > 0) {
      const valid = spec.filter((g) => Number.isInteger(g) && g >= 0 && g < total);
      if (valid.length > 0) return valid;
    }
    return Array.from({ length: total }, (_, i) => i);
  }

  /** Các cửa được báo trước cho đợt kế tiếp (hoặc chế độ thử bàn cờ). Null nếu màn thường không bật báo cửa. */
  upcomingGates(): number[] | null {
    if (!this.level.gateNames?.length && !this.level.waveGates?.length) return null;
    if (this.previewGatesOverride !== null) return [...this.previewGatesOverride];
    const nw = this.nextWaveIndex;
    if (nw === null) return null;
    return this.gatesForWave(nw);
  }

  /** Tên dễ đọc của cửa đợt kế (vd "Ngọ Môn Bắc", "Song Môn Ngọ Môn"). */
  upcomingGateLabel(): string | null {
    const gates = this.upcomingGates();
    if (!gates || gates.length === 0) return null;
    return this.upcomingGateLabelFor(gates);
  }

  /** Label for an explicit gate list; every gate open at once uses `level.gateAllName`. */
  upcomingGateLabelFor(gates: readonly number[]): string {
    const total = this.grid.gates.length;
    if (total > 1 && gates.length >= total) return this.level.gateAllName ?? 'Tứ Môn hội tụ';
    const names = this.level.gateNames;
    return gates.map((i) => names?.[i] ?? `Cửa ${i + 1}`).join(' · ');
  }

  moonPhase(): MoonPhaseInfo | null {
    return secretMoonPhaseForWave(this.level.id, Math.max(1, this.waveIndex));
  }

  /** Cửa hiển thị trên bản đồ: nếu đang trong đợt quái thì giữ cửa đang đánh; lúc nghỉ/ngày thì hiện cửa sắp tới. */
  boardGates(): number[] | null {
    if (this.previewGatesOverride !== null) return [...this.previewGatesOverride];
    if (this.waveActive && this.waveIndex > 0 && (this.level.gateNames?.length || this.level.waveGates?.length)) {
      return this.gatesForWave(this.waveIndex - 1);
    }
    return this.upcomingGates();
  }

  /** Đổi cửa báo trước trong chế độ thử bàn cờ (null = trở lại mặc định theo waveGates). */
  setPreviewGates(gates: readonly number[] | null): void {
    if (gates === null) {
      this.previewGatesOverride = null;
      return;
    }
    const total = this.grid.gates.length;
    this.previewGatesOverride = gates.filter((g) => Number.isInteger(g) && g >= 0 && g < total);
  }

  private startWave(): void {
    if (this.phase === 'day') this.phase = 'night';
    this.previewGatesOverride = null;
    const idxWave = this.waveIndex;
    const def = this.level.waves[idxWave];
    const activeGates = this.gatesForWave(idxWave);
    this.waveIndex++;
    this.waveActive = true;
    this.intermission = null;
    this.spawner.begin(def, this.grid.gates.length, activeGates);
    this.emit({ type: 'waveStart', wave: this.waveIndex });
  }

  // ───────────────────────── Kỹ năng (uỷ quyền cho SkillSystem) ─────────────────────────

  get moActive(): number { return this.skills.moActive; }
  set moActive(v: number) { this.skills.moActive = v; }
  get moCd(): number { return this.skills.moCd; }
  set moCd(v: number) { this.skills.moCd = v; }
  get moT(): number { return this.skills.moT; }
  get trauCd(): number { return this.skills.trauCd; }
  set trauCd(v: number) { this.skills.trauCd = v; }
  get trauHits(): number { return this.skills.trauHits; }
  get hasTrau(): boolean { return this.skills.hasTrau; }
  get rainActive(): number { return this.skills.rainActive; }
  set rainActive(v: number) { this.skills.rainActive = v; }
  get rainCd(): number { return this.skills.rainCd; }
  set rainCd(v: number) { this.skills.rainCd = v; }
  get hasRain(): boolean { return this.skills.hasRain; }
  get moCooldownMax(): number { return this.skills.moCooldownMax; }
  get trauCooldownMax(): number { return this.skills.trauCooldownMax; }
  get rainCooldownMax(): number { return this.skills.rainCooldownMax; }
  get qilinBuffT(): number { return this.tulinh.qilinBuffT; }
  get bossDamageMul(): number { return this.tulinh.bossDamageMul; }

  summonTulinh(id: GuardianId): { ok: boolean; reason?: string } {
    if (this.isOver) return { ok: false };
    return this.tulinh.summon(id);
  }

  summonSonHa(): { ok: boolean; reason?: string } {
    if (this.isOver) return { ok: false };
    return this.tulinh.summonSonHa();
  }

  debugUnlockAllTulinh(): void {
    this.tulinh.debugUnlockAll();
  }

  canUseMo(): boolean { return this.skills.canUseMo(); }
  useMo(): boolean { return this.skills.useMo(); }
  canUseTrau(): boolean { return this.skills.canUseTrau(); }
  useTrau(tileX: number, tileY: number): boolean { return this.skills.useTrau(tileX, tileY); }
  canUseRain(): boolean { return this.skills.canUseRain(); }
  useRain(): boolean { return this.skills.useRain(); }

  // ───────────────────────── Xây dựng (uỷ quyền cho BuildSystem) ─────────────────────────

  checkPlace(kind: BuildKind, x: number, y: number, ignoreCost = false): PlaceCheck {
    return this.building.checkPlace(kind, x, y, ignoreCost);
  }

  place(kind: BuildKind, x: number, y: number): PlaceCheck {
    return this.building.place(kind, x, y);
  }

  upgradeCost(s: Structure): number | null {
    return this.building.upgradeCost(s);
  }

  upgrade(s: Structure): PlaceCheck {
    return this.building.upgrade(s);
  }

  sellValue(s: Structure): number {
    return this.building.sellValue(s);
  }

  sell(s: Structure): number {
    return this.building.sell(s);
  }

  removeStructure(s: Structure): void {
    this.building.removeStructure(s);
  }

  // ───────────────────────── Quái ─────────────────────────

  damage(e: Enemy, raw: number, opts: { ignoreArmor?: boolean; silent?: boolean } = {}): void {
    if (e.dead) return;
    const armor = effectiveArmor(e) + crabArmorBonus(this, e);
    const bossMul = e.def.isBoss ? this.bossDamageMul : 1;
    const rallyMul = e.rallyT > 0 ? 0.8 : 1;
    const scaledRaw = raw * bossMul * rallyMul;
    const dealt = opts.ignoreArmor ? scaledRaw : Math.max(1, scaledRaw - armor);
    e.hp -= dealt;
    e.flashT = HIT_FLASH_SEC;
    if (!opts.silent) this.fx.text(e.x + e.ox, e.y + e.oy - 0.35, `${Math.round(dealt)}`, '#FFF8EA', 13, 0.6);
    if (e.hp <= 0) this.kill(e, true);
    else this.checkBossPhase2(e);
  }

  /** V1-ENM-06: kiểm tra ngưỡng chuyển pha của boss theo def.boss.phases (hoặc mặc định 50%). */
  checkBossPhase2(e: Enemy): void {
    if (!FEATURES.bossPhase2 || !e.def.isBoss || e.dead) return;
    const phases = e.def.boss?.phases;
    if (phases) {
      if (e.kind === 'boss-dragon' && !this.bossDragonClimaxFired && e.hp <= e.maxHp * 0.1) {
        this.bossDragonClimaxFired = true;
        this.emit({ type: 'bossClimax', kind: e.kind });
      }
      const next = phases[e.bossPhase - 1];
      if (!next || e.hp > e.maxHp * next.hpRatio) return;
      e.bossPhase = (e.bossPhase + 1) as 1 | 2 | 3;
      onBossPhaseAdvanced(e);
      this.tulinh.onBossPhase2(e, this.shrineHp);
      this.fx.ring(e.x, e.y, 0.3, 2.2, 0.65, 'rgba(179,58,43,0.92)', 5, 'rgba(179,58,43,0.18)');
      for (let k = 0; k < 4; k++) this.fx.smoke(e.x, e.y, 0.3);
      this.emit(e.bossPhase >= 3 ? { type: 'bossPhase3', kind: e.kind } : { type: 'bossPhase2', kind: e.kind });
      return;
    }
    if (e.bossPhase >= 2 || e.hp > e.maxHp * BOSS_PHASE2.hpRatio) return;
    e.bossPhase = 2;
    e.broodT = Math.min(e.broodT, BOSS_PHASE2.broodIntervalSec);
    this.fx.ring(e.x, e.y, 0.3, 2.2, 0.65, 'rgba(179,58,43,0.92)', 5, 'rgba(179,58,43,0.18)');
    for (let k = 0; k < 4; k++) this.fx.smoke(e.x, e.y, 0.3);
    this.emit({ type: 'bossPhase2', kind: e.kind });
  }

  kill(e: Enemy, reward: boolean): void {
    if (e.dead) return;
    e.dead = true;
    e.hp = 0;
    e.deathT = 0;
    const x = e.x + e.ox;
    const y = e.y + e.oy;
    if (reward) {
      const moonRewardMul = secretMoonPhaseForWave(this.level.id, this.waveIndex)?.rewardMul ?? 1;
      const gain = Math.max(1, Math.round(e.def.reward * this.diff.rewardMul * this.blessings.killRewardMul * moonRewardMul));
      this.bamboo += gain;
      this.fx.text(x, y - 0.5, `+${gain}`, '#F3CB6B', e.def.isBoss ? 26 : 18, 1.1, true);
    }
    if (e.kind === 'wisp' || e.kind === 'boss-great-wisp') this.fx.sparks(x, y, 10, '#9FF6EA');
    else this.fx.ink(x, y, e.def.isBoss ? 18 : 7);
    this.fx.dust(x, y, e.def.isBoss ? 16 : 4, 'rgba(200,180,140,0.9)', 0.4);
    if (e.def.isBoss) onBossDefeated(this.factory, e);
    this.tulinh.onEnemyKilled(e);
    this.emit({ type: 'kill', kind: e.kind });
  }

  reachShrine(e: Enemy): void {
    e.dead = true;
    e.deathT = 0.45; // biến mất ngay, không hoạt ảnh chết
    this.tulinh.onEnemyReachedShrine(e);
    if (this.tulinh.shrineShieldT > 0) {
      const c = this.grid.shrineCenter;
      this.fx.ring(c.x, c.y, 0.4, 2.2, 0.5, 'rgba(88,214,184,0.95)', 4);
      this.fx.text(c.x, c.y - 1.1, 'Kim Quy hộ thể!', '#8CE8D8', 18, 0.9, true);
      return;
    }
    let dmg = e.def.shrineDamage;
    if (this.blessings.firstShrineHitHalf && !this.firstShrineHitUsed) {
      this.firstShrineHitUsed = true;
      dmg = Math.max(1, Math.floor(dmg / 2));
    }
    this.shrineHp = Math.max(0, this.shrineHp - dmg);
    this.tulinh.onShrineDamaged(dmg, this.waveIndex);
    this.shrineHitT = 0;
    const c = this.grid.shrineCenter;
    this.fx.ink(c.x, c.y, 6, '#B33A2B');
    this.fx.text(c.x, c.y - 1.1, `-${dmg}`, '#FF6B55', 22, 1.0, true);
    this.emit({ type: 'shrineHit', kind: e.kind, damage: dmg });
    if (this.shrineHp <= 0) {
      this.phase = 'lost';
      this.loseT = 0;
      this.emit({ type: 'lose' });
    }
  }

  remaining(e: Enemy): number {
    return this.navigator.remaining(e);
  }

  previewPaths(extraWall = -1, removedWall = -1): number[][] {
    return this.navigator.previewPaths(extraWall, removedWall);
  }

  drumBuffAt(s: Structure): number {
    return this.combat.drumBuffAt(s);
  }

  // ───────────────────────── Vòng lặp ─────────────────────────

  step(dt: number): void {
    this.fx.update(dt);
    if (this.phase === 'lost') {
      this.loseT += dt;
      return;
    }
    if (this.phase === 'won') return;
    this.time += dt;
    this.shrineHitT += dt;
    if (this.repairCd > 0) this.repairCd = Math.max(0, this.repairCd - dt);
    if (this.floodTimers.size > 0) {
      for (const [cell, rem] of this.floodTimers) {
        if (rem - dt <= 0) this.floodTimers.delete(cell);
        else this.floodTimers.set(cell, rem - dt);
      }
    }
    this.skills.advanceClock(dt);
    if (this.phase === 'night') this.night = Math.min(1, this.night + dt / GAME.dayToNightSec);
    if (this.phase === 'dawn') {
      this.dawnT += dt;
      this.night = Math.max(0, 1 - this.dawnT / GAME.dawnSec);
      if (this.dawnT >= GAME.dawnSec) {
        this.phase = 'won';
        const hp = this.shrineHp;
        this.stars = hp >= GAME.stars.three ? 3 : hp >= GAME.stars.two ? 2 : hp >= GAME.stars.one ? 1 : 0;
        this.emit({ type: 'win', stars: this.stars });
      }
    }

    // Xuất quái
    for (const q of this.spawner.takeDue(dt)) {
      const e = this.factory.spawn(q.kind, q.gate, q.hpScale ?? 1);
      if (e.def.isBoss && !this.announcedBossIds.has(e.id)) {
        this.announcedBossIds.add(e.id);
        this.bossAnnounced = true;
        this.emit({ type: 'boss', kind: e.kind });
        this.fx.ring(e.x, e.y, 0.2, 2.5, 0.8, 'rgba(47,75,110,0.9)', 4);
      }
    }
    for (const q of this.spawner.takeDebugDue(dt)) this.factory.spawn(q.kind, q.gate);

    // Quái
    for (const e of this.enemies) {
      if (e.dead) {
        e.deathT += dt;
        continue;
      }
      this.movement.update(e, dt);
      if (this.isLost()) break;
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead && e.deathT >= 0.45) this.enemies.splice(i, 1);
    }
    if (this.isLost()) return;

    // Công trình
    for (const s of this.structures) {
      s.bornT += dt;
      s.hitT += dt;
      if (isTowerKind(s.kind)) this.combat.updateTower(s, dt);
    }
    this.combat.updateProjectiles(dt);
    this.militiaSystem.tick(dt);

    // Kỹ năng & Tứ Linh
    this.skills.tick(dt);
    this.tulinh.tick(dt);

    // Đợt
    if (this.phase === 'night') {
      if (this.waveActive && !this.spawner.pending && this.aliveCount() === 0) {
        this.waveActive = false;
        this.tulinh.onWaveCleared(this.waveIndex, this.shrineHp);
        if (this.waveIndex >= this.totalWaves) {
          this.phase = 'dawn';
          this.dawnT = 0;
          this.emit({ type: 'dawn' });
        } else {
          const bonus = GAME.waveBonus + this.blessings.bonusWaveBamboo;
          this.bamboo += bonus;
          this.intermission = GAME.waveCountdown;
          this.emit({ type: 'waveClear', bonus });
          this.harvestFarms();
        }
      } else if (this.intermission !== null) {
        this.intermission -= dt;
        if (this.intermission <= 0) this.startWave();
      }
    }
  }

  private isLost(): boolean {
    return this.phase === 'lost';
  }

  // ───────────────────────── Debug ─────────────────────────

  debugAddBamboo(n: number): void {
    this.bamboo += n;
  }

  debugAddRice(n: number): void {
    this.rice += n;
  }

  debugResetCooldowns(): void {
    this.skills.debugResetCooldowns();
    this.tulinh.debugResetCooldowns();
    this.repairCd = 0;
  }

  debugSpawnRats(n: number): void {
    this.debugSpawn('rat', n);
  }

  /** Ép boss đang sống vào pha 2 (debug V1-TEST-04). */
  debugForceBossPhase2(): boolean {
    const b = this.boss;
    if (!b || b.bossPhase >= 2) return false;
    const ratio = b.def.boss?.phases?.[0]?.hpRatio ?? 0.5;
    b.hp = Math.min(b.hp, Math.floor(b.maxHp * ratio));
    this.checkBossPhase2(b);
    return b.bossPhase >= 2;
  }

  /** Sinh n quái loại kind luân phiên các cửa rừng (debug / Vitest). */
  debugSpawn(kind: EnemyKind, n: number, gap = 0.06): void {
    this.spawner.queueDebug(kind, n, gap);
  }

  debugKillAll(): void {
    this.spawner.clearDebug();
    for (const e of this.enemies) if (!e.dead) this.kill(e, true);
  }

  /** Debug: ép thắng ngay với tối đa máu đình (3 sao) để test màn Kết trận & Ấn Ngọc Vực. */
  debugWinThreeStars(): boolean {
    if (this.isOver) return false;
    this.spawner.clearDebug();
    this.enemies.length = 0;
    this.shrineHp = this.maxShrineHp;
    this.waveIndex = this.totalWaves;
    this.waveActive = false;
    this.stars = 3;
    this.phase = 'won';
    this.emit({ type: 'win', stars: 3 });
    return true;
  }

  isWalkableTile(i: number): boolean {
    return isWalkable(this.grid, i);
  }
}
