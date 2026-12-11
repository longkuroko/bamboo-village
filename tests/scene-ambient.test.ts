/** Cảnh sống động (V1-SCN-09): trần vật động, kích thước, độ mờ, tất định theo thời gian thực. */
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { SCENES } from '../src/data/scenes';
import { parseMap } from '../src/game/grid';
import {
  AMBIENT_CAP, AmbientField, MAX_FLYER_SIZE, MAX_SHADE_ALPHA, REDUCED_AMBIENT_SCALE, STORK_EXTENT_RATIO,
  buildAmbientField,
} from '../src/game/scenery/ambient-model';
import { decoratedTiles } from '../src/game/scenery/scene-painter';

const fieldFor = (levelId: number): AmbientField => {
  const scene = SCENES.find((s) => s.levelId === levelId)!;
  return buildAmbientField(scene, parseMap(LEVELS.find((l) => l.id === levelId)!.map));
};
const sceneOf = (levelId: number) => SCENES.find((s) => s.levelId === levelId)!;

describe('Vật động cảnh quan (V1-SCN-09)', () => {
  it(`mỗi màn có vật động, tổng ≤ ${AMBIENT_CAP}; Giảm hiệu ứng còn ít hơn`, () => {
    for (const s of SCENES) {
      const f = fieldFor(s.levelId);
      expect(f.count(false)).toBeGreaterThan(0);
      expect(f.count(false)).toBeLessThanOrEqual(AMBIENT_CAP);
      expect(f.count(true)).toBeLessThanOrEqual(Math.ceil(f.count(false) * REDUCED_AMBIENT_SCALE) + s.ambient.length);
      expect(f.count(true)).toBeLessThan(f.count(false));
      expect(f.sample(12.3, 0, false).length).toBeLessThanOrEqual(AMBIENT_CAP);
    }
  });

  it('mỗi màn đúng vật động của Bảng S', () => {
    const kinds = (id: number) => new Set(fieldFor(id).sample(7, 0, false).map((s) => s.kind));
    expect(kinds(1)).toContain('stork');
    expect([...kinds(2)]).toEqual(expect.arrayContaining(['ripple', 'duck']));
    expect([...kinds(3)]).toEqual(expect.arrayContaining(['dust', 'dryLeaf']));
    expect(kinds(4)).toContain('banyanLeaf');
    for (const id of [1, 2, 3, 4]) expect(kinds(id)).toContain('cloud');
  });

  it('bóng mây mờ đục ≤ 0.3; vật bay ngang qua đường ≤ 0.4 ô', () => {
    for (const s of SCENES) {
      for (const sp of fieldFor(s.levelId).sample(33.3, 0, false)) {
        if (sp.kind === 'cloud') expect(sp.alpha).toBeLessThanOrEqual(MAX_SHADE_ALPHA);
        if (sp.kind === 'stork') expect(sp.size * STORK_EXTENT_RATIO).toBeLessThanOrEqual(MAX_FLYER_SIZE);
        if (sp.kind === 'dryLeaf' || sp.kind === 'banyanLeaf' || sp.kind === 'dust') expect(sp.size).toBeLessThanOrEqual(MAX_FLYER_SIZE);
      }
    }
  });

  it('cò chỉ bay ban ngày; ban đêm không hiện', () => {
    const f = fieldFor(1);
    expect(f.sample(5, 0, false).some((s) => s.kind === 'stork')).toBe(true);
    expect(f.sample(5, 1, false).some((s) => s.kind === 'stork')).toBe(false);
  });

  it('tất định theo thời gian thực: cùng thời điểm ra cùng kết quả, thời gian trôi thì vật dịch chuyển', () => {
    const f = fieldFor(2);
    expect(f.sample(10, 0, false)).toEqual(f.sample(10, 0, false));
    expect(f.sample(10, 0, false)).not.toEqual(f.sample(11, 0, false));
  });

  it('vịt và gợn nước chỉ ở ô nước còn trống, không đè bến đò/con đò/sậy', () => {
    const scene = sceneOf(2);
    const taken = decoratedTiles(scene);
    const grid = parseMap(LEVELS.find((l) => l.id === 2)!.map);
    for (let t = 0; t < 30; t += 1.7) {
      for (const sp of fieldFor(2).sample(t, 0, false)) {
        if (sp.kind !== 'ripple' && sp.kind !== 'duck') continue;
        const i = Math.floor(sp.y / 64) * 20 + Math.floor(sp.x / 64);
        expect(grid.deco[i], `${sp.kind} @${t}`).toBe('water');
        expect(taken.has(i), `${sp.kind} @${t}`).toBe(false);
      }
    }
  });
});
