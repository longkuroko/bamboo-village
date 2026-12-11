import { GAME, SKILL_MO, SKILL_TRAU, SPAWN_GAP } from '../data/config';
import { DIFFICULTIES, Difficulty, DifficultyDef, startBambooFor } from '../data/difficulty';
import { BOSS_BROOD, ENEMIES, EnemyDef, EnemyKind } from '../data/enemies';
import { LevelDef } from '../data/levels';
import {
  BuildKind, PIT, SPIKE, TOWERS, TowerDef, TowerKind, WALL, buildCost, isTowerKind,
} from '../data/towers';
import { Fx } from './fx';
import { Grid, idx, isWalkable, parseMap, tx, ty } from './grid';
import { WallInfo, allGatesConnected, bestNext, costField, stepField, tracePath } from './path';

export type Phase = 'day' | 'night' | 'dawn' | 'won' | 'lost';

export interface Structure {
  id: number;
  kind: BuildKind;
  i: number;
  x: number;
  y: number;
  level: 1 | 2;
  spent: number;
  cd: number;
  angle: number;
  /** thời gian từ phát bắn gần nhất */
  fireT: number;
  hp: number;
  maxHp: number;
  durability: number;
  /** thời gian từ lần bị đánh gần nhất (luỹ) / bị kích hoạt (cọc) */
  hitT: number;
  /** buff trống đang nhận (0 nếu không) */
  drumBuff: number;
  bornT: number;
  beatT: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  def: EnemyDef;
  hp: number;
  maxHp: number;
  /** tốc độ di chuyển (ô/giây) sau hệ số độ khó */
  speed: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  from: number;
  to: number;
  t: number;
  entered: boolean;
  /** move: đi; break: đứng phá luỹ; pushed: đang bị trâu húc trượt lùi */
  state: 'move' | 'break' | 'pushed';
  wall: number;
  angle: number;
  walk: number;
  flashT: number;
  burnT: number;
  burnDps: number;
  dead: boolean;
  deathT: number;
  spawnT: number;
  broodT: number;
  attackT: number;
  trail: number[];
  gate: number;
  /** các ô đã đi qua theo thứ tự (ô cuối = ô hiện tại `from`) — dùng để đẩy lùi đúng đường cũ */
  hist: number[];
  /** điểm trượt còn lại khi bị đẩy (toạ độ ô, tâm ô) */
  slide: number[];
  /** choáng còn lại (giây): đứng yên, không phá luỹ */
  stunT: number;
  /** chậm còn lại (giây) — boss trúng Gọi trâu */
  slowT: number;
}

export interface Projectile {
  kind: 'arrow' | 'stone';
  x: number;
  y: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  t: number;
  dur: number;
  target: Enemy | null;
  damage: number;
  splash: number;
  angle: number;
  level: number;
  done: boolean;
}

export type GameEvent =
  | { type: 'build'; kind: BuildKind }
  | { type: 'upgrade' }
  | { type: 'sell' }
  | { type: 'arrow' }
  | { type: 'stoneLaunch' }
  | { type: 'boom' }
  | { type: 'forge' }
  | { type: 'hit' }
  | { type: 'kill'; kind: EnemyKind }
  | { type: 'shrineHit' }
  | { type: 'waveStart'; wave: number }
  | { type: 'waveClear'; bonus: number }
  | { type: 'earlyBonus'; bonus: number }
  | { type: 'mo' }
  | { type: 'trau'; x: number; y: number; hits: number }
  | { type: 'boss' }
  | { type: 'wallBreak' }
  | { type: 'trap' }
  | { type: 'dawn' }
  | { type: 'win'; stars: number }
  | { type: 'lose' }
  | { type: 'wallsChanged' };

export interface PlaceCheck {
  ok: boolean;
  reason?: string;
}

const GROUND_KINDS: EnemyKind[] = ['rat', 'tiger', 'lizard', 'boss', 'snake', 'venom'];
const DT_EPS = 1e-9;

