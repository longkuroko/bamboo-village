import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import {
  AUTO_REDUCE_FPS, AUTO_REDUCE_WINDOW_SEC, EffectsGovernor, NORMAL_EFFECTS, REDUCED_EFFECTS, ReducedSetting,
} from '../src/game/effects';
import { Game } from '../src/game/game';
import { BORDER_SEC, SHAKE_MAX_PX, SHAKE_SEC, borderAlpha, shakeOffset } from '../src/game/screen-feedback';
import { RECOIL_PX, RECOIL_SEC, towerRecoilOffset } from '../src/game/tower-recoil';

function governor(setting: ReducedSetting, prefers = false): EffectsGovernor {
  return new EffectsGovernor({ setting: () => setting, prefersReducedMotion: () => prefers });
}

describe('Mức hiệu ứng (V1-VIS-04, Bảng E)', () => {
  it('chưa đặt → theo prefers-reduced-motion; đã đặt thì bỏ qua trình duyệt', () => {
    expect(governor('unset', true).profile).toBe(REDUCED_EFFECTS);
    expect(governor('unset', false).profile).toBe(NORMAL_EFFECTS);
    expect(governor('off', true).profile).toBe(NORMAL_EFFECTS);
    expect(governor('on', false).profile).toBe(REDUCED_EFFECTS);
  });

  it('số trong Bảng E: trần hạt 450 → 200, giảm tắt rung/giật', () => {
    expect([NORMAL_EFFECTS.maxParticles, REDUCED_EFFECTS.maxParticles]).toEqual([450, 200]);
    expect(REDUCED_EFFECTS.screenShake || REDUCED_EFFECTS.towerRecoil || REDUCED_EFFECTS.borderBlink).toBe(false);
  });
});

describe('Tự giảm khi máy yếu (V1-VIS-05)', () => {
  const run = (g: EffectsGovernor, fps: number, sec: number): void => {
    for (let i = 0; i < fps * sec; i++) g.trackFrame(1 / fps);
  };

  it('FPS TB 3 s < 40 → giảm tới hết trận, không đổi cài đặt đã lưu', () => {
    const g = governor('off');
    run(g, 30, AUTO_REDUCE_WINDOW_SEC + 0.5);
    expect(g.autoDegraded).toBe(true);
    expect(g.profile).toBe(REDUCED_EFFECTS);
    expect(g.userReduced).toBe(false);
    run(g, 60, 10); // FPS hồi lại cũng không bật lại giữa trận
    expect(g.autoDegraded).toBe(true);
    g.resetAuto();
    expect(g.profile).toBe(NORMAL_EFFECTS);
  });

  it('FPS đủ cao thì không giảm; tắt bằng debug thì không giảm', () => {
    const ok = governor('off');
    run(ok, AUTO_REDUCE_FPS + 20, 9);
    expect(ok.autoDegraded).toBe(false);
    const off = governor('off');
    off.autoEnabled = false;
    run(off, 20, 9);
    expect(off.autoDegraded).toBe(false);
  });
});

describe('Rung khung + viền đỏ khi đình mất máu (V1-VIS-03)', () => {
  it('rung ≤ 4 px, ≤ 150 ms; tắt khi giảm hiệu ứng', () => {
    let max = 0;
    for (let t = 0; t < SHAKE_SEC; t += 0.002) max = Math.max(max, ...shakeOffset(t, NORMAL_EFFECTS).map(Math.abs));
    expect(max).toBeLessThanOrEqual(SHAKE_MAX_PX);
    expect(max).toBeGreaterThan(1);
    expect(shakeOffset(SHAKE_SEC + 0.001, NORMAL_EFFECTS)).toEqual([0, 0]);
    expect(shakeOffset(0.02, REDUCED_EFFECTS)).toEqual([0, 0]);
  });

  it('viền đỏ ≤ 300 ms, nháy khi thường, tĩnh khi giảm', () => {
    expect(borderAlpha(BORDER_SEC + 0.01, NORMAL_EFFECTS)).toBe(0);
    expect(borderAlpha(0.01, NORMAL_EFFECTS)).toBeGreaterThan(0);
    expect(borderAlpha(0.01, REDUCED_EFFECTS)).toBe(borderAlpha(0.25, REDUCED_EFFECTS));
  });
});

describe('Tháp giật khi bắn (V1-VIS-01)', () => {
  it('2–4 px trong ≤ 120 ms, ngược hướng bắn', () => {
    const [x, y] = towerRecoilOffset(0, 0);
    expect(Math.hypot(x, y)).toBeCloseTo(RECOIL_PX, 5);
    expect(RECOIL_PX).toBeGreaterThanOrEqual(2);
    expect(RECOIL_PX).toBeLessThanOrEqual(4);
    expect(x).toBeLessThan(0);
    expect(towerRecoilOffset(RECOIL_SEC, 0)).toEqual([0, 0]);
  });
});

describe('Hạt khi hạ quái (V1-VIS-02, Bảng E)', () => {
  const particlesOnKill = (kind: 'rat' | 'wisp', reduced: boolean): number => {
    const g = new Game(LEVELS[0]);
    g.phase = 'night';
    g.fx.profile = reduced ? REDUCED_EFFECTS : NORMAL_EFFECTS;
    g.debugSpawn(kind, 1);
    g.step(1 / 60);
    g.fx.particles.length = 0;
    g.kill(g.enemies[0], true);
    return g.fx.particles.length;
  };

  it('thường: ≤ 12 hạt với quái đất; giảm: ≤ 5 hạt', () => {
    expect(particlesOnKill('rat', false)).toBeLessThanOrEqual(12);
    expect(particlesOnKill('rat', true)).toBeLessThanOrEqual(5);
    expect(particlesOnKill('wisp', true)).toBeLessThanOrEqual(5);
  });
});

import { SAVE_KEY, SaveStore } from '../src/core/save';

describe('Lưu "Giảm hiệu ứng" (V1-SAVE-01, V1-VIS-04)', () => {
  const mem = (): { store: Record<string, string>; s: { getItem(k: string): string | null; setItem(k: string, v: string): void } } => {
    const store: Record<string, string> = {};
    return { store, s: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } };
  };

  it('mặc định chưa đặt, lưu được, "Xoá tiến trình" không đổi', () => {
    const m = mem();
    const a = new SaveStore(m.s);
    expect(a.data.reducedEffects).toBe('unset');
    a.setReducedEffects('on');
    expect(new SaveStore(m.s).data.reducedEffects).toBe('on');
    a.reset();
    expect(a.data.reducedEffects).toBe('on');
  });

  it('giá trị lạ → save bị coi là hỏng, nạp mặc định', () => {
    const m = mem();
    m.store[SAVE_KEY] = JSON.stringify({ version: 2, reducedEffects: 'maybe' });
    expect(new SaveStore(m.s).data.reducedEffects).toBe('unset');
  });
});
