import { SKILL_TRAU } from '../data/config';
import type { BattleContext } from './battle-context';
import { tx, ty } from './grid';
import type { Enemy } from './types';

/** Ô mà quái bị đẩy lùi không được vượt qua (V1-SKL-04). Rắn độc đi được ô luỹ nên bị đẩy qua/vào luỹ được. */
function blocksPush(ctx: BattleContext, i: number, e: Enemy): boolean {
  if (ctx.grid.kind[i] !== 'road') return true; // ô Cản, cửa rừng, đình
  if (e.def.wallCost !== undefined) return false;
  const s = ctx.structAt[i];
  return !!s && s.kind === 'wall' && s.hp > 0;
}

/** Tính các điểm trượt lùi theo `hist`, tối đa maxTiles ô, rồi chuyển quái sang trạng thái bị đẩy. */
export function pushBack(ctx: BattleContext, e: Enemy, maxTiles: number = SKILL_TRAU.pushTiles): void {
  // V1-ENM-09: Lợn lòi bị Gọi trâu đẩy thì mất đà lao
  e.charging = false;
  e.straightCount = 0;
  e.stumbleT = 0;
  e.dirX = 0;
  e.dirY = 0;
  // vị trí hiện tại: giữa from→to (t), hoặc đứng ở from
  const pts: number[] = [];
  let dist = e.to !== e.from ? e.t : 0;
  let end = -1;
  let endIdx = -1;
  // ô hiện tại (from) — quái đang đứng trong/ra khỏi ô này nên luôn được về tâm của nó
  const h = e.hist;
  let k = h.length - 1;
  if (k >= 0 && h[k] === e.from && !blocksPush(ctx, e.from, e)) {
    end = e.from;
    endIdx = k;
    pts.push(tx(e.from) + 0.5, ty(e.from) + 0.5);
    k--;
  }
  while (end >= 0 && k >= 0 && dist + 1 <= maxTiles + 1e-9) {
    const prev = h[k];
    if (blocksPush(ctx, prev, e)) break;
    dist += 1;
    end = prev;
    endIdx = k;
    pts.push(tx(prev) + 0.5, ty(prev) + 0.5);
    k--;
  }
  if (end < 0) {
    // không lùi được (vd vừa ra khỏi cửa rừng): chỉ choáng tại chỗ
    e.stunT = e.def.boss?.pushStunSec ?? SKILL_TRAU.stunSec;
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
