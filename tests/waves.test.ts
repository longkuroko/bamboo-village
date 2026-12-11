import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';

const L = (id: number) => LEVELS.find((l) => l.id === id)!;
const sig = (id: number): string[] => L(id).waves.map((w) => w.map((g) => `${g.count} ${g.kind}`).join(' + '));

describe('Bảng W — đợt Màn 3, 4 theo cột C1 (chưa có Rắn độc) (V1-MAP-04, một phần)', () => {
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

  // Chưa làm: cột mặc định có Rắn độc (Màn 3 đợt 4 và 6; Màn 4 đợt 5 và 7). Bỏ todo khi hercules làm V1-MAP-04.
  it.todo('Màn 3, 4 mặc định có Rắn độc theo Bảng W (V1-MAP-04) và cờ venomSnakeEnabled đổi sang cột C1');
});
