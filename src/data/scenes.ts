/**
 * Dữ liệu cảnh quan từng màn (V1-SCN-01, Bảng S). Chỉ là dữ liệu vẽ: bảng màu riêng và danh sách vật trang trí.
 * Cảnh quan KHÔNG đổi loại ô, chỉ số hay luật — vật trang trí chỉ đặt lên ô Cản có sẵn trong bản đồ
 * (`src/data/levels.ts`); tests/scenery.test.ts giữ các ràng buộc đó (V1-SCN-07).
 */

import { MOUNTAIN_SCENES } from './scenes-mountain';
import { RIVER_SCENES } from './scenes-river';
import { ANCIENT_SCENES } from './scenes-ancient';
import { SECRET_LEVEL_ID, SECRET_SCENE } from './level-secret';

/** Loại vật trang trí mới (mỗi loại một hàm vẽ trong `src/game/scenery/`). */
export type DecorKind =
  // Màn 1 — Bờ ruộng đầu làng
  | 'villageGate' | 'bambooGrove' | 'scarecrow' | 'haystack'
  // Màn 2 — Bến sông
  | 'ferryPier' | 'ferryBoat' | 'kapokTree' | 'reeds' | 'fishNet' | 'waterJar'
  // Màn 3 — Cánh đồng khô
  | 'deadTreeGreat' | 'deadTree' | 'buffalo' | 'dryWell' | 'stubble' | 'dryDitch'
  // Màn 4 — Gò đình
  | 'banyan' | 'pondLotus' | 'flagPole' | 'courtWell' | 'bambooFence'
  // Vùng 2 — Núi rừng (Màn 5–8)
  | 'pineTree' | 'mountainRock' | 'stoneCairn';

/** Bảng màu ban ngày của một màn (cột "Màu ban ngày" Bảng S, `design/art-direction.md` §2.3). */
export interface ScenePalette {
  /** nền ô Đất xây */
  buildTile: string;
  /** nền ô Đường */
  roadTile: string;
  /** nền ô Cản / cỏ quanh cây, tre, nhà */
  blockGround: string;
  /** màu điểm nhấn chính */
  accent: string;
  /** màu điểm nhấn phụ (mái ngói, thân trâu, gỗ…) */
  accentAlt: string;
  /** mực phụ / bóng của màn */
  shadowInk: string;
  /** màu ruộng lúa */
  paddy: string;
  /** màu ruộng khô nứt nẻ + vết nứt */
  dryfield: string;
  crack: string;
  /** nền sân đình */
  plaza: string;
  /** tán lá */
  foliage: string;
  foliageDark: string;
}

export interface DecorPlacement {
  kind: DecorKind;
  /** ô góc trên-trái của vật (vật có thể chiếm nhiều ô — xem `src/game/scenery/registry.ts`) */
  x: number;
  y: number;
  /** biến thể nhỏ (kích cỡ, chiều quay…); mặc định 0 */
  variant?: number;
}

export type ShrineStyle = 'classic' | 'twoTier' | 'palace';

/** Loại vật động của cảnh (V1-SCN-09, Bảng S cột "Động"); chạy theo thời gian thực, chỉ là phần vẽ. */
export type AmbientKind = 'stork' | 'ripple' | 'duck' | 'dust' | 'dryLeaf' | 'banyanLeaf' | 'cloud';

export interface SceneDef {
  levelId: number;
  palette: ScenePalette;
  /** các loại tạo nên điểm nhấn của màn (V1-SCN-08) */
  accentKinds: DecorKind[];
  decor: DecorPlacement[];
  /** kiểu đình: Màn 4 dùng đình mái hai tầng (V1-SCN-06) */
  shrineStyle: ShrineStyle;
  /** các vật động của màn (V1-SCN-09) */
  ambient: AmbientKind[];
}

/** Bảng màu MVP — dùng khi không có cảnh (thẻ thử, test). */
export const MVP_PALETTE: ScenePalette = {
  buildTile: '#D8D29A', roadTile: '#D7B47A', blockGround: '#D8D29A', accent: '#B33A2B', accentAlt: '#8B5A2B',
  shadowInk: '#4A3A2C', paddy: '#A9B968', dryfield: '#CDB07A', crack: '#2A1F17', plaza: '#D9C79E',
  foliage: '#6E8B3D', foliageDark: '#5E7A33',
};

