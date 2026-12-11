/**
 * Dựng viền ban đêm quanh hình bóng quái (V1-FIX-01, V1-ENM-03): vòng sáng ánh trăng sát thân, kèm vòng mực mảnh
 * ngoài cùng. Chỉ phần vẽ.
 */
import { NIGHT_HALO_COLOR, NIGHT_RIM_COLOR } from './night-contrast';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const DIRS = Array.from({ length: 8 }, (_, k) => [Math.cos((k / 8) * TAU), Math.sin((k / 8) * TAU)] as const);

export class NightOutline {
  private grow = document.createElement('canvas');
  private ring = document.createElement('canvas');
  private growCtx: Ctx = this.grow.getContext('2d')!;
  private ringCtx: Ctx = this.ring.getContext('2d')!;

  /**
   * @param sprite hình quái (nền trong suốt), vùng w×h từ góc trên trái
   * @returns canvas chứa riêng phần viền (không có thân), vùng w×h từ góc trên trái; hợp lệ tới lần gọi kế
   */
  render(sprite: HTMLCanvasElement, w: number, h: number, rimPx: number, haloPx: number): HTMLCanvasElement {
    for (const cv of [this.grow, this.ring]) {
      if (cv.width < w) cv.width = w;
      if (cv.height < h) cv.height = h;
    }
    const g = this.growCtx;
    const r = this.ringCtx;
    reset(g);
    reset(r);
    dilate(g, sprite, w, h, rimPx);
    dilate(r, this.grow, w, h, haloPx);
    tint(r, this.grow, w, h, NIGHT_HALO_COLOR);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = NIGHT_RIM_COLOR;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(sprite, 0, 0, w, h, 0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    r.drawImage(this.grow, 0, 0, w, h, 0, 0, w, h);
    return this.ring;
  }
}

function reset(c: Ctx): void {
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
}

/** Nở hình bóng `src` ra `px` điểm ảnh theo 8 hướng. */
function dilate(c: Ctx, src: HTMLCanvasElement, w: number, h: number, px: number): void {
  for (const [dx, dy] of DIRS) c.drawImage(src, 0, 0, w, h, dx * px, dy * px, w, h);
}

/** Tô `color` lên phần đã nở rồi khoét phần `inner` bên trong → còn lại vòng ngoài. */
function tint(c: Ctx, inner: HTMLCanvasElement, w: number, h: number, color: string): void {
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-out';
  c.drawImage(inner, 0, 0, w, h, 0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
}
