import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { Game } from '../src/game/game';
import { deltaTone, formatDelta, placeWallDeltas, sellWallDeltas } from '../src/game/path-delta';

const level = (id: number) => LEVELS.find((l) => l.id === id)!;

describe('Chênh lệch đường khi đặt/bán luỹ (V1-GPL-04)', () => {
  it('Màn 1: đặt luỹ (9,8) → +8 (26 → 34); bán lại → −8', () => {
    const g = new Game(level(1));
    expect(placeWallDeltas(g, 9, 8)).toEqual([8]);
    expect(g.place('wall', 9, 8).ok).toBe(true);
    expect(sellWallDeltas(g, 9, 8)).toEqual([-8]);
  });

  it('xem trước không làm đổi trận', () => {
    const g = new Game(level(1));
    const before = g.previewPaths()[0].length;
    placeWallDeltas(g, 9, 8);
    expect(g.previewPaths()[0].length).toBe(before);
    expect(g.structures.length).toBe(0);
  });

  it('ô làm chặn kín → game từ chối đặt (UI không hiện số)', () => {
    const g = new Game(level(1));
    // tìm một ô Đường mà đặt vào sẽ chặn kín (đường duy nhất)
    const blocking = g.grid.kind
      .map((k, i) => ({ k, i }))
      .filter((c) => c.k === 'road')
      .find((c) => !g.checkPlace('wall', c.i % 20, Math.floor(c.i / 20)).ok);
    expect(blocking).toBeDefined();
  });

  it('Màn 2 (2 cửa): mỗi cửa một giá trị riêng', () => {
    const g = new Game(level(2));
    const ds = new Set<string>();
    for (let i = 0; i < g.grid.kind.length; i++) {
      if (g.grid.kind[i] !== 'road' || !g.checkPlace('wall', i % 20, Math.floor(i / 20)).ok) continue;
      const d = placeWallDeltas(g, i % 20, Math.floor(i / 20));
      expect(d.length).toBe(2);
      ds.add(d.join(','));
    }
    expect([...ds].some((s) => { const [a, b] = s.split(',').map(Number); return a !== b; })).toBe(true);
  });

  it('định dạng và tông nhãn', () => {
    expect(formatDelta(8)).toBe('+8 ô');
    expect(formatDelta(-3)).toBe('−3 ô');
    expect(formatDelta(0)).toBe('±0');
    expect([8, -1, 0].map(deltaTone)).toEqual(['longer', 'shorter', 'same']);
  });
});

import { FEEDBACK_FADE_SEC, FEEDBACK_HOLD_SEC, PathFeedback, buildLabels } from '../src/ui/path-feedback';

describe('PathFeedback (V1-GPL-02)', () => {
  const gates = [{ x: 0, y: 3 }, { x: 19, y: 8 }];

  it('nhãn đặt cạnh mỗi cửa rừng, phía trong lưới', () => {
    const labels = buildLabels(gates, [8, -2]);
    expect(labels.map((l) => l.text)).toEqual(['+8 ô', '−2 ô']);
    expect(labels[0].x).toBeGreaterThan(0.5);
    expect(labels[1].x).toBeLessThan(19.5);
    expect(labels.map((l) => l.tone)).toEqual(['longer', 'shorter']);
  });

  it('hiện đủ 1.5 s rồi mờ dần, hết thì biến mất', () => {
    const f = new PathFeedback();
    f.record(buildLabels(gates, [1, 1]), [[1]], 10);
    expect(f.current(10 + FEEDBACK_HOLD_SEC - 0.01)?.alpha).toBe(1);
    const mid = f.current(10 + FEEDBACK_HOLD_SEC + FEEDBACK_FADE_SEC / 2)!;
    expect(mid.alpha).toBeCloseTo(0.5, 5);
    expect(f.current(10 + FEEDBACK_HOLD_SEC + FEEDBACK_FADE_SEC + 0.01)).toBeNull();
  });

  it('thao tác mới thay nhãn cũ', () => {
    const f = new PathFeedback();
    f.record(buildLabels(gates, [8, 8]), [[1]], 0);
    f.record(buildLabels(gates, [-8, -8]), [[2]], 0.5);
    expect(f.current(0.6)!.labels[0].text).toBe('−8 ô');
    expect(f.current(0.6)!.paths).toEqual([[2]]);
  });
});
