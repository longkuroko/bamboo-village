import { GAME } from '../data/config';
import { ENEMIES, EnemyKind } from '../data/enemies';
import { secretMoonPhaseForWave } from '../data/level-secret';
import type { BattleContext } from './battle-context';
import { initBossAbilityCds } from './boss-abilities';
import { idx, tx, ty } from './grid';
import type { Navigator } from './navigator';
import type { Enemy } from './types';

/** Tạo quái mới (theo cửa rừng hoặc đẻ từ boss) với máu/tốc đã nhân hệ số màn và độ khó. */
export class EnemyFactory {
  constructor(
    private readonly ctx: BattleContext,
    private readonly navigator: Navigator,
  ) {}

  spawn(kind: EnemyKind, gate: number, hpScale = 1): Enemy {
    const g = this.ctx.grid.gates[gate % this.ctx.grid.gates.length];
    const e = this.makeEnemy(kind, idx(g.x, g.y), hpScale);
    e.gate = gate;
    return e;
  }

  private makeEnemy(kind: EnemyKind, tile: number, hpScale = 1): Enemy {
    const def = ENEMIES[kind];
    // máu = gốc × hệ số màn (trừ boss cốt truyện, Rắn con; ở Ác mộng nhân thêm hệ số riêng của màn)
    //       × hệ số mốc boss × hệ số độ khó × độ dốc theo đợt
    const waveMul = 1 + Math.max(0, this.ctx.waveIndex - 1) * this.ctx.diff.waveHpStep;
    const lv = this.ctx.level;
    const moon = secretMoonPhaseForWave(lv.id, this.ctx.waveIndex);
    const levelMul = def.scaleHp ? lv.hpMul * (this.ctx.diff.id === 'nightmare' ? lv.nightmareHpMul ?? 1 : 1) : 1;
    const hp = Math.max(1, Math.round(def.hp * levelMul * hpScale * this.ctx.diff.hpMul * waveMul * (moon?.hpMul ?? 1)));
    const jitter = def.isBoss ? 0 : 0.15;
    const e: Enemy = {
      id: this.ctx.allocId(), kind, def, hp, maxHp: hp, speed: def.speed * this.ctx.diff.speedMul * (moon?.speedMul ?? 1),
      x: tx(tile) + 0.5, y: ty(tile) + 0.5,
      ox: (Math.random() * 2 - 1) * jitter, oy: (Math.random() * 2 - 1) * jitter,
      from: tile, to: tile, t: 0, entered: true, state: 'move', wall: -1,
      angle: 0, walk: Math.random() * 10, flashT: 0, burnT: 0, burnDps: 0,
      dead: false, deathT: 0, spawnT: 0, broodT: GAME.bossSpawnIntervalSec, attackT: 0, trail: [], gate: 0,
      hist: [tile], slide: [], stunT: 0, slowT: 0, bossPhase: 1, abilityCds: [],
      dirX: 0, dirY: 0, straightCount: 0, charging: false, stumbleT: 0, rallyT: 0, engagedBy: null,
    };
    e.abilityCds = initBossAbilityCds(e);
    this.navigator.chooseNext(e);
    if (e.to !== e.from) {
      e.dirX = tx(e.to) - tx(e.from);
      e.dirY = ty(e.to) - ty(e.from);
      e.angle = Math.atan2(e.dirY, e.dirX);
    }
    for (let k = 0; k < 24; k++) e.trail.push(e.x, e.y);
    this.ctx.enemies.push(e);
    return e;
  }

  spawnBrood(boss: Enemy, n: number, kindOverride?: EnemyKind): void {
    const tile = boss.state === 'move' && boss.t >= 0.5 ? boss.to : boss.from;
    const childKind = kindOverride ?? boss.def.broodKind ?? 'snake';
    for (let k = 0; k < n; k++) {
      const s = this.makeEnemy(childKind, tile);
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
