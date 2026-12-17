/**
 * Mô phỏng headless cân bằng (V1-TEST-03). Chạy logic trận thật (src/game) trên Node, không vẽ.
 *
 *   npm run sim -- --level <all|N|N,M,…|N-M> --difficulty <easy|normal|nightmare|all> --bot <naive|good|all> --runs 50
 *                  [--seed <số|random>] [--blessings <none|all|id,id,…>] [--diag] [--no-region-tools] [--barracks]
 *   npm run sim -- --smoke          # 5 lượt/màn ở Thường, bot Khá (dùng trong npm run check)
 *
 * In bảng markdown: tỉ lệ thắng, phân bố sao, đợt thua phổ biến, so với khung Bảng B.
 * --diag thêm bảng chẩn đoán: máu đình mất theo đợt, tỉ lệ thua khi Boss còn sống, tre lúc bắt đầu đợt.
 *
 * Tất định: logic trận còn gọi Math.random (RNG có seed trong src/ → refactor R5). Script thay Math.random
 * bằng PRNG có seed cho từng lượt (seed gốc + số thứ tự lượt), nên cùng tham số → cùng kết quả.
 * Mặc định --seed 1; --seed random trả về hành vi cũ (không tất định).
 */
import { BLESSING_IDS, BlessingId, isBlessingId } from '../src/data/blessings';
import { SKILL_MO, SKILL_TRAU } from '../src/data/config';
import { DIFFICULTIES, DIFFICULTY_ORDER, Difficulty } from '../src/data/difficulty';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS, LevelDef } from '../src/data/levels';
import { GuardianId, SECRET_LEVEL, SECRET_LEVEL_ID } from '../src/data/level-secret';
import { BuildKind, FLOOD, NET, TOWERS, TowerKind, buildCost, isTowerKind } from '../src/data/towers';
import { Game, Structure } from '../src/game/game';
import { tx, ty } from '../src/game/grid';
import { TULINH_DRAGON_COST } from '../src/game/tulinh-system';

export type BotKind = 'naive' | 'good';

interface RunResult {
  won: boolean;
  stars: number;
  /** đợt đang diễn ra lúc thua (1-based) */
  lostWave: number | null;
  shrineHp: number;
  gameSec: number;
  /** máu đình mất trong lúc đợt k (0-based) là đợt mới nhất */
  hpLostByWave: number[];
  /** tre trong kho lúc đợt k (0-based) bắt đầu */
  bambooAtWave: number[];
  /** thua khi còn Boss sống trên bản đồ */
  bossAliveAtLoss: boolean;
  /** secret level only: guardians unlocked by the end and summons cast (Ấn Sơn Hà counts as 'sonHa') */
  tulinhUnlocked: string[];
  tulinhSummons: Record<string, number>;
}

// ───────────────────────── PRNG có seed (thay Math.random trong lúc mô phỏng) ─────────────────────────

const nativeRandom = Math.random;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DT = 1 / 60;
const ACT_EVERY = 0.5;
const MAX_GAME_SEC = 60 * 30;

// ───────────────────────── Tiện ích chung cho bot ─────────────────────────

function pathTiles(g: Game): number[] {
  const out: number[] = [];
  for (const p of g.previewPaths()) out.push(...p);
  return out;
}

function freeBuildTiles(g: Game): number[] {
  const out: number[] = [];
  for (let i = 0; i < g.grid.kind.length; i++) if (g.grid.kind[i] === 'build' && !g.structAt[i]) out.push(i);
  return out;
}

/** Số ô đường (đếm lặp nếu nhiều cửa đi chung) trong tầm tháp đặt ở ô i. */
function coverage(i: number, path: number[], range: number): number {
  const x = tx(i);
  const y = ty(i);
  let n = 0;
  for (const p of path) if (Math.hypot(tx(p) - x, ty(p) - y) <= range) n++;
  return n;
}

/** Các điểm trên đường bay thẳng của Ma trơi (cửa rừng → tâm đình), cách nhau 0.5 ô. */
function flightPoints(g: Game): [number, number][] {
  const c = g.grid.shrineCenter;
  const out: [number, number][] = [];
  for (const gt of g.grid.gates) {
    const sx = gt.x + 0.5;
    const sy = gt.y + 0.5;
    const n = Math.ceil(Math.hypot(c.x - sx, c.y - sy) / 0.5);
    for (let k = 0; k <= n; k++) out.push([sx + ((c.x - sx) * k) / n - 0.5, sy + ((c.y - sy) * k) / n - 0.5]);
  }
  return out;
}

