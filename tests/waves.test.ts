import { describe, expect, it } from 'vitest';
import { buildLevels } from '../src/data/levels';

const C1 = buildLevels(false);
const DEFAULT = buildLevels(true);
const L = (id: number, set = C1) => set.find((l) => l.id === id)!;
const sig = (id: number, set = C1): string[] => L(id, set).waves.map((w) => w.map((g) => `${g.count} ${g.kind}`).join(' + '));

describe('Bảng W — đợt Màn 3, 4: cột C1 và cột mặc định có Rắn độc (V1-MAP-04)', () => {
  it('Màn 3 đúng cột "C1"', () => {
    expect(sig(3)).toEqual([
      '14 rat',
      '10 rat + 4 lizard',
      '8 wisp + 4 tiger',
      '15 rat + 4 lizard',
      '10 wisp + 5 lizard + 4 tiger',
      '25 rat + 3 lizard + 5 tiger',
    ]);
  });

  it('Màn 4 đúng cột "C1"', () => {
    expect(sig(4)).toEqual([
      '15 rat',
      '10 rat + 4 lizard',
      '12 wisp + 4 tiger',
      '25 rat + 4 lizard',
      '10 wisp + 6 tiger',
      '15 rat + 8 lizard + 6 tiger',
      '30 rat + 12 wisp',
      '1 boss + 10 rat + 4 tiger',
    ]);
  });

  it('Màn 1, 2 đợt giống MVP', () => {
    expect(sig(1)).toEqual(['8 rat', '12 rat', '10 rat + 4 wisp', '12 rat + 2 tiger', '15 rat + 6 wisp + 3 tiger']);
    expect(sig(2)).toEqual([
      '12 rat', '8 rat + 3 lizard', '10 rat + 8 wisp', '10 rat + 4 tiger', '5 lizard + 8 wisp',
      '20 rat + 4 tiger', '10 wisp + 6 lizard + 5 tiger',
    ]);
  });

  it('Màn 3 mặc định có Rắn độc ở đợt 4 và 6 (V1-MAP-04)', () => {
    expect(sig(3, DEFAULT)).toEqual([
      '14 rat',
      '10 rat + 4 lizard',
      '8 wisp + 4 tiger',
      '15 rat + 6 venom',
      '10 wisp + 5 lizard + 4 tiger',
      '20 rat + 6 venom + 5 tiger',
    ]);
  });

  it('Màn 4 mặc định có Rắn độc ở đợt 5 và 7 (V1-MAP-04)', () => {
    expect(sig(4, DEFAULT)).toEqual([
      '15 rat',
      '10 rat + 4 lizard',
      '12 wisp + 4 tiger',
      '25 rat + 4 lizard',
      '10 wisp + 6 tiger + 4 venom',
      '15 rat + 8 lizard + 6 tiger',
      '30 rat + 12 wisp + 6 venom',
      '1 boss + 10 rat + 4 tiger',
    ]);
  });

  it('cột C1 (cờ venomSnakeEnabled tắt) không còn Rắn độc ở bất kỳ màn nào', () => {
    for (const l of C1) expect(l.waves.flat().some((g) => g.kind === 'venom')).toBe(false);
  });

  it('Màn 1, 2 không đổi giữa hai cột', () => {
    expect(sig(1, DEFAULT)).toEqual(sig(1));
    expect(sig(2, DEFAULT)).toEqual(sig(2));
  });
});
