import { GAME } from '../data/config';
import { DIFFICULTIES, Difficulty, DifficultyDef, startBambooFor } from '../data/difficulty';
import { BOSS_BROOD, EnemyKind } from '../data/enemies';
import { LevelDef } from '../data/levels';
import {
  BuildKind, isTowerKind,
} from '../data/towers';
import type { BattleContext } from './battle-context';
import { BuildingSystem } from './building';
import { Combat } from './combat';
import { EnemyFactory } from './enemy-factory';
import { EnemyMovement } from './enemy-movement';
import { Fx } from './fx';
export { turnToward } from './geometry';
import { Navigator } from './navigator';
import { SkillSystem } from './skills';
import { SpawnOrder, WaveSpawner } from './wave-spawner';
import type { Enemy, GameEvent, Phase, PlaceCheck, Projectile, Structure } from './types';
import { Grid, isWalkable, parseMap } from './grid';
import { WallInfo } from './path';

export type { Enemy, GameEvent, PlaceCheck, Phase, Projectile, Structure } from './types';

/** V1-VIS-01: nháy sáng khi trúng đòn ≤ 80 ms (≤ 5 khung ở 60 fps). */
const HIT_FLASH_SEC = 0.075;

export class Game implements BattleContext {
  readonly level: LevelDef;
  readonly difficulty: Difficulty;
  readonly diff: DifficultyDef;
  readonly grid: Grid;
  readonly fx = new Fx();
  private readonly skills = new SkillSystem(this);
  private readonly navigator: Navigator;
  private readonly combat: Combat;
  private readonly building: BuildingSystem;
  private readonly factory: EnemyFactory;
  private readonly movement: EnemyMovement;

  phase: Phase = 'day';
  time = 0;
  bamboo: number;
  shrineHp: number = GAME.shrineHp;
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

  structures: Structure[] = [];
  structAt: (Structure | undefined)[];
  enemies: Enemy[] = [];

  private readonly spawner = new WaveSpawner();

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

  constructor(level: LevelDef, difficulty: Difficulty = 'normal') {
    this.level = level;
    this.difficulty = difficulty;
    this.diff = DIFFICULTIES[difficulty];
    this.grid = parseMap(level.map);
    this.bamboo = startBambooFor(level.startBamboo, difficulty);
    this.structAt = new Array(GAME.cols * GAME.rows).fill(undefined);
    this.navigator = new Navigator(this);
    this.building = new BuildingSystem(this, () => this.navigator.onWallsChanged());
    this.factory = new EnemyFactory(this, this.navigator);
    this.movement = new EnemyMovement(this, this.navigator, this.building, this.factory);
    this.combat = new Combat(this, this.navigator, this.skills);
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
    return this.enemies.find((e) => e.kind === 'boss' && !e.dead);
  }

  // ───────────────────────── Đợt quái ─────────────────────────

  canStartWave(): boolean {
    if (this.isOver || this.phase === 'dawn') return false;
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

  private startWave(): void {
    if (this.phase === 'day') this.phase = 'night';
    const def = this.level.waves[this.waveIndex];
    this.waveIndex++;
    this.waveActive = true;
    this.intermission = null;
    this.spawner.begin(def, this.grid.gates.length);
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

  canUseMo(): boolean { return this.skills.canUseMo(); }
  useMo(): boolean { return this.skills.useMo(); }
  canUseTrau(): boolean { return this.skills.canUseTrau(); }
  useTrau(tileX: number, tileY: number): boolean { return this.skills.useTrau(tileX, tileY); }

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
    const dealt = opts.ignoreArmor ? raw : Math.max(1, raw - e.def.armor);
    e.hp -= dealt;
    e.flashT = HIT_FLASH_SEC;
    if (!opts.silent) this.fx.text(e.x + e.ox, e.y + e.oy - 0.35, `${Math.round(dealt)}`, '#FFF8EA', 13, 0.6);
    if (e.hp <= 0) this.kill(e, true);
  }

  kill(e: Enemy, reward: boolean): void {
    if (e.dead) return;
    e.dead = true;
    e.hp = 0;
    e.deathT = 0;
    const x = e.x + e.ox;
    const y = e.y + e.oy;
    if (reward) {
      this.bamboo += e.def.reward;
      this.fx.text(x, y - 0.5, `+${e.def.reward}`, '#F3CB6B', e.kind === 'boss' ? 26 : 18, 1.1, true);
    }
    if (e.kind === 'wisp') this.fx.sparks(x, y, 10, '#9FF6EA');
    else this.fx.ink(x, y, e.kind === 'boss' ? 18 : 7);
    this.fx.dust(x, y, e.kind === 'boss' ? 16 : 4, 'rgba(200,180,140,0.9)', 0.4);
    if (e.kind === 'boss') this.factory.spawnBrood(e, BOSS_BROOD.onDeath);
    this.emit({ type: 'kill', kind: e.kind });
  }

  reachShrine(e: Enemy): void {
    e.dead = true;
    e.deathT = 0.45; // biến mất ngay, không hoạt ảnh chết
    this.shrineHp = Math.max(0, this.shrineHp - e.def.shrineDamage);
    this.shrineHitT = 0;
    const c = this.grid.shrineCenter;
    this.fx.ink(c.x, c.y, 6, '#B33A2B');
    this.fx.text(c.x, c.y - 1.1, `-${e.def.shrineDamage}`, '#FF6B55', 22, 1.0, true);
    this.emit({ type: 'shrineHit', kind: e.kind, damage: e.def.shrineDamage });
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
      const e = this.factory.spawn(q.kind, q.gate);
      if (q.kind === 'boss' && !this.bossAnnounced) {
        this.bossAnnounced = true;
        this.emit({ type: 'boss' });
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

    // Kỹ năng
    this.skills.tick(dt);

    // Đợt
    if (this.phase === 'night') {
      if (this.waveActive && !this.spawner.pending && this.aliveCount() === 0) {
        this.waveActive = false;
        if (this.waveIndex >= this.totalWaves) {
          this.phase = 'dawn';
          this.dawnT = 0;
          this.emit({ type: 'dawn' });
        } else {
          this.bamboo += GAME.waveBonus;
          this.intermission = GAME.waveCountdown;
          this.emit({ type: 'waveClear', bonus: GAME.waveBonus });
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

  debugResetCooldowns(): void {
    this.skills.debugResetCooldowns();
  }

  debugSpawnRats(n: number): void {
    this.debugSpawn('rat', n);
  }

  /** Sinh n quái loại kind luân phiên các cửa rừng (debug / Vitest). */
  debugSpawn(kind: EnemyKind, n: number, gap = 0.06): void {
    this.spawner.queueDebug(kind, n, gap);
  }

  debugKillAll(): void {
    this.spawner.clearDebug();
    for (const e of this.enemies) if (!e.dead) this.kill(e, true);
  }

  isWalkableTile(i: number): boolean {
    return isWalkable(this.grid, i);
  }
}
