import { GAME } from '../data/config';
import { PAL } from '../data/palette';
import type { PathLabel } from '../ui/path-feedback';

type Ctx = CanvasRenderingContext2D;

/** V1-GPL-03: chữ nhãn tối thiểu 14 px CSS (đặt 15 cho có dư ở 844×390). */
const MIN_CSS_PX = 15;
const MIN_WORLD_PX = 22;
const TONE_COLOR = { longer: PAL.greenDark, shorter: PAL.red, same: PAL.ink } as const;

/**
 * Vẽ nhãn chênh lệch độ dài đường cạnh các cửa rừng. Chữ có viền sáng dày nên đọc được cả ngày và đêm;
 * vẽ ở lớp giao diện của canvas (sau ánh sáng/cảnh quan) nên không bị trang trí che.
 * @param cssPerWorld số px CSS cho mỗi px thế giới (cssWidth / bề rộng thế giới)
 */
export function drawPathLabels(ctx: Ctx, labels: readonly PathLabel[], alpha: number, cssPerWorld: number): void {
  if (alpha <= 0.01 || !labels.length) return;
  const tile = GAME.tile;
  const size = Math.max(MIN_WORLD_PX, MIN_CSS_PX / Math.max(0.1, cssPerWorld));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${size}px Sarabun, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const l of labels) {
    const x = l.x * tile;
    const y = l.y * tile;
    ctx.lineWidth = Math.max(5, size * 0.28);
    ctx.strokeStyle = 'rgba(255,248,234,0.97)';
    ctx.strokeText(l.text, x, y);
    ctx.fillStyle = TONE_COLOR[l.tone];
    ctx.fillText(l.text, x, y);
  }
  ctx.restore();
}
