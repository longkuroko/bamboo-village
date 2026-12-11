/** BUG-08: Ma trơi đi theo cùng đường với quái mặt đất (bị luỹ bẻ hướng), vẫn lơ lửng qua bẫy. */
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { Game } from '../src/game/game';
import { idx, tx, ty } from '../src/game/grid';
import type { Enemy } from '../src/game/types';

const DT = 1 / 60;
const level = (id: number) => LEVELS.find((l) => l.id === id)!;

/** Sinh một con quái ở cửa 0 rồi chạy tới khi hết (tới đình/chết) hoặc quá giờ; trả các ô đã đi qua. */
function walk(g: Game, kind: 'rat' | 'wisp', maxSec = 120): number[] {
  g.debugSpawn(kind, 1);
  g.step(DT);
  const e = g.enemies.find((x) => !x.dead) as Enemy;
  const tiles = [e.from];
  for (let t = 0; t < maxSec / DT && !e.dead; t++) {
    g.step(DT);
    if (tiles[tiles.length - 1] !== e.from) tiles.push(e.from);
  }
  if (tiles[tiles.length - 1] !== e.to) tiles.push(e.to); // ô cuối: đình (quái chết ngay khi bước vào)
  return tiles;
}

describe('Ma trơi đi theo đường', () => {
  for (const id of [1, 2, 3, 4]) {
    it(`Màn ${id}: đường của Ma trơi trùng đường Chuột và tới đình`, () => {
      const rat = walk(new Game(level(id)), 'rat');
      const wisp = walk(new Game(level(id)), 'wisp');
      expect(wisp).toEqual(rat);
      const g = new Game(level(id));
      expect(g.grid.kind[wisp[wisp.length - 1]]).toBe('shrine');
    });
  }

  it('Ma trơi tới đình thì trừ máu đình', () => {
    const g = new Game(level(1));
    const hp = g.shrineHp;
    walk(g, 'wisp');
    expect(g.shrineHp).toBe(hp - 1);
  });

  it('đặt luỹ chắn đường thì Ma trơi bị bẻ hướng, không đi xuyên ô luỹ', () => {
    const g = new Game(level(1));
    const base = g.previewPaths()[0];
    // chọn ô đường giữa lối đi mà đặt luỹ vẫn còn lối khác
    const wallTile = base.slice(2, -2).find((i) => g.place('wall', tx(i), ty(i)).ok);
    expect(wallTile).toBeDefined();
    const wisp = walk(g, 'wisp');
    expect(wisp).not.toContain(wallTile);
    expect(g.grid.kind[wisp[wisp.length - 1]]).toBe('shrine');
    expect(g.structAt[wallTile as number]?.hp).toBeGreaterThan(0); // Ma trơi không phá luỹ
  });

  it('Ma trơi vẫn bay qua bẫy: không kích hoạt cọc', () => {
    const g = new Game(level(1));
    const path = g.previewPaths()[0];
    const tile = path[Math.floor(path.length / 2)];
    expect(g.place('spike', tx(tile), ty(tile)).ok).toBe(true);
    const s = g.structAt[tile]!;
    const dur = s.durability;
    walk(g, 'wisp');
    expect(s.durability).toBe(dur);
    expect(g.structAt[idx(tx(tile), ty(tile))]).toBe(s);
  });
});
