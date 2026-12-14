/**
 * Danh bạ các loại trang trí: hàm vẽ, số ô chiếm, loại ô Cản được phép đặt, và phần vẽ nhô ra ngoài khung
 * (V1-SCN-07). Số nhô ra (`overhang`, px) đo bằng ảnh thật từng hàm vẽ (xem status.md) và được
 * tests/scenery.test.ts đối chiếu với từng vị trí đặt: nhô sang ô Đất xây/Đường kề ≤ 16 px.
 */
import type { DecorKind } from '../../data/scenes';
import type { Deco } from '../grid';
import type { DecorDrawFn } from './draw-kit';
import { drawBuffalo, drawDeadTree, drawDeadTreeGreat, drawDryDitch, drawDryWell, drawStubble } from './dry-decor';
import { drawBambooGrove, drawHaystack, drawScarecrow, drawVillageGate } from './farm-decor';
import {
  drawFerryBoat, drawFerryPier, drawFishNet, drawKapokTree, drawReeds, drawWaterJar,
} from './river-decor';
import { drawBambooFence, drawBanyan, drawCourtWell, drawFlagPole, drawPondLotus } from './village-decor';
import { drawMountainRock, drawPineTree, drawStoneCairn } from './mountain-decor';

export interface Overhang {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface DecorSpec {
  /** số ô chiếm (rộng × cao); (x, y) của vị trí đặt là ô góc trên-trái */
  w: number;
  h: number;
  /** loại nền (Deco) của MỌI ô vật chiếm — đều thuộc ô Cản */
  grounds: readonly Deco[];
  /** vật có khối/chiều cao (true) hay hoạ tiết phẳng sát đất (false) */
  volume: boolean;
  overhang: Overhang;
  draw: DecorDrawFn;
}

const LAND: readonly Deco[] = ['tree', 'bamboo', 'house'];
const WATER: readonly Deco[] = ['water'];
const oh = (left: number, right: number, top: number, bottom: number): Overhang => ({ left, right, top, bottom });

export const DECOR_REGISTRY: Record<DecorKind, DecorSpec> = {
  villageGate: { w: 2, h: 2, grounds: LAND, volume: true, overhang: oh(5, 5, 5, 1), draw: drawVillageGate },
  bambooGrove: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(16, 10, 6, 0), draw: drawBambooGrove },
  scarecrow: { w: 1, h: 1, grounds: ['paddy', ...LAND], volume: true, overhang: oh(0, 0, 0, 0), draw: drawScarecrow },
  haystack: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 0, 0, 0), draw: drawHaystack },
  ferryPier: { w: 1, h: 1, grounds: WATER, volume: true, overhang: oh(16, 3, 0, 0), draw: drawFerryPier },
  ferryBoat: { w: 1, h: 2, grounds: WATER, volume: true, overhang: oh(2, 16, 0, 0), draw: drawFerryBoat },
  kapokTree: { w: 1, h: 2, grounds: LAND, volume: true, overhang: oh(20, 20, 3, 0), draw: drawKapokTree },
  reeds: { w: 1, h: 1, grounds: WATER, volume: true, overhang: oh(4, 0, 13, 0), draw: drawReeds },
  fishNet: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 0, 0, 0), draw: drawFishNet },
  waterJar: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 8, 0, 0), draw: drawWaterJar },
  deadTreeGreat: { w: 1, h: 2, grounds: LAND, volume: true, overhang: oh(20, 8, 0, 0), draw: drawDeadTreeGreat },
  deadTree: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(2, 2, 8, 0), draw: drawDeadTree },
  buffalo: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(8, 16, 0, 0), draw: drawBuffalo },
  dryWell: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 0, 0, 0), draw: drawDryWell },
  stubble: { w: 1, h: 1, grounds: ['dryfield', ...LAND], volume: false, overhang: oh(0, 2, 0, 0), draw: drawStubble },
  dryDitch: { w: 1, h: 1, grounds: LAND, volume: false, overhang: oh(3, 3, 0, 0), draw: drawDryDitch },
  banyan: { w: 2, h: 2, grounds: LAND, volume: true, overhang: oh(5, 5, 11, 3), draw: drawBanyan },
  pondLotus: { w: 1, h: 1, grounds: WATER, volume: false, overhang: oh(0, 0, 0, 0), draw: drawPondLotus },
  flagPole: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 0, 15, 0), draw: drawFlagPole },
  courtWell: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(0, 0, 0, 0), draw: drawCourtWell },
  bambooFence: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(5, 5, 0, 0), draw: drawBambooFence },
  pineTree: { w: 1, h: 1, grounds: LAND, volume: true, overhang: oh(2, 2, 6, 0), draw: drawPineTree },
  mountainRock: { w: 1, h: 1, grounds: ['dryfield', ...LAND], volume: true, overhang: oh(2, 2, 2, 0), draw: drawMountainRock },
  stoneCairn: { w: 1, h: 1, grounds: ['dryfield', ...LAND], volume: true, overhang: oh(0, 0, 4, 0), draw: drawStoneCairn },
};
