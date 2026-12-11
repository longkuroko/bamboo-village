import { describe, expect, it } from 'vitest';
import { drawBambooClump } from '../src/game/sprites';
import { VENOM_BODY_POINTS, drawVenom } from '../src/game/venom-sprite';

/** Ngữ cảnh vẽ giả: ghi lại số lần gọi từng hàm, bỏ qua mọi thuộc tính gán. */
function fakeCtx(): { ctx: CanvasRenderingContext2D; calls: Record<string, number> } {
  const calls: Record<string, number> = {};
  const ctx = new Proxy({}, {
    get: (_t, name: string) => (...args: unknown[]) => { calls[name] = (calls[name] ?? 0) + 1; return args; },
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const trail = (n: number): number[] => Array.from({ length: n }, (_, k) => [5 - k * 0.05, 3]).flat();

describe('Hình Rắn độc (V1-SNK-01)', () => {
  it('thân dài ≥ 1.5 lần Rắn con (12 điểm vệt)', () => {
    expect(VENOM_BODY_POINTS / 12).toBeGreaterThanOrEqual(1.5);
  });

  it('vẽ được với vệt đầy đủ và vẽ nhiều nét (thân + khoang + đầu)', () => {
    const { ctx, calls } = fakeCtx();
    drawVenom(ctx, trail(40), 64, 1.2, 0, 0, 0);
    expect(calls.stroke).toBeGreaterThan(4);
    expect(calls.fill).toBeGreaterThanOrEqual(3);
  });

  it('vệt quá ngắn thì không vẽ (không lỗi)', () => {
    const { ctx, calls } = fakeCtx();
    drawVenom(ctx, [1, 1], 64, 0, 0, 0, 0);
    expect(calls.stroke).toBeUndefined();
  });
});

describe('Luỹ tre hai lớp (V1-ENM-05)', () => {
  it('lớp nền + lớp gần gộp lại vẽ đủ số thân như lớp "all"', () => {
    const count = (layer: 'all' | 'back' | 'front'): number => {
      const { ctx, calls } = fakeCtx();
      drawBambooClump(ctx, 100, 100, 0, 7, { layer });
      return calls.stroke ?? 0;
    };
    const back = count('back');
    const front = count('front');
    expect(back).toBeGreaterThan(0);
    expect(front).toBeGreaterThan(0);
    expect(count('all')).toBe(back + front);
  });
});
