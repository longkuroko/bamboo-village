/**
 * Chênh lệch độ dài đường đi của quái đất cơ bản (Chuột) khi đặt/bán luỹ (V1-GPL-01, 02, 04).
 * Hàm thuần: nhận nguồn tính đường, không biết gì về giao diện.
 */
import { idx } from './grid';

export interface PathPreviewSource {
  /** đường đi dự kiến từ mỗi cửa rừng; có thể giả định thêm luỹ ở `extraWall` hoặc bỏ luỹ ở `removedWall` */
  previewPaths(extraWall?: number, removedWall?: number): number[][];
}

/** Độ dài đường (số ô phải bước) từ mỗi cửa rừng. */
export function pathSteps(paths: number[][]): number[] {
  return paths.map((p) => p.length - 1);
}

/** after − before theo từng cửa rừng. */
export function deltasBetween(before: number[][], after: number[][]): number[] {
  const b = pathSteps(before);
  return pathSteps(after).map((n, k) => n - b[k]);
}

/** Chênh lệch nếu đặt luỹ ở (x, y) — mỗi cửa rừng một giá trị. */
export function placeWallDeltas(src: PathPreviewSource, x: number, y: number): number[] {
  return deltasBetween(src.previewPaths(), src.previewPaths(idx(x, y)));
}

/** Chênh lệch nếu bán luỹ ở (x, y). */
export function sellWallDeltas(src: PathPreviewSource, x: number, y: number): number[] {
  return deltasBetween(src.previewPaths(), src.previewPaths(-1, idx(x, y)));
}

/** Nhãn hiển thị: "+8 ô", "−3 ô", "±0". */
export function formatDelta(d: number): string {
  if (d > 0) return `+${d} ô`;
  if (d < 0) return `−${-d} ô`;
  return '±0';
}

export type DeltaTone = 'longer' | 'shorter' | 'same';

export function deltaTone(d: number): DeltaTone {
  return d > 0 ? 'longer' : d < 0 ? 'shorter' : 'same';
}
