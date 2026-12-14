/**
 * Mô phỏng headless cân bằng (V1-TEST-03). Chạy logic trận thật (src/game) trên Node, không vẽ.
 *
 *   npm run sim -- --level <1-4|all> --difficulty <easy|normal|nightmare|all> --bot <naive|good|all> --runs 50
 *   npm run sim -- --smoke          # 5 lượt/màn ở Thường, bot Khá (dùng trong npm run check)
 *
 * In bảng markdown: tỉ lệ thắng, phân bố sao, đợt thua phổ biến, so với khung Bảng B.
 * MVP còn Math.random → kết quả là tỉ lệ trung bình, không tất định (RNG có seed → v1.1).
 */
import { SKILL_MO, SKILL_TRAU } from '../src/data/config';
import { DIFFICULTIES, DIFFICULTY_ORDER, Difficulty } from '../src/data/difficulty';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS, LevelDef } from '../src/data/levels';
import { BuildKind, TOWERS, TowerKind, buildCost, isTowerKind } from '../src/data/towers';
import { Game, Structure } from '../src/game/game';
import { tx, ty } from '../src/game/grid';

export type BotKind = 'naive' | 'good';

interface RunResult {
  won: boolean;
  stars: number;
  /** đợt đang diễn ra lúc thua (1-based) */
  lostWave: number | null;
  shrineHp: number;
  gameSec: number;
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
    const count = towers(g).length;
    if (count >= 5) {
      const up = cheapestUpgrade(g);
      if (up && (count >= GOOD_PLAN.length || g.bamboo >= (g.upgradeCost(up) ?? 0) + 40)) {
        g.upgrade(up);
        continue;
      }
    }
    const kind = GOOD_PLAN[Math.min(count, GOOD_PLAN.length - 1)];
    if (count >= GOOD_PLAN.length * 2 || g.bamboo < buildCost(kind)) return;
    const path = pathTiles(g);
    const air = kind === 'archer' && hasAir(g) ? flightPoints(g) : [];
    const range = kind === 'drum' ? 2.5 : TOWERS[kind].levels[0].range;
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

// ───────────────────────── Chạy một lượt ─────────────────────────

export function runOnce(level: LevelDef, diff: Difficulty, bot: BotKind): RunResult {
  const g = new Game(level, diff);
  const st: GoodState = { walls: [], plan: GOOD_PLAN };
  if (bot === 'good') st.walls = chooseWalls(g, 2);
  const act = (): void => {
    if (bot === 'naive') naiveAct(g);
    else {
      goodBuild(g, st);
      goodSkills(g);
    }
  };
  act();
  g.pressWave();
  let t = 0;
  let next = 0;
  while (!g.isOver && t < MAX_GAME_SEC) {
    g.step(DT);
    t += DT;
    if (t >= next) {
      next += ACT_EVERY;
      act();
    }
  }
  const won = g.phase === 'won';
  return { won, stars: won ? g.stars : 0, lostWave: won ? null : g.waveIndex, shrineHp: g.shrineHp, gameSec: t };
}

// ───────────────────────── Bảng B ─────────────────────────

function band(diff: Difficulty, bot: BotKind, level: number): [number, number] {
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

function main(): void {
  const smoke = process.argv.includes('--smoke');
  const lvArg = smoke ? 'all' : arg('level', 'all');
  const dArg = smoke ? 'normal' : arg('difficulty', 'normal');
  const bArg = smoke ? 'good' : arg('bot', 'all');
  const runs = smoke ? 5 : Math.max(1, Number(arg('runs', '50')) || 50);
  const levels = lvArg === 'all' ? LEVELS : LEVELS.filter((l) => String(l.id) === lvArg);
  const diffs = dArg === 'all' ? DIFFICULTY_ORDER : DIFFICULTY_ORDER.filter((d) => d === dArg);
  const bots: BotKind[] = bArg === 'all' ? ['naive', 'good'] : (['naive', 'good'] as BotKind[]).filter((b) => b === bArg);
  if (!levels.length || !diffs.length || !bots.length) {
    console.error('Tham số sai. Ví dụ: npm run sim -- --level all --difficulty all --bot all --runs 50');
    process.exit(2);
  }
  const t0 = Date.now();
  const lines: string[] = [];
  lines.push(`Mô phỏng ${runs} lượt/ô (bot Khá dùng Gõ mõ ${SKILL_MO.cooldownSec} s, Gọi trâu ${SKILL_TRAU.cooldownSec} s ở màn có kỹ năng)`);
  lines.push('');
  lines.push('| Màn | Độ khó | Bot | Thắng | Khung Bảng B | Sao (1★/2★/3★) | Máu đình TB khi thắng | Đợt thua phổ biến |');
  lines.push('|---|---|---|---|---|---|---|---|');
  let outOfBand = 0;
  for (const L of levels) {
    for (const d of diffs) {
      for (const b of bots) {
        const res: RunResult[] = [];
        for (let k = 0; k < runs; k++) res.push(runOnce(L, d, b));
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
        lines.push(`| ${L.id} ${L.name} | ${DIFFICULTIES[d].label} | ${b === 'naive' ? 'Ngây thơ' : 'Khá'} | ${pct}% | ${lo}–${hi}% ${ok ? '✓' : '✗'} | ${stars} | ${hp} | ${common} |`);
      }
    }
  }
  lines.push('');
  lines.push(`Lệch khung: ${outOfBand} ô · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log(lines.join('\n'));
}

if (process.argv[1] && /sim\.ts$/.test(process.argv[1])) main();
