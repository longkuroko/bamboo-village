import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { BattleStats } from '../src/game/battle-stats';
import { Game } from '../src/game/game';
import { buildResultSummary, starReason } from '../src/game/result-summary';

const level = (id: number) => LEVELS.find((l) => l.id === id)!;

describe('Số liệu trận (V1-GPL-05)', () => {
  it('đường dài nhất đã bẻ: đặt luỹ (9,8) ở Màn 1 → +8; bán đi vẫn nhớ mức lớn nhất', () => {
    const g = new Game(level(1));
    const stats = new BattleStats(g);
    expect(g.place('wall', 9, 8).ok).toBe(true);
    expect(stats.longestDetour).toBe(8);
    const s = g.structAt[9 + 8 * 20];
    expect(s).toBeDefined();
    g.sell(s!);
    expect(stats.longestDetour).toBe(8);
  });

  it('đếm quái hạ, trâu húc và máu đình mất theo loại; loại gây hại nhiều nhất', () => {
    const g = new Game(level(1));
    const stats = new BattleStats(g);
    g.emit({ type: 'kill', kind: 'rat' });
    g.emit({ type: 'kill', kind: 'tiger' });
    g.emit({ type: 'trau', x: 1, y: 1, hits: 3 });
    g.emit({ type: 'shrineHit', kind: 'rat', damage: 1 });
    g.emit({ type: 'shrineHit', kind: 'tiger', damage: 3 });
    g.emit({ type: 'shrineHit', kind: 'rat', damage: 1 });
    expect(stats.kills).toBe(2);
    expect(stats.trauHits).toBe(3);
    expect(stats.worstKind).toBe('tiger');
  });
});

describe('Chữ màn kết (V1-GPL-05)', () => {
  it('lý do sao: 15/20 → cần ≥ 18 cho 3★; 12/20 → cần ≥ 18; 5/20 → cần ≥ 10 cho 2★; 20/20 → trọn 3★', () => {
    expect(starReason(15, 2)).toBe('Máu đình còn 15/20 — cần ≥ 18 cho 3★');
    expect(starReason(5, 1)).toBe('Máu đình còn 5/20 — cần ≥ 10 cho 2★');
    expect(starReason(20, 3)).toContain('trọn 3★');
  });

  it('Thắng/Thua có 2–3 số liệu; dòng trâu chỉ khi màn có Gọi trâu; mẹo chỉ khi thua', () => {
    const stats = new BattleStats(new Game(level(1)));
    const won = buildResultSummary({ won: true, stars: 2, shrineHp: 15, hasTrau: false }, stats);
    expect(won.lines.length).toBe(2);
    expect(won.tip).toBeNull();
    const lostNoHit = buildResultSummary({ won: false, stars: 0, shrineHp: 0, hasTrau: true }, stats);
    expect(lostNoHit.lines.length).toBe(3);
    expect(lostNoHit.starReason).toBeNull();
    stats.shrineDamageByKind.tiger = 3;
    const lost = buildResultSummary({ won: false, stars: 0, shrineHp: 0, hasTrau: true }, stats);
    expect(lost.tip).toContain('Cọp');
  });
});
