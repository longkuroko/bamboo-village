import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import {
  MAX_MOTION_OFFSET_PX, NO_MOTION, RAT_HOP_HZ, TIGER_POUNCE_PERIOD_SEC, TIGER_POUNCE_SEC, WISP_FADE_PERIOD_SEC, enemyMotion,
} from '../src/game/enemy-motion';

const sweep = (fn: (t: number) => number, sec = 12): number[] => Array.from({ length: sec * 200 }, (_, i) => fn(i / 200));

describe('Kiểu di chuyển riêng — chỉ phần vẽ (V1-ENM-02)', () => {
  it('độ lệch ≤ 0.15 ô với mọi loại quái, mọi thời điểm, mọi hướng', () => {
    for (const kind of Object.keys(ENEMIES) as (keyof typeof ENEMIES)[]) {
      for (const angle of [0, 1, 2.5, -2]) {
        const worst = Math.max(...sweep((t) => {
          const m = enemyMotion(kind, t, angle, true);
          return Math.hypot(m.dx, m.dy);
        }));
        expect(worst).toBeLessThanOrEqual(MAX_MOTION_OFFSET_PX);
      }
    }
  });

  it('Chuột nhún ≥ 4 nhịp/s', () => {
    expect(RAT_HOP_HZ).toBeGreaterThanOrEqual(4);
    const ys = sweep((t) => enemyMotion('rat', t, 0, true).dy, 1);
    // mỗi lần nhún: dy xuống đáy rồi quay về 0 → đếm các lần chạm đất (dy tăng qua −0.3)
    let hops = 0;
    for (let i = 1; i < ys.length; i++) if (ys[i - 1] <= -0.3 && ys[i] > -0.3 && ys[i] > ys[i - 1]) hops++;
    expect(hops).toBeGreaterThanOrEqual(4);
  });

  it('Ma trơi mờ tỏ chu kỳ 1–2 s, không bao giờ biến mất hẳn', () => {
    expect(WISP_FADE_PERIOD_SEC).toBeGreaterThanOrEqual(1);
    expect(WISP_FADE_PERIOD_SEC).toBeLessThanOrEqual(2);
    const a = sweep((t) => enemyMotion('wisp', t, 0, true).alpha);
    expect(Math.min(...a)).toBeGreaterThanOrEqual(0.55);
    expect(Math.max(...a) - Math.min(...a)).toBeGreaterThan(0.3);
  });

  it('Cọp vồ mỗi 2–3 s, chỉ trong ≤ 0.3 s; đứng yên thì không vồ', () => {
    expect(TIGER_POUNCE_PERIOD_SEC).toBeGreaterThanOrEqual(2);
    expect(TIGER_POUNCE_PERIOD_SEC).toBeLessThanOrEqual(3);
    expect(TIGER_POUNCE_SEC).toBeLessThanOrEqual(0.3);
    expect(enemyMotion('tiger', TIGER_POUNCE_SEC / 2, 0, true).scale).toBeGreaterThan(1);
    expect(enemyMotion('tiger', TIGER_POUNCE_SEC + 0.1, 0, true)).toEqual(NO_MOTION);
    expect(enemyMotion('tiger', TIGER_POUNCE_SEC / 2, 0, false)).toEqual(NO_MOTION);
  });

  it('boss, rắn: không lệch vị trí (thân uốn do hàm vẽ theo vệt)', () => {
    for (const k of ['boss', 'snake', 'venom'] as const) expect(enemyMotion(k, 1.3, 0.4, true)).toEqual(NO_MOTION);
  });
});
