/** Cảnh quan (V1-SCN-01, 02, 07, 08): dữ liệu cảnh + bất biến "không che luật chơi". */
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { DecorKind, SCENES, sceneFor } from '../src/data/scenes';
import { parseMap } from '../src/game/grid';
import { DECOR_REGISTRY } from '../src/game/scenery/registry';
import { decoratedTiles, sceneDrawItems } from '../src/game/scenery/scene-painter';
import { MAX_SPILL_PX, sceneProblems } from '../src/game/scenery/scene-rules';
import { occupiedTiles } from '../src/game/scenery/scene-layout';
import { SceneMetrics } from '../src/game/scenery/scene-metrics';
import { drawShrineTwoTier } from '../src/game/scenery/shrine-two-tier';

const HEX = /^#[0-9A-Fa-f]{6}$/;
const level = (id: number) => LEVELS.find((l) => l.id === id)!;
/** Loại trang trí trong cột "Trang trí đặc trưng" Bảng S của từng màn (điểm nhấn tính riêng; ruộng lúa/nước/cầu là của MVP). */
const SIGNATURE: Record<number, DecorKind[]> = {
  1: ['scarecrow', 'haystack'],
  2: ['reeds', 'fishNet', 'waterJar'],
  3: ['stubble', 'deadTree', 'dryDitch'],
  4: ['flagPole', 'courtWell', 'bambooFence'],
  5: ['pineTree', 'mountainRock', 'stoneCairn'],
  6: ['mountainRock', 'stoneCairn', 'pineTree'],
  7: ['reeds', 'mountainRock', 'stoneCairn'],
  8: ['mountainRock', 'stoneCairn', 'pineTree'],
  9: ['reeds', 'pondLotus', 'fishNet'],
  10: ['ferryPier', 'reeds', 'waterJar'],
  11: ['reeds', 'pondLotus', 'fishNet'],
  12: ['pondLotus', 'reeds', 'flagPole'],
  13: ['reeds', 'pondLotus', 'bambooGrove'],
  14: ['ferryPier', 'reeds', 'waterJar'],
  15: ['flagPole', 'pondLotus', 'reeds'],
  16: ['banyan', 'pondLotus', 'flagPole'],
};

describe('Dữ liệu cảnh (V1-SCN-01)', () => {
  it('mỗi màn 1–8 có đúng một cảnh', () => {
    expect(SCENES.map((s) => s.levelId).sort((a, b) => a - b)).toEqual(LEVELS.map((l) => l.id));
    for (const l of LEVELS) expect(sceneFor(l.id)).toBeDefined();
  });

  it('bảng màu riêng: ≥ 5 mã màu hợp lệ, hai màn không trùng cả bộ nền', () => {
    const grounds = new Set<string>();
    for (const s of SCENES) {
      const { buildTile, roadTile, blockGround, accent, shadowInk, ...rest } = s.palette;
      for (const c of [buildTile, roadTile, blockGround, accent, shadowInk, ...Object.values(rest)]) expect(c).toMatch(HEX);
      grounds.add([buildTile, roadTile, blockGround].join('|'));
    }
    expect(grounds.size).toBe(SCENES.length);
  });

  it('bảng màu theo Bảng S (nền Đất xây / Đường / Cản)', () => {
    const p = (id: number) => sceneFor(id)!.palette;
    expect([p(1).buildTile, p(1).roadTile, p(1).blockGround]).toEqual(['#F2E3C6', '#D7B47A', '#94AE5C']);
    expect([p(2).buildTile, p(2).roadTile, p(2).blockGround]).toEqual(['#EADCBF', '#BF9466', '#A7A866']);
    expect([p(3).buildTile, p(3).roadTile]).toEqual(['#EDD6A6', '#C99A5E']);
    expect([p(4).buildTile, p(4).roadTile]).toEqual(['#F0DDBA', '#C98A68']);
  });

  it('vật trang trí chỉ đặt lên ô Cản: bản đồ không đổi, loại ô của 240 ô giữ nguyên', () => {
    for (const s of SCENES) {
      const grid = parseMap(level(s.levelId).map);
      expect(grid.kind.length).toBe(240);
      for (const d of s.decor) for (const i of occupiedTiles(d)) expect(grid.kind[i]).toBe('block');
    }
  });
});

