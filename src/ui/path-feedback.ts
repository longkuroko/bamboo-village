import { GAME } from '../data/config';
import { DeltaTone, deltaTone, formatDelta } from '../game/path-delta';

/** Nhãn "+N ô" cạnh một cửa rừng (toạ độ ô, có thể lẻ). */
export interface PathLabel {
  x: number;
  y: number;
  text: string;
  tone: DeltaTone;
}

/** Thứ Renderer cần vẽ: các nhãn và (tuỳ chọn) đường mới, với độ mờ chung. */
export interface PathHint {
  labels: PathLabel[];
  paths: number[][] | null;
  alpha: number;
}

/** Nhãn nằm trong lưới, cách cửa rừng này một khoảng, về phía đường đi vào. */
const LABEL_INSET = 1.1;
/** V1-GPL-02: nhãn sau đặt/bán hiện đủ 1.5 s rồi mờ dần. */
export const FEEDBACK_HOLD_SEC = 1.5;
export const FEEDBACK_FADE_SEC = 0.5;

interface Gate {
  x: number;
  y: number;
}

/** Dựng nhãn cho từng cửa rừng từ mảng chênh lệch (cùng thứ tự cửa). */
export function buildLabels(gates: readonly Gate[], deltas: readonly number[]): PathLabel[] {
  return gates.map((g, k) => {
    const dirX = g.x === 0 ? 1 : g.x === GAME.cols - 1 ? -1 : 0;
    const dirY = g.y === 0 ? 1 : g.y === GAME.rows - 1 ? -1 : 0;
    return {
      x: g.x + 0.5 + dirX * LABEL_INSET,
      y: g.y + 0.5 + dirY * LABEL_INSET,
      text: formatDelta(deltas[k]),
      tone: deltaTone(deltas[k]),
    };
  });
}

/** Phản hồi sau khi đặt/bán luỹ (V1-GPL-02): giữ kết quả thao tác mới nhất, tự mờ dần. */
export class PathFeedback {
  private entry: { labels: PathLabel[]; paths: number[][]; start: number } | null = null;

  /** Ghi kết quả một thao tác; thao tác mới thay thế nhãn đang hiện. */
  record(labels: PathLabel[], paths: number[][], now: number): void {
    this.entry = { labels, paths, start: now };
  }

  clear(): void {
    this.entry = null;
  }

  current(now: number): PathHint | null {
    const e = this.entry;
    if (!e) return null;
    const age = now - e.start;
    if (age >= FEEDBACK_HOLD_SEC + FEEDBACK_FADE_SEC) {
      this.entry = null;
      return null;
    }
    const alpha = age <= FEEDBACK_HOLD_SEC ? 1 : 1 - (age - FEEDBACK_HOLD_SEC) / FEEDBACK_FADE_SEC;
    return { labels: e.labels, paths: e.paths, alpha };
  }
}
