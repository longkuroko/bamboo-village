import { GAME } from '../data/config';
import { ENEMIES, EnemyKind } from '../data/enemies';
import type { BattleContext } from './battle-context';
import { idx, tx, ty } from './grid';
import type { Navigator } from './navigator';
import type { Enemy } from './types';

/** Tạo quái mới (theo cửa rừng hoặc đẻ từ boss) với máu/tốc đã nhân hệ số màn và độ khó. */
export class EnemyFactory {
  constructor(
    private readonly ctx: BattleContext,
    private readonly navigator: Navigator,
  ) {}

  spawn(kind: EnemyKind, gate: number): Enemy {
    const g = this.ctx.grid.gates[gate % this.ctx.grid.gates.length];
    const e = this.makeEnemy(kind, idx(g.x, g.y));
    e.gate = gate;
    return e;
  }

  private makeEnemy(kind: EnemyKind, tile: number): Enemy {
    const def = ENEMIES[kind];
    // máu = gốc × hệ số màn (trừ boss, Rắn con) × hệ số độ khó (mọi quái) — V1-DIFF-01
    const hp = Math.round(def.hp * (def.scaleHp ? this.ctx.level.hpMul : 1) * this.ctx.diff.hpMul);
    const jitter = kind === 'boss' ? 0 : 0.15;
    const e: Enemy = {
      id: this.ctx.allocId(), kind, def, hp, maxHp: hp, speed: def.speed * this.ctx.diff.speedMul,
      x: tx(tile) + 0.5, y: ty(tile) + 0.5,
      ox: (Math.random() * 2 - 1) * jitter, oy: (Math.random() * 2 - 1) * jitter,
      from: tile, to: tile, t: 0, entered: true, state: 'move', wall: -1,
      angle: 0, walk: Math.random() * 10, flashT: 0, burnT: 0, burnDps: 0,
      dead: false, deathT: 0, spawnT: 0, broodT: GAME.bossSpawnIntervalSec, attackT: 0, trail: [], gate: 0,
      hist: [tile], slide: [], stunT: 0, slowT: 0,
    };
    if (def.flying) {
      const c = this.ctx.grid.shrineCenter;
      e.angle = Math.atan2(c.y - e.y, c.x - e.x);
    } else {
      this.navigator.chooseNext(e);
      if (e.to !== e.from) e.angle = Math.atan2(ty(e.to) - ty(e.from), tx(e.to) - tx(e.from));
    }
    for (let k = 0; k < 24; k++) e.trail.push(e.x, e.y);
    this.ctx.enemies.push(e);
    return e;
  }

  spawnBrood(boss: Enemy, n: number): void {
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
    this.ctx.fx.ink(boss.x, boss.y, 8, '#2F4B6E');
    this.ctx.fx.ring(boss.x, boss.y, 0.1, 0.8, 0.4, 'rgba(47,75,110,0.9)', 3);
  }
}