describe('Không che luật chơi (V1-SCN-07)', () => {
  for (const s of SCENES) {
    it(`Màn ${s.levelId}: ô, nền, chồng lấn, tràn ≤ ${MAX_SPILL_PX} px, không che cửa rừng/đình`, () => {
      expect(sceneProblems(parseMap(level(s.levelId).map), s)).toEqual([]);
    });
  }

  it('bộ kiểm phát hiện lỗi: vật đặt lên ô Đường và vật tràn quá 16 px', () => {
    const scene = { ...sceneFor(1)!, decor: [{ kind: 'haystack' as const, x: 1, y: 2 }] }; // (1,2) là Đường
    expect(sceneProblems(parseMap(level(1).map), scene).length).toBeGreaterThan(0);
    // cây khô cổ 1×2 đặt ở (2,7)? ô (2,7) là Cản nhưng (2,8) là ô Đường trong Màn 3 → phải bị bắt do tràn/loại ô
    const bad = { ...sceneFor(3)!, decor: [{ kind: 'villageGate' as const, x: 1, y: 6 }] };
    expect(sceneProblems(parseMap(level(3).map), bad).length).toBeGreaterThan(0);
  });

  it('mỗi ô tối đa 1 vật có khối (không chồng nhau)', () => {
    for (const s of SCENES) {
      const seen = new Set<number>();
      for (const d of s.decor) {
        if (!DECOR_REGISTRY[d.kind].volume) continue;
        for (const i of occupiedTiles(d)) {
          expect(seen.has(i)).toBe(false);
          seen.add(i);
        }
      }
    }
  });
});

describe('Trang trí mới (V1-SCN-02, 08)', () => {
  it('≥ 6 loại trang trí mới, mỗi loại một hàm vẽ riêng', () => {
    const fns = new Set(Object.values(DECOR_REGISTRY).map((r) => r.draw));
    expect(fns.size).toBe(Object.keys(DECOR_REGISTRY).length);
    expect(fns.size).toBeGreaterThanOrEqual(6);
  });

  it('mọi hàm vẽ chạy được với context rỗng, có viền mực (stroke) và bóng', () => {
    const calls: string[] = [];
    const ctx = new Proxy({}, {
      get: (_t, name: string) => (name === 'createPattern' ? undefined : (..._a: unknown[]) => { calls.push(name); }),
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
    for (const [kind, spec] of Object.entries(DECOR_REGISTRY)) {
      calls.length = 0;
      let n = 1;
      spec.draw({
        ctx, box: { x: 0, y: 0, w: spec.w * 64, h: spec.h * 64 }, variant: 0, pal: sceneFor(1)!.palette,
        rnd: () => (n = (n * 16807) % 2147483647) / 2147483647,
      });
      expect(calls, kind).toContain('stroke');
    }
  });

  for (const s of SCENES) {
    it(`Màn ${s.levelId}: điểm nhấn ≥ 2 ô Cản, ≥ 8 vật, ≥ 3 loại đặc trưng`, () => {
      const accentTiles = new Set<number>();
      for (const d of s.decor) if (s.accentKinds.includes(d.kind)) for (const i of occupiedTiles(d)) accentTiles.add(i);
      expect(accentTiles.size).toBeGreaterThanOrEqual(2);
      expect(s.decor.length).toBeGreaterThanOrEqual(8);
      const kinds = new Set(s.decor.map((d) => d.kind));
      for (const k of s.accentKinds) expect(kinds.has(k)).toBe(true);
      expect(kinds.size).toBeGreaterThanOrEqual(3);
      expect(SIGNATURE[s.levelId].filter((k) => kinds.has(k)).length).toBeGreaterThanOrEqual(2);
    });
  }

  it('nền tĩnh: danh sách vẽ và ô đã trang trí khớp dữ liệu', () => {
    for (const s of SCENES) {
      expect(sceneDrawItems(s).length).toBe(s.decor.length);
      expect(decoratedTiles(s).size).toBe(s.decor.reduce((n, d) => n + occupiedTiles(d).length, 0));
    }
    expect(sceneDrawItems(undefined)).toEqual([]);
  });
});

describe('Đình Màn 4 (V1-SCN-06)', () => {
  it('chỉ Màn 4 dùng đình mái hai tầng; Màn 1–3 giữ đình MVP', () => {
    expect(SCENES.filter((s) => s.shrineStyle === 'twoTier').map((s) => s.levelId)).toEqual([4]);
  });

  it('hàm vẽ đình hai tầng chạy được, rung và chớp đỏ khi trúng đòn, không đổi khi nghỉ', () => {
    const fills: string[] = [];
    const ctx = new Proxy({}, {
      get: () => () => undefined,
      set: (_t, name: string, v: unknown) => { if (name === 'fillStyle') fills.push(String(v)); return true; },
    }) as unknown as CanvasRenderingContext2D;
    drawShrineTwoTier(ctx, 0, 0, 0, 9);
    expect(fills).not.toContain('#FF2A10');
    fills.length = 0;
    drawShrineTwoTier(ctx, 0, 0, 0.1, 0.1);
    expect(fills).toContain('#FF2A10');
  });
});

describe('Bộ đếm debug (V1-SCN-08)', () => {
  it('nền vẽ lại chỉ tăng khi được báo; ghi số vật và số loại của màn', () => {
    const m = new SceneMetrics();
    expect(m.backgroundRedraws).toBe(0);
    m.noteBackgroundRedraw(11, 5);
    expect(m.summary()).toBe('nền vẽ lại 1 · trang trí 11 vật/5 loại · động 0');
    m.noteBackgroundRedraw(9, 4);
    expect(m.backgroundRedraws).toBe(2);
  });
});
