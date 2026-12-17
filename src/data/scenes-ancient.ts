/**
 * Cảnh quan Vùng 4 — "Đình làng cổ" (Màn 13–16). Chỉ đặt decor lên ô Cản (`block`).
 */
import type { SceneDef } from './scenes';

export const ANCIENT_SCENES: SceneDef[] = [
  {
    levelId: 13,
    palette: {
      buildTile: '#E7DAC0', roadTile: '#B99262', blockGround: '#6C8469', accent: '#B33A2B', accentAlt: '#2F4B6E',
      shadowInk: '#2F4B6E', paddy: '#8AA46E', dryfield: '#B89E72', crack: '#2A1F17', plaza: '#CBB894',
      foliage: '#4D6B4A', foliageDark: '#364F37',
    },
    accentKinds: ['reeds', 'pondLotus', 'bambooGrove'],
    shrineStyle: 'classic',
    ambient: ['ripple', 'cloud', 'dust'],
    decor: [
      { kind: 'bambooGrove', x: 0, y: 0 },
      { kind: 'bambooGrove', x: 18, y: 0, variant: 1 },
      { kind: 'reeds', x: 5, y: 0 },
      { kind: 'pondLotus', x: 6, y: 0 },
      { kind: 'waterJar', x: 2, y: 10 },
      { kind: 'waterJar', x: 3, y: 10, variant: 1 },
      { kind: 'haystack', x: 10, y: 9 },
      { kind: 'reeds', x: 7, y: 11, variant: 1 },
    ],
  },
  {
    levelId: 14,
    palette: {
      buildTile: '#E2D4B8', roadTile: '#AF895C', blockGround: '#667E73', accent: '#B33A2B', accentAlt: '#4A627D',
      shadowInk: '#1E3350', paddy: '#829A6D', dryfield: '#B49A6E', crack: '#2A1F17', plaza: '#C6B08B',
      foliage: '#4A6758', foliageDark: '#324B3F',
    },
    accentKinds: ['ferryPier', 'reeds', 'waterJar'],
    shrineStyle: 'classic',
    ambient: ['ripple', 'duck', 'cloud'],
    decor: [
      { kind: 'bambooGrove', x: 2, y: 0 },
      { kind: 'ferryPier', x: 8, y: 2 },
      { kind: 'reeds', x: 4, y: 1 },
      { kind: 'pondLotus', x: 6, y: 2 },
      { kind: 'reeds', x: 13, y: 9, variant: 1 },
      { kind: 'ferryPier', x: 10, y: 9 },
      { kind: 'waterJar', x: 0, y: 8 },
      { kind: 'waterJar', x: 1, y: 9, variant: 1 },
      { kind: 'haystack', x: 9, y: 11 },
      { kind: 'pineTree', x: 17, y: 11 },
      { kind: 'stoneCairn', x: 18, y: 11 },
    ],
  },
  {
    levelId: 15,
    palette: {
      buildTile: '#EBD9BC', roadTile: '#BD8E60', blockGround: '#6F865F', accent: '#B33A2B', accentAlt: '#E3A72F',
      shadowInk: '#3E332B', paddy: '#94AC6B', dryfield: '#BD9E6C', crack: '#2A1F17', plaza: '#D4BC92',
      foliage: '#546E43', foliageDark: '#3B502F',
    },
    accentKinds: ['flagPole', 'pondLotus', 'reeds'],
    shrineStyle: 'classic',
    ambient: ['banyanLeaf', 'ripple', 'cloud'],
    decor: [
      { kind: 'bambooGrove', x: 0, y: 0 },
      { kind: 'flagPole', x: 1, y: 0 },
      { kind: 'flagPole', x: 12, y: 9 },
      { kind: 'pondLotus', x: 6, y: 11 },
      { kind: 'pondLotus', x: 7, y: 0, variant: 1 },
      { kind: 'reeds', x: 7, y: 11, variant: 1 },
      { kind: 'stoneCairn', x: 11, y: 11 },
      { kind: 'pineTree', x: 17, y: 11 },
    ],
  },
  {
    levelId: 16,
    palette: {
      buildTile: '#E5D3B3', roadTile: '#B48256', blockGround: '#5F7768', accent: '#B33A2B', accentAlt: '#2F4B6E',
      shadowInk: '#1E3350', paddy: '#889E6A', dryfield: '#B89668', crack: '#2A1F17', plaza: '#CEB489',
      foliage: '#46614E', foliageDark: '#2F4438',
    },
    accentKinds: ['banyan', 'pondLotus', 'flagPole'],
    shrineStyle: 'classic',
    ambient: ['ripple', 'banyanLeaf', 'cloud'],
    decor: [
      { kind: 'bambooGrove', x: 0, y: 0 },
      { kind: 'banyan', x: 17, y: 10 },
      { kind: 'pondLotus', x: 5, y: 0 },
      { kind: 'pondLotus', x: 13, y: 0, variant: 1 },
      { kind: 'flagPole', x: 1, y: 10 },
      { kind: 'flagPole', x: 16, y: 10, variant: 1 },
      { kind: 'reeds', x: 8, y: 11 },
      { kind: 'reeds', x: 11, y: 11, variant: 1 },
    ],
  },
];
