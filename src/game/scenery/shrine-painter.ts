import type { ShrineStyle } from '../../data/scenes';
import { drawShrine } from '../sprites';
import { drawPalaceThaiHoa } from './palace-thai-hoa';
import { drawShrineTwoTier } from './shrine-two-tier';

/** Draws the 2×2 shrine at pixel (x0, y0); `t` = time, `hitT` = seconds since the last hit. */
export type ShrinePaintFn = (ctx: CanvasRenderingContext2D, x0: number, y0: number, t: number, hitT: number) => void;

const PAINTERS: Record<ShrineStyle, ShrinePaintFn> = {
  classic: drawShrine,
  twoTier: drawShrineTwoTier,
  palace: drawPalaceThaiHoa,
};

/** Shrine painter for a scene style; scenes without a style use the classic village shrine. */
export function shrinePainter(style: ShrineStyle | undefined): ShrinePaintFn {
  return PAINTERS[style ?? 'classic'];
}
