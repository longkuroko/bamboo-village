import { describe, expect, it } from 'vitest';
import { SKILL_TRAU } from '../src/data/config';
import { EnemyKind } from '../src/data/enemies';
import { LEVELS, LevelDef } from '../src/data/levels';
import { SPIKE } from '../src/data/towers';
import { Enemy, Game } from '../src/game/game';
import { idx, tx, ty } from '../src/game/grid';

const DT = 1 / 60;
// Bản đồ mẫu: Màn 1 (một cửa (0,2), vòng bờ ruộng quanh (9,8)) có bật Gọi trâu
const SAMPLE: LevelDef = { ...LEVELS.find((l) => l.id === 1)!, skills: { trau: true } };

function nightGame(level: LevelDef = SAMPLE): Game {
  const g = new Game(level);
  g.phase = 'night';
  g.bamboo = 9999;
  return g;
}

function spawn(g: Game, kind: EnemyKind): Enemy {
  g.debugSpawn(kind, 1);
  g.step(DT);
  return g.enemies[g.enemies.length - 1];
}

function runUntil(g: Game, cond: () => boolean, maxSec = 60): void {
  for (let t = 0; t < maxSec && !cond(); t += DT) g.step(DT);
  expect(cond()).toBe(true);
}

/** Chạy hết trượt + choáng. */
function settle(g: Game, e: Enemy): void {
  runUntil(g, () => e.state !== 'pushed', 2);
}

const at = (x: number, y: number) => idx(x, y);

describe('Gọi trâu — đẩy lùi theo đường đã đi (V1-SKL-03, 04, 09)', () => {
  it('đẩy lùi đúng số ô theo đường đã đi (≤ 3 ô), rồi choáng 1 s', () => {
    const g = nightGame();
    const e = spawn(g, 'rat');
    runUntil(g, () => e.hist.length >= 8);
    const hist = [...e.hist];
    const t = e.t;
    expect(g.useTrau(tx(e.from), ty(e.from))).toBe(true);
    expect(e.state).toBe('pushed');
    settle(g, e);
    // đang ở giữa from→to (t > 0) → về from rồi lùi thêm 2 ô; t = 0 → lùi 3 ô
    const back = t > 0 ? 2 : 3;
    expect(e.from).toBe(hist[hist.length - 1 - back]);
    expect(e.stunT).toBeGreaterThan(0);
    expect(e.stunT).toBeLessThanOrEqual(SKILL_TRAU.stunSec);
    expect(e.hp).toBe(e.maxHp - SKILL_TRAU.damage);
  });

  it('dừng trước ô luỹ còn máu, không đẩy qua luỹ', () => {
    const g = nightGame();
    const e = spawn(g, 'rat');
    runUntil(g, () => e.from === at(11, 8));
    expect(g.place('wall', 9, 8).ok).toBe(true);
    g.useTrau(11, 8);
    settle(g, e);
    expect(e.from).toBe(at(10, 8));
    expect(g.structAt[at(9, 8)]?.hp).toBe(150);
  });

  it('không đẩy qua/vào cửa rừng', () => {
    const g = nightGame();
    const e = spawn(g, 'rat');
    runUntil(g, () => e.from === at(1, 2));
    g.useTrau(1, 2);
    settle(g, e);
    expect(e.from).toBe(at(1, 2));
    expect(g.grid.kind[e.from]).toBe('road');
  });

  it('không quái nào kết thúc ở ô Cản hay ô luỹ', () => {
    const g = nightGame();
    g.debugSpawn('rat', 12, 0.4);
    runUntil(g, () => g.enemies.length >= 12, 10);
    g.step(3);
    for (const e of g.enemies) if (!e.dead) g.useTrau(tx(e.from), ty(e.from)) || (g.trauCd = 0);
    for (let k = 0; k < 120; k++) g.step(DT);
    for (const e of g.enemies) {
      if (e.dead) continue;
      expect(g.grid.kind[e.from]).toBe('road');
      expect(g.structAt[e.from]?.kind).not.toBe('wall');
    }
  });

  it('hết choáng → tính lại đường và đi tiếp tới đình', () => {
    const g = nightGame();
    const e = spawn(g, 'rat');
    runUntil(g, () => e.hist.length >= 8);
    g.useTrau(tx(e.from), ty(e.from));
    settle(g, e);
    runUntil(g, () => e.stunT === 0, 2);
    g.step(DT);
    expect(e.state).toBe('move');
    expect(e.to).not.toBe(e.from);
    const hpBefore = g.shrineHp;
    runUntil(g, () => e.dead, 60);
    expect(g.shrineHp).toBe(hpBefore - e.def.shrineDamage);
  });

  it('quái đang phá luỹ bị đẩy thì ngừng phá, luỹ giữ nguyên máu', () => {
    const g = nightGame();
    const e = spawn(g, 'tiger');
    // Cọp phá luỹ ở (9,8) thay vì đi vòng
    g.place('wall', 9, 8);
    runUntil(g, () => e.state === 'break', 60);
    const wall = g.structAt[at(9, 8)]!;
    g.useTrau(tx(e.from), ty(e.from));
    const hp = wall.hp;
    expect(e.state).toBe('pushed');
    for (let k = 0; k < 30; k++) g.step(DT);
    expect(wall.hp).toBe(hp);
  });
});