export class Game {
  readonly level: LevelDef;
  readonly difficulty: Difficulty;
  readonly diff: DifficultyDef;
  readonly grid: Grid;
  readonly fx = new Fx();
  readonly steps: Float64Array;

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
  moActive = 0;
  moCd = 0;
  moT = 10;
  /** hồi chiêu Gọi trâu còn lại (giây); 0 = sẵn sàng */
  trauCd = 0;
  /** số quái đã bị trâu húc trong trận (số liệu màn kết trận) */
  trauHits = 0;
  bossAnnounced = false;

  structures: Structure[] = [];
  structAt: (Structure | undefined)[];
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];

  private spawnQueue: { kind: EnemyKind; at: number; gate: number }[] = [];
  private debugQueue: { kind: EnemyKind; at: number; gate: number }[] = [];
  private waveClock = 0;
  private nextId = 1;
  private fields = new Map<EnemyKind, Float64Array>();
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
    this.steps = stepField(this.grid);
    this.recomputeFields();
  }

  on(fn: (e: GameEvent) => void): void {
    this.listeners.push(fn);
  }

  private emit(e: GameEvent): void {
    for (const l of this.listeners) l(e);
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
    this.waveClock = 0;
    this.spawnQueue.length = 0;
    let at = 0;
    let n = 0;
    const gates = this.grid.gates.length;
    for (const group of def) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({ kind: group.kind, at, gate: n % gates });
        at += SPAWN_GAP[group.kind] ?? 1;
        n++;
      }
    }
    this.emit({ type: 'waveStart', wave: this.waveIndex });
  }

  // ───────────────────────── Kỹ năng ─────────────────────────

  canUseMo(): boolean {
    return this.phase === 'night' && this.moCd <= 0;
  }

  useMo(): boolean {
    if (!this.canUseMo()) return false;
    this.moActive = SKILL_MO.durationSec;
    this.moCd = SKILL_MO.cooldownSec;
    this.moT = 0;
    const c = this.grid.shrineCenter;
    this.fx.ring(c.x, c.y, 0.5, 9, 1.4, 'rgba(227,167,47,0.9)', 5);
    this.fx.ring(c.x, c.y, 0.3, 6, 1.0, 'rgba(179,58,43,0.8)', 3);
    this.emit({ type: 'mo' });
    return true;
  }

  get hasTrau(): boolean {
    return !!this.level.skills?.trau;
  }

  canUseTrau(): boolean {
    return this.hasTrau && this.phase === 'night' && this.trauCd <= 0;
  }

  /**
   * Gọi trâu tại tâm ô (tx, ty) — V1-SKL-03..05. Quái đất (trừ boss) có tâm trong vùng: nhận dame,
   * bị đẩy lùi tối đa 3 ô theo đúng đường đã đi rồi choáng; boss chỉ nhận dame + chậm; Ma trơi không ảnh hưởng.
   */
  useTrau(tileX: number, tileY: number): boolean {
    if (!this.canUseTrau()) return false;
    if (tileX < 0 || tileY < 0 || tileX >= GAME.cols || tileY >= GAME.rows) return false;
    const cx = tileX + 0.5;
    const cy = tileY + 0.5;
    const r2 = SKILL_TRAU.radius * SKILL_TRAU.radius;
    let hits = 0;
    for (const e of this.enemies) {
      if (e.dead || e.def.flying) continue;
      const dx = e.x + e.ox - cx;
      const dy = e.y + e.oy - cy;
      if (dx * dx + dy * dy > r2) continue;
      hits++;
      this.damage(e, SKILL_TRAU.damage);
      if (e.dead) continue;
      if (e.kind === 'boss') {
        e.slowT = SKILL_TRAU.bossSlowSec;
        continue;
      }
      this.pushBack(e);
    }
    this.trauCd = SKILL_TRAU.cooldownSec;
    this.trauHits += hits;
    this.fx.ring(cx, cy, 0.3, SKILL_TRAU.radius, 0.6, 'rgba(139,90,43,0.9)', 4);
    this.fx.dust(cx, cy, 12, '#C9A877', 1.4);
    this.emit({ type: 'trau', x: tileX, y: tileY, hits });
    return true;
  }

  /** Ô mà quái bị đẩy lùi không được vượt qua (V1-SKL-04). Rắn độc đi được ô luỹ nên bị đẩy qua/vào luỹ được. */
  private blocksPush(i: number, e: Enemy): boolean {
    if (this.grid.kind[i] !== 'road') return true; // ô Cản, cửa rừng, đình
    if (e.def.wallCost !== undefined) return false;
    const s = this.structAt[i];
    return !!s && s.kind === 'wall' && s.hp > 0;
  }

  /** Hệ số tốc trong ô i (Rắn độc trong ô luỹ còn máu ×0.5). */
  private tileSpeedMul(e: Enemy, i: number): number {
    if (e.def.wallSpeedMul === undefined) return 1;
    const s = this.structAt[i];
    return s && s.kind === 'wall' && s.hp > 0 ? e.def.wallSpeedMul : 1;
  }

  /** Tính các điểm trượt lùi theo `hist`, tối đa pushTiles ô, rồi chuyển quái sang trạng thái bị đẩy. */
  private pushBack(e: Enemy): void {
    // vị trí hiện tại: giữa from→to (t), hoặc đứng ở from
    const pts: number[] = [];
    let dist = e.to !== e.from ? e.t : 0;
    let end = -1;
    let endIdx = -1;
    // ô hiện tại (from) — quái đang đứng trong/ra khỏi ô này nên luôn được về tâm của nó
    const h = e.hist;
    let k = h.length - 1;
    if (k >= 0 && h[k] === e.from && !this.blocksPush(e.from, e)) {
      end = e.from;
      endIdx = k;
      pts.push(tx(e.from) + 0.5, ty(e.from) + 0.5);
      k--;
    }
    while (end >= 0 && k >= 0 && dist + 1 <= SKILL_TRAU.pushTiles + 1e-9) {
      const prev = h[k];
      if (this.blocksPush(prev, e)) break;
      dist += 1;
      end = prev;
      endIdx = k;
      pts.push(tx(prev) + 0.5, ty(prev) + 0.5);
      k--;
    }
    if (end < 0) {
      // không lùi được (vd vừa ra khỏi cửa rừng): chỉ choáng tại chỗ
      e.stunT = SKILL_TRAU.stunSec;
      if (e.state === 'break') e.state = 'move';
      return;
    }
    e.hist.length = endIdx + 1;
    e.slide = pts;
    e.state = 'pushed';
    e.from = end;
    e.to = end;
    e.t = 0;
    e.entered = true;
    e.wall = -1;
  }

  // ───────────────────────── Xây dựng ─────────────────────────

  checkPlace(kind: BuildKind, x: number, y: number, ignoreCost = false): PlaceCheck {
    if (this.isOver) return { ok: false };
    if (x < 0 || y < 0 || x >= GAME.cols || y >= GAME.rows) return { ok: false };
    const i = idx(x, y);
    const k = this.grid.kind[i];
    if (this.structAt[i]) return { ok: false, reason: 'Ô này đã có công trình' };
    if (isTowerKind(kind)) {
      if (k !== 'build') return { ok: false, reason: 'Tháp chỉ đặt trên ô Đất xây' };
    } else {
      if (k !== 'road') return { ok: false, reason: 'Bẫy và luỹ chỉ đặt trên ô Đường' };
    }
    if (kind === 'wall') {
      if (this.tileHasEnemy(i)) return { ok: false, reason: 'Không đặt luỹ lên ô đang có quái' };
      const ok = allGatesConnected(this.grid, (j) => j === i || this.structAt[j]?.kind === 'wall');
      if (!ok) return { ok: false, reason: 'Phải chừa ít nhất một lối về đình' };
    }
    if (!ignoreCost && this.bamboo < buildCost(kind)) return { ok: false, reason: 'Không đủ tre' };
    return { ok: true };
  }

  private tileHasEnemy(i: number): boolean {
    for (const e of this.enemies) {
      if (e.dead || e.def.flying) continue;
      if (e.from === i) return true;
      if (e.to === i && e.t > 0) return true;
    }
    return false;
  }

  place(kind: BuildKind, x: number, y: number): PlaceCheck {
    const chk = this.checkPlace(kind, x, y);
    if (!chk.ok) return chk;
    const i = idx(x, y);
    const cost = buildCost(kind);
    this.bamboo -= cost;
    const s: Structure = {
      id: this.nextId++, kind, i, x, y, level: 1, spent: cost, cd: 0, angle: Math.PI / 2,
      fireT: 10, hp: 0, maxHp: 0, durability: 0, hitT: 10, drumBuff: 0, bornT: 0, beatT: Math.random(),
    };
    if (kind === 'wall') {
      s.hp = s.maxHp = WALL.hp;
    } else if (kind === 'spike') {
      s.durability = SPIKE.durability;
    }
    this.structures.push(s);
    this.structAt[i] = s;
    this.fx.dust(x + 0.5, y + 0.6, 8, '#C9A877', 0.5);
    if (kind === 'wall') {
      this.fx.leaves(x + 0.5, y + 0.4, 6);
      this.onWallsChanged();
    }
    this.emit({ type: 'build', kind });
    return { ok: true };
  }

  upgradeCost(s: Structure): number | null {
    if (!isTowerKind(s.kind) || s.level >= 2) return null;
    return TOWERS[s.kind].upgradeCost;
  }

  upgrade(s: Structure): PlaceCheck {
    if (this.isOver) return { ok: false };
    const cost = this.upgradeCost(s);
    if (cost === null) return { ok: false, reason: 'Đã đạt cấp tối đa' };
    if (this.bamboo < cost) return { ok: false, reason: 'Không đủ tre' };
    this.bamboo -= cost;
    s.spent += cost;
    s.level = 2;
    s.bornT = 0;
    this.fx.sparks(s.x + 0.5, s.y + 0.3, 14, '#F3CB6B');
    this.fx.ring(s.x + 0.5, s.y + 0.5, 0.2, 0.9, 0.45, 'rgba(227,167,47,0.95)', 3);
    this.emit({ type: 'upgrade' });
    return { ok: true };
  }

  sellValue(s: Structure): number {
    if (this.phase === 'day' && this.waveIndex === 0) return s.spent;
    return Math.floor(s.spent * GAME.sellRefund);
  }

  sell(s: Structure): number {
    if (this.isOver || this.structAt[s.i] !== s) return 0;
    const v = this.sellValue(s);
    this.bamboo += v;
    this.removeStructure(s);
    this.fx.dust(s.x + 0.5, s.y + 0.6, 10);
    this.emit({ type: 'sell' });
    return v;
  }

  private removeStructure(s: Structure): void {
    const k = this.structures.indexOf(s);
    if (k >= 0) this.structures.splice(k, 1);
    if (this.structAt[s.i] === s) this.structAt[s.i] = undefined;
    if (s.kind === 'wall') this.onWallsChanged();
  }

  // ───────────────────────── Tìm đường ─────────────────────────

  private recomputeFields(): void {
    for (const k of GROUND_KINDS) this.fields.set(k, costField(this.grid, this.walls, ENEMIES[k]));
  }

  private onWallsChanged(): void {
    this.recomputeFields();
    for (const e of this.enemies) {
      if (e.dead || e.def.flying) continue;
      if (e.state === 'pushed' || e.stunT > 0) continue; // tính lại đường sau khi hết choáng
      const f = this.fields.get(e.kind)!;
      if (e.state === 'break') {
        e.state = 'move';
        e.to = e.from;
        e.t = 0;
        this.chooseNext(e);
      } else if (e.to !== e.from && e.t > 0) {
        const cont = 1 - e.t + f[e.to];
        const back = e.t + f[e.from];
        if (back < cont - 1e-6) {
          const a = e.from;
          e.from = e.to;
          e.to = a;
          e.t = 1 - e.t;
          e.entered = e.t >= 0.5;
        }
      }
    }
    this.emit({ type: 'wallsChanged' });
  }

  /** Đường đi dự kiến từ mỗi cửa rừng (theo Chuột đồng — quái đất phổ biến nhất). */
  previewPaths(extraWall = -1): number[][] {
    const walls: WallInfo = extraWall < 0 ? this.walls : {
      hpAt: (i) => (i === extraWall ? WALL.hp : this.walls.hpAt(i)),
    };
    const m = ENEMIES.rat;
    const field = extraWall < 0 ? this.fields.get('rat')! : costField(this.grid, walls, m);
    return this.grid.gates.map((g) => tracePath(this.grid, walls, m, field, idx(g.x, g.y)));
  }

  private chooseNext(e: Enemy): void {
    const f = this.fields.get(e.kind)!;
    const n = bestNext(this.grid, this.walls, e.def, f, e.from);
    e.t = 0;
    e.entered = true;
    if (n < 0) {
      e.to = e.from;
      return;
    }
    const s = this.structAt[n];
    if (s && s.kind === 'wall' && e.def.wallCost === undefined) {
      e.state = 'break';
      e.wall = n;
      e.to = e.from;
      e.angle = Math.atan2(ty(n) - ty(e.from), tx(n) - tx(e.from));
      return;
    }
    e.state = 'move';
    e.to = n;
    e.entered = false;
  }

  // ───────────────────────── Quái ─────────────────────────

  private spawn(kind: EnemyKind, gate: number): Enemy {
    const g = this.grid.gates[gate % this.grid.gates.length];
    const e = this.makeEnemy(kind, idx(g.x, g.y));
    e.gate = gate;
    return e;
  }

  private makeEnemy(kind: EnemyKind, tile: number): Enemy {
    const def = ENEMIES[kind];
    // máu = gốc × hệ số màn (trừ boss, Rắn con) × hệ số độ khó (mọi quái) — V1-DIFF-01
    const hp = Math.round(def.hp * (def.scaleHp ? this.level.hpMul : 1) * this.diff.hpMul);
    const jitter = kind === 'boss' ? 0 : 0.15;
    const e: Enemy = {
      id: this.nextId++, kind, def, hp, maxHp: hp, speed: def.speed * this.diff.speedMul,
      x: tx(tile) + 0.5, y: ty(tile) + 0.5,
      ox: (Math.random() * 2 - 1) * jitter, oy: (Math.random() * 2 - 1) * jitter,
      from: tile, to: tile, t: 0, entered: true, state: 'move', wall: -1,
      angle: 0, walk: Math.random() * 10, flashT: 0, burnT: 0, burnDps: 0,
      dead: false, deathT: 0, spawnT: 0, broodT: GAME.bossSpawnIntervalSec, attackT: 0, trail: [], gate: 0,
      hist: [tile], slide: [], stunT: 0, slowT: 0,
    };
    if (def.flying) {
      const c = this.grid.shrineCenter;
      e.angle = Math.atan2(c.y - e.y, c.x - e.x);
    } else {
      this.chooseNext(e);
      if (e.to !== e.from) e.angle = Math.atan2(ty(e.to) - ty(e.from), tx(e.to) - tx(e.from));
    }
    for (let k = 0; k < 24; k++) e.trail.push(e.x, e.y);
    this.enemies.push(e);
    return e;
  }

  private spawnBrood(boss: Enemy, n: number): void {
    const tile = boss.state === 'move' && boss.t >= 0.5 ? boss.to : boss.from;
    for (let k = 0; k < n; k++) {
      const s = this.makeEnemy('snake', tile);
      s.ox = (Math.random() * 2 - 1) * 0.2;
      s.oy = (Math.random() * 2 - 1) * 0.2;
      s.x = boss.x;
      s.y = boss.y;
      for (let j = 0; j < s.trail.length; j += 2) {
        s.trail[j] = boss.x;
        s.trail[j + 1] = boss.y;
      }
    }
    this.fx.ink(boss.x, boss.y, 8, '#2F4B6E');
    this.fx.ring(boss.x, boss.y, 0.1, 0.8, 0.4, 'rgba(47,75,110,0.9)', 3);
  }

  damage(e: Enemy, raw: number, opts: { ignoreArmor?: boolean; silent?: boolean } = {}): void {
    if (e.dead) return;
    const dealt = opts.ignoreArmor ? raw : Math.max(1, raw - e.def.armor);
    e.hp -= dealt;
    e.flashT = 0.12;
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
    if (e.kind === 'boss') this.spawnBrood(e, BOSS_BROOD.onDeath);
    this.emit({ type: 'kill', kind: e.kind });
  }

  private reachShrine(e: Enemy): void {
    e.dead = true;
    e.deathT = 0.45; // biến mất ngay, không hoạt ảnh chết
    this.shrineHp = Math.max(0, this.shrineHp - e.def.shrineDamage);
    this.shrineHitT = 0;
    const c = this.grid.shrineCenter;
    this.fx.ink(c.x, c.y, 6, '#B33A2B');
    this.fx.text(c.x, c.y - 1.1, `-${e.def.shrineDamage}`, '#FF6B55', 22, 1.0, true);
    this.emit({ type: 'shrineHit' });
    if (this.shrineHp <= 0) {
      this.phase = 'lost';
      this.loseT = 0;
      this.emit({ type: 'lose' });
    }
  }

  private onEnterTile(e: Enemy, i: number): void {
    if (this.grid.kind[i] === 'shrine') {
      this.reachShrine(e);
      return;
    }
    const s = this.structAt[i];
    if (!s) return;
    if (s.kind === 'spike') {
      s.durability--;
      s.hitT = 0;
      this.fx.sparks(s.x + 0.5, s.y + 0.5, 4, '#E4CFA6');
      this.emit({ type: 'trap' });
      this.damage(e, SPIKE.damage);
      if (s.durability <= 0) {
        this.fx.decal('spikebreak', s.x + 0.5, s.y + 0.5, 0.8);
        this.fx.dust(s.x + 0.5, s.y + 0.6, 6);
        this.removeStructure(s);
      }
    } else if (s.kind === 'pit') {
      this.fx.decal('pit', s.x + 0.5, s.y + 0.5, 1.4);
      this.fx.dust(s.x + 0.5, s.y + 0.5, 10, '#B79766', 0.6);
      this.fx.leaves(s.x + 0.5, s.y + 0.5, 6);
      this.removeStructure(s);
      this.emit({ type: 'trap' });
      if (e.def.small) {
        this.fx.text(e.x, e.y - 0.4, 'Sập hố!', '#FFF8EA', 14, 0.8, true);
        this.kill(e, true);
      } else {
        this.damage(e, PIT.damage, { ignoreArmor: true });
      }
    }
  }

  private updateEnemy(e: Enemy, dt: number): void {
    e.spawnT += dt;
    if (e.flashT > 0) e.flashT -= dt;
    if (e.burnT > 0 && !e.def.burnImmune) {
      e.burnT -= dt;
      e.hp -= e.burnDps * dt;
      if (Math.random() < dt * 8) this.fx.embers(e.x + e.ox, e.y + e.oy, 1);
      if (e.hp <= 0) {
        this.kill(e, true);
        return;
      }
    }
    if (e.kind === 'boss') {
      e.broodT -= dt;
      if (e.broodT <= 0) {
        e.broodT += GAME.bossSpawnIntervalSec;
        this.spawnBrood(e, BOSS_BROOD.periodic);
      }
    }
    if (e.def.flying) {
      const c = this.grid.shrineCenter;
      const dx = c.x - e.x;
      const dy = c.y - e.y;
      const d = Math.hypot(dx, dy);
      const step = e.speed * dt;
      if (d <= Math.max(0.35, step)) {
        this.reachShrine(e);
        return;
      }
      e.x += (dx / d) * step;
      e.y += (dy / d) * step;
      e.angle = Math.atan2(dy, dx);
      e.walk += dt * 3;
      if (Math.random() < dt * 10) this.fx.wispSpark(e.x, e.y);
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
        if (e.to === e.from) this.chooseNext(e);
      }
      return;
    }
    if (e.slowT > 0) e.slowT = Math.max(0, e.slowT - dt);
    if (e.state === 'break') {
      const w = this.structAt[e.wall];
      if (!w || w.kind !== 'wall') {
        e.state = 'move';
        this.chooseNext(e);
        return;
      }
      e.attackT += dt;
      w.hp -= e.def.breakRate * dt;
      w.hitT = 0;
      if (Math.random() < dt * 5) this.fx.leaves(w.x + 0.5, w.y + 0.4, 1);
      if (w.hp <= 0) this.destroyWall(w);
      return;
    }
    if (e.to === e.from) {
      this.chooseNext(e);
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
        this.chooseNext(e);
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

  private destroyWall(w: Structure): void {
    this.fx.decal('collapse', w.x + 0.5, w.y + 0.5, 0.9);
    this.fx.leaves(w.x + 0.5, w.y + 0.4, 10);
    this.fx.dust(w.x + 0.5, w.y + 0.6, 10);
    this.removeStructure(w);
    this.emit({ type: 'wallBreak' });
  }

  /** Quãng đường còn lại tới đình — nhỏ hơn = đã đi xa hơn (TB-14). */
  remaining(e: Enemy): number {
    if (e.def.flying) {
      const c = this.grid.shrineCenter;
      return Math.hypot(c.x - e.x, c.y - e.y);
    }
    if (e.state !== 'move' || e.to === e.from) return this.steps[e.from];
    return this.steps[e.to] + (1 - e.t);
  }

  // ───────────────────────── Tháp ─────────────────────────

  drumBuffAt(s: Structure): number {
    let best = 0;
    for (const d of this.structures) {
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
    for (const e of this.enemies) {
      if (e.dead || e.spawnT < 0.05) continue;
      if (def.targets === 'ground' && e.def.flying) continue;
      const dx = e.x + e.ox - cx;
      const dy = e.y + e.oy - cy;
      if (dx * dx + dy * dy > r2) continue;
      const rem = this.remaining(e);
      if (rem < bestRem) {
        bestRem = rem;
        best = e;
      }
    }
    return best;
  }

  private updateTower(s: Structure, dt: number): void {
    const kind = s.kind as TowerKind;
    const def = TOWERS[kind];
    const st = def.levels[s.level - 1];
    s.fireT += dt;
    if (kind === 'drum') {
      s.beatT += dt;
      return;
    }
    if (kind === 'forge' && Math.random() < dt * 2.5) {
      this.fx.smoke(s.x + 0.67, s.y + 0.5, 0.5 + (s.level > 1 ? 0.02 : 0));
    }
    s.drumBuff = this.drumBuffAt(s);
    const buff = s.drumBuff + (this.moActive > 0 ? SKILL_MO.attackSpeedBonus : 0);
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
    if (kind === 'archer') {
      this.projectiles.push({
        kind: 'arrow', x: cx, y: cy - 0.1, sx: cx, sy: cy - 0.1, ex: target.x, ey: target.y, t: 0, dur: 0,
        target, damage: st.damage, splash: 0, angle: ang, level: s.level, done: false,
      });
      this.emit({ type: 'arrow' });
    } else if (kind === 'catapult') {
      const ex = target.x + target.ox;
      const ey = target.y + target.oy;
      this.projectiles.push({
        kind: 'stone', x: cx, y: cy, sx: cx, sy: cy, ex, ey, t: 0, dur: def.flightSec ?? 0.6,
        target: null, damage: st.damage, splash: st.splash ?? 1, angle: ang, level: s.level, done: false,
      });
      this.emit({ type: 'stoneLaunch' });
    } else if (kind === 'forge') {
      this.fx.flame(cx, cy, ang, st.range, s.level);
      this.fx.ring(cx, cy, 0.3, st.range, 0.3, 'rgba(240,138,36,0.0)', 2, 'rgba(240,138,36,0.16)');
      const r2 = st.range * st.range;
      for (const e of this.enemies) {
        if (e.dead || e.def.flying) continue;
        const dx = e.x + e.ox - cx;
        const dy = e.y + e.oy - cy;
        if (dx * dx + dy * dy > r2) continue;
        if (!e.def.burnImmune) {
          const dps = st.burnDps ?? 0;
          e.burnDps = e.burnT > 0 ? Math.max(e.burnDps, dps) : dps;
          e.burnT = def.burnSec ?? 3;
        }
        this.damage(e, st.damage);
      }
      this.fx.embers(cx, cy - 0.1, 3);
      this.emit({ type: 'forge' });
    }
  }

  private updateProjectiles(dt: number): void {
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
        const step = 11 * dt;
        p.angle = Math.atan2(dy, dx);
        if (d <= step + 0.05) {
          p.done = true;
          if (tgt && !tgt.dead) {
            this.damage(tgt, p.damage);
            this.fx.sparks(p.ex, p.ey, 2, '#FFF1C9');
            this.emit({ type: 'hit' });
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
          this.fx.explosion(p.ex, p.ey, p.splash);
          this.emit({ type: 'boom' });
          const r2 = p.splash * p.splash;
          for (const e of this.enemies) {
            if (e.dead || e.def.flying) continue;
            const ddx = e.x + e.ox - p.ex;
            const ddy = e.y + e.oy - p.ey;
            if (ddx * ddx + ddy * ddy <= r2) this.damage(e, p.damage);
          }
        }
      }
    }
    for (let i = ps.length - 1; i >= 0; i--) if (ps[i].done) ps.splice(i, 1);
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
    this.moT += dt;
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
    if (this.spawnQueue.length) {
      this.waveClock += dt;
      while (this.spawnQueue.length && this.spawnQueue[0].at <= this.waveClock + DT_EPS) {
        const q = this.spawnQueue.shift()!;
        const e = this.spawn(q.kind, q.gate);
        if (q.kind === 'boss' && !this.bossAnnounced) {
          this.bossAnnounced = true;
          this.emit({ type: 'boss' });
          this.fx.ring(e.x, e.y, 0.2, 2.5, 0.8, 'rgba(47,75,110,0.9)', 4);
        }
      }
    }
    if (this.debugQueue.length) {
      for (const q of this.debugQueue) q.at -= dt;
      while (this.debugQueue.length && this.debugQueue[0].at <= 0) {
        const q = this.debugQueue.shift()!;
        this.spawn(q.kind, q.gate);
      }
    }

    // Quái
    for (const e of this.enemies) {
      if (e.dead) {
        e.deathT += dt;
        continue;
      }
      this.updateEnemy(e, dt);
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
      if (isTowerKind(s.kind)) this.updateTower(s, dt);
    }
    this.updateProjectiles(dt);

    // Kỹ năng
    if (this.moActive > 0) this.moActive = Math.max(0, this.moActive - dt);
    if (this.moCd > 0) this.moCd = Math.max(0, this.moCd - dt);
    if (this.trauCd > 0) this.trauCd = Math.max(0, this.trauCd - dt);

    // Đợt
    if (this.phase === 'night') {
      if (this.waveActive && this.spawnQueue.length === 0 && this.aliveCount() === 0) {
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
    this.moCd = 0;
    this.trauCd = 0;
  }

  debugSpawnRats(n: number): void {
    this.debugSpawn('rat', n);
  }

  /** Sinh n quái loại kind luân phiên các cửa rừng (debug / Vitest). */
  debugSpawn(kind: EnemyKind, n: number, gap = 0.06): void {
    for (let k = 0; k < n; k++) this.debugQueue.push({ kind, at: k * gap, gate: k });
  }

  debugKillAll(): void {
    this.debugQueue.length = 0;
    for (const e of this.enemies) if (!e.dead) this.kill(e, true);
  }

  isWalkableTile(i: number): boolean {
    return isWalkable(this.grid, i);
  }
}

export function turnToward(cur: number, target: number, maxStep: number): number {
  let d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) <= maxStep) return target;
  return cur + Math.sign(d) * maxStep;
}