function airCoverage(i: number, pts: [number, number][], range: number): number {
  let n = 0;
  for (const [px, py] of pts) if (Math.hypot(px - tx(i), py - ty(i)) <= range) n++;
  return n;
}

function hasAir(g: Game): boolean {
  return g.level.waves.some((w) => w.some((grp) => !!ENEMIES[grp.kind].flying));
}

function distToPath(i: number, path: number[]): number {
  let best = Infinity;
  for (const p of path) best = Math.min(best, Math.abs(tx(p) - tx(i)) + Math.abs(ty(p) - ty(i)));
  return best;
}

function placeAt(g: Game, kind: BuildKind, i: number): boolean {
  return g.place(kind, tx(i), ty(i)).ok;
}

function towers(g: Game): Structure[] {
  return g.structures.filter((s) => isTowerKind(s.kind));
}

function cheapestUpgrade(g: Game): Structure | null {
  let best: Structure | null = null;
  for (const s of towers(g)) {
    const c = g.upgradeCost(s);
    if (c === null || c > g.bamboo) continue;
    if (!best || c < (g.upgradeCost(best) ?? Infinity)) best = s;
  }
  return best;
}

// ───────────────────────── Bot "Ngây thơ" ─────────────────────────
// Tháp rẻ nhất (Chòi cung nỏ) gần đường, nâng cấp khi dư; không luỹ, không kỹ năng.

function naiveAct(g: Game): void {
  for (let guard = 0; guard < 20; guard++) {
    const count = towers(g).length;
    const cheap: TowerKind = 'archer';
    if (count >= 6) {
      const up = cheapestUpgrade(g);
      if (up) {
        g.upgrade(up);
        continue;
      }
    }
    if (g.bamboo < buildCost(cheap)) return;
    const path = pathTiles(g);
    const cands = freeBuildTiles(g)
      .map((i) => ({ i, d: distToPath(i, path) + Math.random() * 0.5 }))
      .filter((c) => c.d <= TOWERS.archer.levels[0].range)
      .sort((a, b) => a.d - b.d);
    if (!cands.length || !placeAt(g, cheap, cands[0].i)) return;
  }
}

// ───────────────────────── Bot "Khá" ─────────────────────────
// Luỹ kéo dài đường, tháp ở điểm hội tụ (phủ nhiều ô đường nhất), Gõ mõ khi đông quái.

interface GoodState {
  walls: number[];
  plan: TowerKind[];
}

const GOOD_PLAN: TowerKind[] = ['archer', 'archer', 'catapult', 'archer', 'archer', 'catapult', 'forge', 'archer', 'drum', 'catapult', 'archer', 'archer'];

/** Bẫy theo vùng của bot Khá (Lưới, Ruộng ngập) — tắt bằng `--no-region-tools` để so sánh. */
let regionTools = true;
/**
 * Điếm canh trong kế hoạch bot Khá — chỉ bật bằng `--barracks`. Đo 15/12/2026 (40 lượt, seed 1): thêm 2 Điếm canh
 * làm bot yếu đi (Màn 14: 83% → 33%), nên mặc định không dùng để khỏi kéo lệch số đo (ghi ở baseline, xử lý ở B2).
 */
let useBarracks = false;
let useTulinh = true;

/** Vùng 2+ có Điếm canh: chen 2 Điếm canh vào giữa và cuối kế hoạch (sau khi đã có lõi sát thương). Vùng 1 giữ nguyên. */
function goodPlanFor(g: Game): TowerKind[] {
  const plan = [...GOOD_PLAN];
  if (!g.hasEconomy || !useBarracks) return plan;
  plan.splice(6, 0, 'barracks');
  plan.splice(11, 0, 'barracks');
  return plan;
}

/** Tầm dùng để chấm điểm vị trí tháp (Trống: tầm cộng hưởng; Điếm canh: tầm gọi Dân quân). */
function placeRange(kind: TowerKind): number {
  return kind === 'drum' ? 2.5 : TOWERS[kind].levels[0].range;
}

/** Số tháp tấn công phủ tới ô đường i (dùng chọn chỗ đặt Lưới / Ruộng ngập: nơi quái bị giữ lâu thì bị bắn nhiều). */
function towersCovering(g: Game, i: number): number {
  let n = 0;
  for (const s of towers(g)) {
    if (s.kind === 'farm' || s.kind === 'barracks' || s.kind === 'drum') continue;
    if (Math.hypot(s.x - tx(i), s.y - ty(i)) <= TOWERS[s.kind as TowerKind].levels[s.level - 1].range) n++;
  }
  return n;
}