describe('Gọi trâu — boss, Ma trơi, bẫy (V1-SKL-05, 09)', () => {
  it('boss: nhận dame, không bị đẩy/choáng, chậm 50% trong 3 s', () => {
    const g = nightGame();
    const b = spawn(g, 'boss');
    runUntil(g, () => b.hist.length >= 4, 30);
    const from = b.from;
    const hp = b.hp;
    g.useTrau(tx(b.from), ty(b.from));
    expect(b.hp).toBe(hp - (SKILL_TRAU.damage - b.def.armor));
    expect(b.state).toBe('move');
    expect(b.stunT).toBe(0);
    expect(b.slowT).toBe(SKILL_TRAU.bossSlowSec);
    expect(b.from).toBe(from);
    // đi chậm: 1 s đi được ≈ 50% quãng đường bình thường
    const x0 = b.x;
    const y0 = b.y;
    for (let k = 0; k < 30; k++) g.step(DT);
    const moved = Math.hypot(b.x - x0, b.y - y0);
    expect(moved).toBeLessThan(b.speed * 0.5 * 0.5 + 0.05);
  });

  it('Ma trơi không bị ảnh hưởng', () => {
    const g = nightGame();
    const w = spawn(g, 'wisp');
    g.step(1);
    const hp = w.hp;
    expect(g.useTrau(Math.floor(w.x), Math.floor(w.y))).toBe(true);
    expect(w.hp).toBe(hp);
    expect(w.state).toBe('move');
    expect(w.stunT).toBe(0);
  });

  it('bẫy không kích hoạt khi bị đẩy lùi qua; kích hoạt khi đi tiến lại vào ô bẫy', () => {
    const g = nightGame();
    const e = spawn(g, 'rat');
    runUntil(g, () => e.from === at(11, 8));
    expect(g.place('spike', 10, 8).ok).toBe(true);
    const spike = g.structAt[at(10, 8)]!;
    g.useTrau(11, 8);
    settle(g, e);
    expect(e.from).not.toBe(at(10, 8)); // đã trượt qua ô bẫy
    expect(spike.durability).toBe(SPIKE.durability);
    runUntil(g, () => spike.durability < SPIKE.durability || e.dead, 10);
    expect(spike.durability).toBe(SPIKE.durability - 1);
  });

  it('chỉ dùng ở màn có kỹ năng, ban đêm, khi hết hồi chiêu; hồi chiêu 40 s', () => {
    const noSkill = new Game(LEVELS.find((l) => l.id === 1)!);
    noSkill.phase = 'night';
    expect(noSkill.useTrau(5, 5)).toBe(false);
    const day = new Game(SAMPLE);
    expect(day.useTrau(5, 5)).toBe(false);
    const g = nightGame();
    expect(g.useTrau(5, 5)).toBe(true);
    expect(g.trauCd).toBe(SKILL_TRAU.cooldownSec);
    expect(g.useTrau(5, 5)).toBe(false);
    for (let k = 0; k < 60 * 40 + 2; k++) g.step(DT);
    expect(g.trauCd).toBe(0);
    expect(LEVELS.filter((l) => l.skills?.trau).map((l) => l.id)).toEqual(LEVELS.filter((l) => l.id >= 3).map((l) => l.id));
  });
});
