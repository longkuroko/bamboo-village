import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS } from '../src/data/levels';
import { PIT, WALL } from '../src/data/towers';
import { DIFFICULTIES } from '../src/data/difficulty';
import { Enemy, Game } from '../src/game/game';
import { idx, tx, ty } from '../src/game/grid';
import { costField, enterCost, tracePath } from '../src/game/path';

const DT = 1 / 60;
const level1 = LEVELS.find((l) => l.id === 1)!;
const WALL_TILE = idx(9, 8);

function nightGame(difficulty: 'easy' | 'normal' | 'nightmare' = 'normal'): Game {
  const g = new Game(level1, difficulty);
  g.phase = 'night';
  g.bamboo = 9999;
  return g;
}

function spawnVenom(g: Game): Enemy {
  g.debugSpawn('venom', 1);
  g.step(DT);
  return g.enemies[g.enemies.length - 1];
}

/** Số bước (ô) của đường đi theo chi phí của một loại quái từ cửa rừng đầu tiên. */
function stepsFor(g: Game, kind: 'rat' | 'venom'): number {
  const m = ENEMIES[kind];
  const field = costField(g.grid, g.walls, m);
  const gate = g.grid.gates[0];
  return tracePath(g.grid, g.walls, m, field, idx(gate.x, gate.y)).length - 1;
}

/** Chạy tới khi quái chết/tới đình; trả số khung hình đã chạy và các trạng thái đã gặp. */
function run(g: Game, e: Enemy, maxSec = 120): { frames: number; states: Set<string> } {
  const states = new Set<string>();
  let frames = 0;
  while (!e.dead && frames < maxSec / DT) {
    g.step(DT);
    states.add(e.state);
    frames++;
  }
  expect(e.dead).toBe(true);
  return { frames, states };
}

describe('Rắn độc — số liệu Bảng R (V1-SNK-01, 02)', () => {
  it('chỉ số đúng Bảng R', () => {
    const v = ENEMIES.venom;
    expect([v.hp, v.armor, v.speed, v.reward, v.shrineDamage, v.breakRate]).toEqual([70, 0, 1.0, 6, 2, 0]);
    expect([v.wallCost, v.wallSpeedMul]).toEqual([2, 0.5]);
    expect([v.small, v.burnImmune, v.scaleHp, v.flying]).toEqual([false, false, true, false]);
  });

  it('máu = 70 × hệ số máu màn (× hệ số Ác mộng của màn) × hệ số máu độ khó (mọi độ khó)', () => {
    for (const d of ['easy', 'normal', 'nightmare'] as const) {
      const e = spawnVenom(nightGame(d));
      const levelMul = level1.hpMul * (d === 'nightmare' ? level1.nightmareHpMul ?? 1 : 1);
      expect(e.maxHp).toBe(Math.round(70 * levelMul * DIFFICULTIES[d].hpMul));
    }
  });
});

describe('Rắn độc — tìm đường qua luỹ (V1-SNK-02, V1-SNK-06)', () => {
  it('chi phí bước vào ô luỹ còn máu = 2 (Chuột ≈ 49)', () => {
    const g = nightGame();
    g.place('wall', 9, 8);
    expect(enterCost(g.grid, g.walls, ENEMIES.venom, WALL_TILE)).toBe(2);
    expect(enterCost(g.grid, g.walls, ENEMIES.rat, WALL_TILE)).toBeCloseTo(49, 1);
    expect(enterCost(g.grid, g.walls, ENEMIES.venom, idx(5, 4))).toBe(1);
    expect(enterCost(g.grid, g.walls, ENEMIES.venom, idx(0, 0))).toBe(Infinity);
  });

  it('Màn 1, luỹ (9,8): Chuột đi vòng 34 ô, Rắn độc đi thẳng xuyên luỹ 26 ô', () => {
    const g = nightGame();
    expect(stepsFor(g, 'rat')).toBe(26);
    expect(stepsFor(g, 'venom')).toBe(26);
    expect(g.place('wall', 9, 8).ok).toBe(true);
    expect(stepsFor(g, 'rat')).toBe(34);
    expect(stepsFor(g, 'venom')).toBe(26);
  });
});