/** Giữ tối đa `max` bẫy loại `kind` trên đường, đặt ở ô đường có nhiều tháp phủ nhất; chừa lại `reserve` tre. */
function maintainTraps(g: Game, kind: 'net' | 'flood', max: number, minTowers: number, reserve: number): boolean {
  if (towers(g).length < minTowers) return false;
  if (g.structures.filter((s) => s.kind === kind).length >= max) return false;
  if (g.bamboo < buildCost(kind) + reserve) return false;
  const seen = new Set<number>();
  let best = -1;
  let bestScore = 1;
  for (const i of pathTiles(g)) {
    if (seen.has(i)) continue;
    seen.add(i);
    if (g.structAt[i] || g.grid.kind[i] !== 'road') continue;
    if (!g.checkPlace(kind, tx(i), ty(i)).ok) continue;
    const score = towersCovering(g, i) + Math.random() * 0.3;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best >= 0 && placeAt(g, kind, best);
}

/**
 * Bẫy theo vùng: Ruộng ngập (Vùng 4+, vĩnh viễn) giữ 2 ô, Lưới (Vùng 3+, 3 lần dùng) giữ 2 tấm.
 * Chỉ mua bằng tre dư: đã xây đủ kế hoạch tháp, và chỉ lúc nghỉ giữa đợt.
 * (Bản đầu bù 3 Lưới ngay khi đủ 4 tháp đốt sạch tre: Màn 10 tụt 100% → 0–10%.)
 */
function goodTraps(g: Game, st: GoodState): boolean {
  if (!regionTools) return false;
  if (g.phase !== 'day' && g.intermission === null) return false;
  const min = st.plan.length;
  if (g.level.region >= 4 && maintainTraps(g, 'flood', 2, min, 40)) return true;
  if (g.level.region >= 3 && maintainTraps(g, 'net', 2, min, 60)) return true;
  return false;
}

// Các hằng số NET/FLOOD chỉ dùng để in mô tả bot trong tiêu đề báo cáo.
const TRAP_NOTE = `Ruộng ngập ${FLOOD.cost} tre ×2 (Vùng 4+), Lưới ${NET.cost} tre ×2 (Vùng 3+) — chỉ bằng tre dư`;

function sumSteps(paths: number[][]): number {
  return paths.reduce((a, p) => a + p.length, 0);
}

/** Chọn luỹ tham lam: ô Đường làm tổng độ dài đường tăng nhiều nhất (≥ 4 ô). */
function chooseWalls(g: Game, max: number): number[] {
  const chosen: number[] = [];
  for (let k = 0; k < max; k++) {
    const base = sumSteps(g.previewPaths());
    let best = -1;
    let gain = 3;
    for (let i = 0; i < g.grid.kind.length; i++) {
      if (g.grid.kind[i] !== 'road' || g.structAt[i]) continue;
      if (!g.checkPlace('wall', tx(i), ty(i), true).ok) continue;
      const d = sumSteps(g.previewPaths(i)) - base;
      if (d > gain) {
        gain = d;
        best = i;
      }
    }
    if (best < 0 || g.bamboo < buildCost('wall') || !placeAt(g, 'wall', best)) break;
    chosen.push(best);
  }
  return chosen;
}

function goodBuild(g: Game, st: GoodState): void {
  for (let guard = 0; guard < 20; guard++) {
    // dựng lại luỹ bị phá (giữa các đợt hoặc ban ngày)
    if (g.phase === 'day' || g.intermission !== null) {
      const missing = st.walls.find((i) => !g.structAt[i]);
      if (missing !== undefined && g.bamboo >= buildCost('wall') && placeAt(g, 'wall', missing)) continue;
    }
    if (goodTraps(g, st)) continue;
    const plan = st.plan;
    const count = towers(g).length;
    if (count >= 5) {
      const up = cheapestUpgrade(g);
      if (up && (count >= plan.length || g.bamboo >= (g.upgradeCost(up) ?? 0) + 40)) {
        g.upgrade(up);
        continue;
      }
    }
    const kind = plan[Math.min(count, plan.length - 1)];
    if (count >= plan.length * 2 || g.bamboo < buildCost(kind)) return;
    const path = pathTiles(g);
    const air = kind === 'archer' && hasAir(g) ? flightPoints(g) : [];
    const range = placeRange(kind);
    let best = -1;
    let bestScore = 0;
    for (const i of freeBuildTiles(g)) {
      let score: number;
      if (kind === 'drum') {
        score = towers(g).filter((s) => Math.hypot(s.x - tx(i), s.y - ty(i)) <= range).length * 10;
      } else {
        score = coverage(i, path, range) + airCoverage(i, air, range) * 0.6 + Math.random() * 0.3;
      }
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    if (best < 0 || !placeAt(g, kind, best)) return;
  }
}

function goodSkills(g: Game): void {
  if (g.phase !== 'night') return;
  const alive = g.aliveCount();
  if (g.canUseMo() && (alive >= 10 || g.boss)) g.useMo();
  if (g.canUseRain() && (alive >= 8 || g.boss || g.enemies.some((e) => !e.dead && e.def.flying))) g.useRain();
  if (g.canUseTrau()) {
    // Gọi trâu vào chỗ đông quái đất nhất (≥ 5 con trong vùng), ưu tiên quái gần đình
    const r2 = SKILL_TRAU.radius * SKILL_TRAU.radius;
    const ground = g.enemies.filter((e) => !e.dead && !e.def.flying && !e.def.isBoss && e.state === 'move');
    let best: { x: number; y: number; n: number } | null = null;
    for (const c of ground) {
      const cx = Math.floor(c.x);
      const cy = Math.floor(c.y);
      let n = 0;
      for (const e of ground) if ((e.x + e.ox - cx - 0.5) ** 2 + (e.y + e.oy - cy - 0.5) ** 2 <= r2) n++;
      if (!best || n > best.n) best = { x: cx, y: cy, n };
    }
    if (best && best.n >= 5) g.useTrau(best.x, best.y);
  }
}

/** Secret level only: summon the four guardians and Ấn Sơn Hà when a fight is big enough to need them. */
function goodTulinh(g: Game, casts: Record<string, number>): void {
  if (!useTulinh || !g.tulinh.enabled || g.phase !== 'night') return;
  const alive = g.aliveCount();
  const crowded = alive >= 12 || Boolean(g.boss);
  const hurt = g.shrineHp <= g.maxShrineHp - 4;
  const ready = (id: GuardianId): boolean => {
    const st = g.tulinh.displayStatus(id);
    return st === 'ready' || (st === 'paidReady' && g.bamboo >= TULINH_DRAGON_COST + 150);
  };
  const cast = (id: GuardianId): void => {
    if (g.summonTulinh(id).ok) casts[id] = (casts[id] ?? 0) + 1;
  };
  if (ready('kimQuy') && (hurt || (g.boss && alive >= 8))) cast('kimQuy');
  if (ready('kyLan') && crowded) cast('kyLan');
  if (ready('phuongHoang') && crowded) cast('phuongHoang');
  if (ready('rongThan') && (g.boss || alive >= 16)) cast('rongThan');
  if (g.tulinh.displaySonHaStatus() === 'ready' && (g.boss || alive >= 14) && g.summonSonHa().ok) {
    casts.sonHa = (casts.sonHa ?? 0) + 1;
  }
}

// ───────────────────────── Chạy một lượt ─────────────────────────

export interface RunOptions {
  /** seed của PRNG thay Math.random trong lượt này; null = dùng Math.random gốc (không tất định) */
  seed?: number | null;
  /** phúc lành Cây Phúc Làng đã mở cho lượt này */
  blessings?: readonly BlessingId[];
}

export function runOnce(level: LevelDef, diff: Difficulty, bot: BotKind, opts: RunOptions = {}): RunResult {
  const seed = opts.seed ?? null;
  if (seed !== null) Math.random = mulberry32(seed);
  try {
    return simulate(level, diff, bot, opts.blessings ?? []);
  } finally {
    Math.random = nativeRandom;
  }
}

function simulate(level: LevelDef, diff: Difficulty, bot: BotKind, blessings: readonly BlessingId[]): RunResult {
  const g = new Game(level, diff, blessings);
  const st: GoodState = { walls: [], plan: GOOD_PLAN };
  if (bot === 'good') {
    st.plan = goodPlanFor(g);
    st.walls = chooseWalls(g, 2);
  }
  const casts: Record<string, number> = {};
  const act = (): void => {
    if (bot === 'naive') naiveAct(g);
    else {
      goodBuild(g, st);
      goodSkills(g);
      goodTulinh(g, casts);
    }
  };
  const hpLostByWave: number[] = [];
  const bambooAtWave: number[] = [];
  let seenWave = 0;
  let lastHp = g.shrineHp;
  const track = (): void => {
    if (g.waveIndex > seenWave) {
      seenWave = g.waveIndex;
      bambooAtWave[seenWave - 1] = g.bamboo;
      hpLostByWave[seenWave - 1] = 0;
    }
    if (seenWave > 0 && g.shrineHp < lastHp) hpLostByWave[seenWave - 1] += lastHp - g.shrineHp;
    lastHp = g.shrineHp;
  };
  act();
  g.pressWave();
  track();
  let t = 0;
  let next = 0;
  while (!g.isOver && t < MAX_GAME_SEC) {
    g.step(DT);
    t += DT;
    track();
    if (t >= next) {
      next += ACT_EVERY;
      act();
    }
  }
  const won = g.phase === 'won';
  return {
    won,
    stars: won ? g.stars : 0,
    lostWave: won ? null : g.waveIndex,
    shrineHp: g.shrineHp,
    gameSec: t,
    hpLostByWave,
    bambooAtWave,
    bossAliveAtLoss: !won && !!g.boss,
    tulinhUnlocked: (['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]).filter((id) => g.tulinh.states[id] !== 'locked'),
    tulinhSummons: casts,
  };
}

// ───────────────────────── Bảng B ─────────────────────────

function band(diff: Difficulty, bot: BotKind, level: number): [number, number] {
  // Secret level (owner decision 2026-12-16): the good bot should win 40–60% at Normal; the naive bot is not banded.
  if (level === SECRET_LEVEL_ID && diff === 'normal') return bot === 'good' ? [40, 60] : [0, 100];
  if (diff === 'easy') return bot === 'naive' ? [85, 100] : [98, 100];
  // Thường (nới 11/12/2026, chủ nhân: "quá khó"): người mới (bot ngây thơ) phải chơi được; bot Khá thắng gần hết.
  if (diff === 'normal') return bot === 'naive' ? [level === 1 ? 90 : level === 2 ? 80 : 60, 100] : [90, 100];
  return bot === 'naive' ? [0, 5] : [10, 40];
}

// ───────────────────────── CLI ─────────────────────────

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

/** `all` | `N` | `N,M,…` | `N-M` (kết hợp được: `2,4,9-12`). Trả null nếu có phần không hợp lệ. */
export function parseLevelArg(v: string, maxId: number, allCount = maxId): number[] | null {
  if (v === 'all') return Array.from({ length: allCount }, (_, i) => i + 1);
  const ids = new Set<number>();
  for (const part of v.split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
    if (!m) return null;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b > maxId || a > b) return null;
    for (let i = a; i <= b; i++) ids.add(i);
  }
  return [...ids].sort((x, y) => x - y);
}

function parseBlessings(v: string): BlessingId[] | null {
  if (v === 'none') return [];
  if (v === 'all') return [...BLESSING_IDS];
  const ids = v.split(',').map((s) => s.trim());
  return ids.every(isBlessingId) ? ids : null;
}

const fmt1 = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function main(): void {
  const smoke = process.argv.includes('--smoke');
  const diag = process.argv.includes('--diag');
  regionTools = !process.argv.includes('--no-region-tools');
  useBarracks = process.argv.includes('--barracks');
  useTulinh = !process.argv.includes('--no-tulinh');
  const lvArg = smoke ? 'all' : arg('level', 'all');
  const dArg = smoke ? 'normal' : arg('difficulty', 'normal');
  const bArg = smoke ? 'good' : arg('bot', 'all');
  const runs = smoke ? 5 : Math.max(1, Number(arg('runs', '50')) || 50);
  const seedArg = arg('seed', '1');
  const baseSeed = seedArg === 'random' ? null : Number(seedArg);
  const blessings = parseBlessings(arg('blessings', 'none'));
  // `all` = 16 màn chiến dịch; Màn Ẩn Cuối (17) chỉ chạy khi nêu rõ (`--level 17`)
  const pool = [...LEVELS, SECRET_LEVEL];
  const ids = parseLevelArg(lvArg, SECRET_LEVEL_ID, LEVELS.length);
  const levels = ids ? pool.filter((l) => ids.includes(l.id)) : [];
  const diffs = dArg === 'all' ? DIFFICULTY_ORDER : DIFFICULTY_ORDER.filter((d) => d === dArg);
  const bots: BotKind[] = bArg === 'all' ? ['naive', 'good'] : (['naive', 'good'] as BotKind[]).filter((b) => b === bArg);
  if (!levels.length || !diffs.length || !bots.length || !blessings || (baseSeed !== null && !Number.isInteger(baseSeed))) {
    console.error('Tham số sai. Ví dụ: npm run sim -- --level 2,4,9-12 --difficulty all --bot all --runs 50 [--seed 1|random] [--blessings none|all|tre_1,dinh_1] [--diag]');
    process.exit(2);
  }
  const t0 = Date.now();
  const lines: string[] = [];
  const diagLines: string[] = [];
  lines.push(`Mô phỏng ${runs} lượt/ô · seed ${baseSeed ?? 'random'} · phúc lành: ${blessings.length ? blessings.join(',') : 'không'}`);
  lines.push(`Bot Khá: Gõ mõ ${SKILL_MO.cooldownSec} s, Gọi trâu ${SKILL_TRAU.cooldownSec} s, Mưa rào ở màn có kỹ năng; ${useBarracks ? '2 Điếm canh (Vùng 2+); ' : ''}${regionTools ? TRAP_NOTE : 'không đặt bẫy theo vùng (--no-region-tools)'}`);
  lines.push('');
  lines.push('| Màn | Độ khó | Bot | Thắng | Khung Bảng B | Sao (1★/2★/3★) | Máu đình TB khi thắng | Đợt thua phổ biến |');
  lines.push('|---|---|---|---|---|---|---|---|');
  if (diag) {
    diagLines.push('Chẩn đoán — máu đình mất TB theo đợt (tính trên lượt đã tới đợt đó) · tre TB lúc bắt đầu đợt');
    diagLines.push('');
    diagLines.push('| Màn | Độ khó | Bot | Thua khi Boss còn sống | Máu đình mất theo đợt (đ1/đ2/…) | Tre đầu đợt (đ1/đ2/…) |');
    diagLines.push('|---|---|---|---|---|---|');
  }
  let outOfBand = 0;
  for (const L of levels) {
    for (const d of diffs) {
      for (const b of bots) {
        const res: RunResult[] = [];
        for (let k = 0; k < runs; k++) {
          res.push(runOnce(L, d, b, { seed: baseSeed === null ? null : baseSeed + k, blessings }));
        }
        const wins = res.filter((r) => r.won);
        const pct = Math.round((wins.length / runs) * 100);
        const [lo, hi] = band(d, b, L.id);
        const ok = pct >= lo && pct <= hi;
        if (!ok) outOfBand++;
        const stars = [1, 2, 3].map((s) => wins.filter((r) => r.stars === s).length).join('/');
        const hp = wins.length ? (wins.reduce((a, r) => a + r.shrineHp, 0) / wins.length).toFixed(1) : '—';
        const lostWaves = new Map<number, number>();
        for (const r of res) if (r.lostWave !== null) lostWaves.set(r.lostWave, (lostWaves.get(r.lostWave) ?? 0) + 1);
        const common = [...lostWaves.entries()].sort((a, c) => c[1] - a[1]).slice(0, 2)
          .map(([w, n]) => `đợt ${w} (${n})`).join(', ') || '—';
        const head = `| ${L.id} ${L.name} | ${DIFFICULTIES[d].label} | ${b === 'naive' ? 'Ngây thơ' : 'Khá'}`;
        lines.push(`${head} | ${pct}% | ${lo}–${hi}% ${ok ? '✓' : '✗'} | ${stars} | ${hp} | ${common} |`);
        if (diag) {
          const losses = res.filter((r) => !r.won);
          const bossPct = losses.length
            ? `${Math.round((losses.filter((r) => r.bossAliveAtLoss).length / losses.length) * 100)}% (${losses.length} thua)`
            : '—';
          const perWave = (pick: (r: RunResult) => number[]): string => {
            const out: string[] = [];
            for (let w = 0; w < L.waves.length; w++) {
              const vals = res.map(pick).filter((a) => a.length > w).map((a) => a[w]);
              out.push(vals.length ? fmt1(Math.round((vals.reduce((x, y) => x + y, 0) / vals.length) * 10) / 10) : '–');
            }
            return out.join('/');
          };
          diagLines.push(`${head} | ${bossPct} | ${perWave((r) => r.hpLostByWave)} | ${perWave((r) => r.bambooAtWave)} |`);
        }
      }
    }
  }
  lines.push('');
  lines.push(`Lệch khung: ${outOfBand} ô · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (diag) lines.push('', ...diagLines);
  console.log(lines.join('\n'));
}

if (process.argv[1] && /sim\.ts$/.test(process.argv[1])) main();