export const SCENES: SceneDef[] = [
  {
    levelId: 1,
    palette: {
      buildTile: '#F2E3C6', roadTile: '#D7B47A', blockGround: '#94AE5C', accent: '#D9B55A', accentAlt: '#A0452E',
      shadowInk: '#4F6A2A', paddy: '#A9C466', dryfield: '#CDB07A', crack: '#2A1F17', plaza: '#D9C79E',
      foliage: '#6E8B3D', foliageDark: '#4F6A2A',
    },
    accentKinds: ['villageGate', 'bambooGrove'],
    shrineStyle: 'classic',
    ambient: ['stork', 'cloud'],
    decor: [
      { kind: 'villageGate', x: 0, y: 10 },
      { kind: 'bambooGrove', x: 2, y: 11 },
      { kind: 'bambooGrove', x: 16, y: 0 },
      { kind: 'bambooGrove', x: 18, y: 0, variant: 1 },
      { kind: 'scarecrow', x: 9, y: 6 },
      { kind: 'haystack', x: 3, y: 9 },
      { kind: 'haystack', x: 14, y: 9, variant: 1 },
      { kind: 'haystack', x: 12, y: 10 },
      { kind: 'haystack', x: 8, y: 11, variant: 1 },
    ],
  },
  {
    levelId: 2,
    palette: {
      buildTile: '#EADCBF', roadTile: '#BF9466', blockGround: '#A7A866', accent: '#B33A2B', accentAlt: '#2F4B6E',
      shadowInk: '#2F4B6E', paddy: '#A9B968', dryfield: '#CDB07A', crack: '#2A1F17', plaza: '#D9C79E',
      foliage: '#6E8B3D', foliageDark: '#5E7A33',
    },
    accentKinds: ['ferryPier', 'ferryBoat', 'kapokTree'],
    shrineStyle: 'classic',
    ambient: ['ripple', 'duck', 'cloud'],
    decor: [
      { kind: 'ferryPier', x: 10, y: 7 },
      { kind: 'ferryBoat', x: 11, y: 6 },
      { kind: 'kapokTree', x: 17, y: 0 },
      { kind: 'reeds', x: 10, y: 4 },
      { kind: 'reeds', x: 11, y: 10, variant: 1 },
      { kind: 'reeds', x: 10, y: 11 },
      { kind: 'fishNet', x: 1, y: 11 },
      { kind: 'fishNet', x: 18, y: 8, variant: 1 },
      { kind: 'waterJar', x: 5, y: 7 },
      { kind: 'waterJar', x: 0, y: 11, variant: 1 },
      { kind: 'waterJar', x: 16, y: 11 },
    ],
  },
  {
    levelId: 3,
    palette: {
      buildTile: '#EDD6A6', roadTile: '#C99A5E', blockGround: '#D9BE86', accent: '#B33A2B', accentAlt: '#5C5650',
      shadowInk: '#7A4E22', paddy: '#A9B968', dryfield: '#C4A26A', crack: '#6B4A2A', plaza: '#D9C79E',
      foliage: '#8C7A4A', foliageDark: '#6B5A32',
    },
    accentKinds: ['deadTreeGreat', 'buffalo', 'dryWell'],
    shrineStyle: 'classic',
    ambient: ['dust', 'dryLeaf', 'cloud'],
    decor: [
      { kind: 'deadTreeGreat', x: 0, y: 5 },
      { kind: 'buffalo', x: 1, y: 6 },
      { kind: 'dryWell', x: 2, y: 7 },
      { kind: 'deadTree', x: 7, y: 7 },
      { kind: 'deadTree', x: 13, y: 3, variant: 1 },
      { kind: 'deadTree', x: 15, y: 11 },
      { kind: 'stubble', x: 6, y: 3 },
      { kind: 'stubble', x: 8, y: 3, variant: 1 },
      { kind: 'stubble', x: 5, y: 9 },
      { kind: 'dryDitch', x: 1, y: 3 },
      { kind: 'dryDitch', x: 19, y: 6, variant: 1 },
    ],
  },
  {
    levelId: 4,
    palette: {
      buildTile: '#F0DDBA', roadTile: '#C98A68', blockGround: '#9DB56B', accent: '#B33A2B', accentAlt: '#8B5A2B',
      shadowInk: '#5E3A1A', paddy: '#A9B968', dryfield: '#CDB07A', crack: '#2A1F17', plaza: '#D9B48E',
      foliage: '#5E7A35', foliageDark: '#4A6428',
    },
    accentKinds: ['banyan', 'pondLotus'],
    shrineStyle: 'twoTier',
    ambient: ['banyanLeaf', 'cloud'],
    decor: [
      { kind: 'banyan', x: 17, y: 0 },
      { kind: 'pondLotus', x: 1, y: 10 },
      { kind: 'pondLotus', x: 0, y: 11, variant: 1 },
      { kind: 'pondLotus', x: 2, y: 11, variant: 2 },
      { kind: 'flagPole', x: 12, y: 3 },
      { kind: 'flagPole', x: 13, y: 11, variant: 1 },
      { kind: 'courtWell', x: 8, y: 7 },
      { kind: 'bambooFence', x: 12, y: 11 },
      { kind: 'bambooFence', x: 18, y: 11 },
      { kind: 'bambooFence', x: 19, y: 11 },
      { kind: 'bambooFence', x: 3, y: 11 },
    ],
  },
  ...MOUNTAIN_SCENES,
  ...RIVER_SCENES,
  ...ANCIENT_SCENES,
];

export function sceneFor(levelId: number): SceneDef | undefined {
  if (levelId === SECRET_LEVEL_ID) return SECRET_SCENE;
  return SCENES.find((s) => s.levelId === levelId);
}