describe('Rắn độc — không phá luỹ, đi chậm trong ô luỹ (V1-SNK-02, ENM-05 logic)', () => {
  it('đi qua luỹ: không bao giờ ở trạng thái phá, luỹ giữ nguyên máu, vẫn tới đình (−2 máu)', () => {
    const g = nightGame();
    g.place('wall', 9, 8);
    const wall = g.structAt[WALL_TILE]!;
    const e = spawnVenom(g);
    const { states } = run(g, e);
    expect(states.has('break')).toBe(false);
    expect(g.structAt[WALL_TILE]).toBe(wall);
    expect(wall.hp).toBe(WALL.hp);
    expect(g.shrineHp).toBe(20 - ENEMIES.venom.shrineDamage);
  });

  it('trong ô luỹ tốc ×0.5: đi xuyên một ô luỹ chậm hơn đường trống đúng 1.0 s', () => {
    const free = nightGame();
    const a = run(free, spawnVenom(free)).frames;
    const walled = nightGame();
    walled.place('wall', 9, 8);
    const b = run(walled, spawnVenom(walled)).frames;
    // 1 ô ở tốc 1.0 ô/s = 1 s; ở ×0.5 = 2 s → thêm 1 s (60 khung), sai số vài khung do làm tròn bước
    expect((b - a) * DT).toBeGreaterThan(0.9);
    expect((b - a) * DT).toBeLessThan(1.1);
  });

  it('Chuột đi vòng còn Rắn độc xuyên qua: cả hai tới đình mà luỹ vẫn nguyên máu', () => {
    const g = nightGame();
    g.place('wall', 9, 8);
    const wall = g.structAt[WALL_TILE]!;
    g.debugSpawn('rat', 1);
    g.debugSpawn('venom', 1);
    for (let k = 0; k < 5; k++) g.step(DT);
    const both = [...g.enemies];
    expect(both.map((x) => x.kind).sort()).toEqual(['rat', 'venom']);
    for (let k = 0; k < 90 / DT && !both.every((x) => x.dead); k++) g.step(DT);
    expect(both.every((x) => x.dead)).toBe(true);
    expect(g.shrineHp).toBe(20 - ENEMIES.rat.shrineDamage - ENEMIES.venom.shrineDamage);
    expect(wall.hp).toBe(WALL.hp);
  });
});

describe('Rắn độc — bẫy và Gọi trâu (V1-SNK-03)', () => {
  it('hố chông: Rắn độc không phải quái nhỏ → nhận 120 dame bỏ qua giáp, không bị giết ngay', () => {
    const g = nightGame();
    g.place('pit', 8, 8);
    const e = spawnVenom(g);
    e.hp = e.maxHp = 1000;
    run(g, e);
    // quái chỉ chết do tới đình, không do hố; máu mất đúng 120 từ hố
    expect(e.hp).toBe(1000 - PIT.damage);
  });

  it('Gọi trâu đẩy lùi được Rắn độc qua cả ô luỹ (Chuột thì dừng trước luỹ)', () => {
    const g = new Game({ ...level1, skills: { trau: true } });
    g.phase = 'night';
    g.bamboo = 9999;
    g.place('wall', 9, 8);
    const e = spawnVenom(g);
    // chờ tới khi Rắn độc vừa ra khỏi ô luỹ (đứng ở (10,8))
    for (let k = 0; k < 60 / DT && e.from !== idx(10, 8); k++) g.step(DT);
    expect(e.from).toBe(idx(10, 8));
    expect(g.useTrau(10, 8)).toBe(true);
    for (let k = 0; k < 2 / DT && e.state === 'pushed'; k++) g.step(DT);
    // bị đẩy xuyên qua ô luỹ (9,8) về phía tây (x ≤ 8)
    expect(ty(e.from)).toBe(8);
    expect(tx(e.from)).toBeLessThanOrEqual(8);
    expect(g.structAt[WALL_TILE]?.hp).toBe(WALL.hp);
  });
});
