/**
 * Số liệu một trận để hiện ở màn kết (V1-GPL-05): đường dài nhất đã bẻ, quái đã hạ, quái bị trâu húc,
 * máu đình mất theo loại quái. Chỉ lắng nghe sự kiện — không ghi vào trạng thái trận.
 */
import type { EnemyKind } from '../data/enemies';
import { pathSteps } from './path-delta';
import type { GameEvent } from './types';

export interface BattleStatsSource {
  previewPaths(): number[][];
  on(listener: (e: GameEvent) => void): void;
}

export class BattleStats {
  kills = 0;
  trauHits = 0;
  /** chênh lệch lớn nhất (ô) của đường ngắn nhất so với bản đồ không luỹ, ở bất kỳ cửa rừng nào, trong cả trận */
  longestDetour = 0;
  readonly shrineDamageByKind: Partial<Record<EnemyKind, number>> = {};
  private readonly baseline: number[];

  constructor(private readonly src: BattleStatsSource) {
    this.baseline = pathSteps(src.previewPaths());
    src.on((e) => this.observe(e));
  }

  /** Loại quái đã trừ máu đình nhiều nhất; không có → null. */
  get worstKind(): EnemyKind | null {
    let best: EnemyKind | null = null;
    let max = 0;
    for (const [kind, dmg] of Object.entries(this.shrineDamageByKind) as [EnemyKind, number][]) {
      if (dmg > max) {
        max = dmg;
        best = kind;
      }
    }
    return best;
  }

  private observe(e: GameEvent): void {
    switch (e.type) {
      case 'kill': this.kills++; break;
      case 'trau': this.trauHits += e.hits; break;
      case 'shrineHit':
        this.shrineDamageByKind[e.kind] = (this.shrineDamageByKind[e.kind] ?? 0) + e.damage;
        break;
      case 'wallsChanged': this.sampleDetour(); break;
      default: break;
    }
  }

  private sampleDetour(): void {
    const now = pathSteps(this.src.previewPaths());
    for (let k = 0; k < now.length; k++) {
      this.longestDetour = Math.max(this.longestDetour, now[k] - (this.baseline[k] ?? now[k]));
    }
  }
}
