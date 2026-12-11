/**
 * Đếm số lần thua liền cùng một màn ở độ khó Thường trong phiên (V1-GPL-06). Không lưu.
 * Thắng, thua màn khác hoặc thua ở độ khó khác thì chuỗi tính lại.
 */
import type { Difficulty } from '../data/difficulty';

/** Số lần thua liền để gợi ý độ Dễ. */
export const LOSSES_BEFORE_EASY_HINT = 2;

export class LossStreak {
  private level = 0;
  private count = 0;

  recordLoss(level: number, difficulty: Difficulty): void {
    if (difficulty !== 'normal') {
      this.reset();
      return;
    }
    this.count = level === this.level ? this.count + 1 : 1;
    this.level = level;
  }

  reset(): void {
    this.level = 0;
    this.count = 0;
  }

  shouldSuggestEasy(level: number, difficulty: Difficulty): boolean {
    return difficulty === 'normal' && level === this.level && this.count >= LOSSES_BEFORE_EASY_HINT;
  }
}
