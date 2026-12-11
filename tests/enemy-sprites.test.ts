import { describe, expect, it } from 'vitest';
import { drawLizard, drawRat, drawTiger, drawWisp } from '../src/game/enemy-sprites';
import { drawBoss, drawSnake } from '../src/game/serpent-sprites';

/** Ngữ cảnh vẽ giả: ghi lại số lần gọi từng hàm, bỏ qua mọi thuộc tính gán. */
function fakeCtx(): { ctx: CanvasRenderingContext2D; calls: Record<string, number> } {
  const calls: Record<string, number> = {};
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({}, {
    get: (_t, name: string) => (...args: unknown[]) => {
      calls[name] = (calls[name] ?? 0) + 1;
      return name === 'createRadialGradient' ? gradient : args;
    },
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const trail = (n: number): number[] => Array.from({ length: n }, (_, k) => [5 - k * 0.05, 3]).flat();

describe('Hình vẽ quái (V1-ENM-01)', () => {
  it('mỗi loài vẽ được không lỗi và có nét vẽ', () => {
    const draws: Array<(c: CanvasRenderingContext2D) => void> = [
      (c) => drawRat(c, 10, 10, 0, 1, 0),
      (c) => drawTiger(c, 10, 10, 0, 1, 0),
      (c) => drawLizard(c, 10, 10, 0, 1, 0),
      (c) => drawWisp(c, 10, 10, 0.5, 0, null),
      (c) => drawSnake(c, trail(12), 64, 0.5, 0, 0, 0),
      (c) => drawBoss(c, trail(30), 64, 0.5, 0),
    ];
    for (const draw of draws) {
      const { ctx, calls } = fakeCtx();
      draw(ctx);
      expect((calls.stroke ?? 0) + (calls.fill ?? 0)).toBeGreaterThan(5);
    }
  });

  it('vệt quá ngắn: rắn và boss không vẽ', () => {
    const { ctx, calls } = fakeCtx();
    drawSnake(ctx, [1, 1], 64, 0, 0, 0, 0);
    drawBoss(ctx, [1, 1], 64, 0, 0);
    expect(calls.stroke).toBeUndefined();
  });
});
