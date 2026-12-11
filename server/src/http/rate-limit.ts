/** Giới hạn tần suất. Interface để sau này thay bằng kho chung (Redis) khi chạy nhiều bản sao. */
export interface RateLimiter {
  /** Ghi nhận một lần gọi dưới `key`; allowed=false khi vượt hạn mức trong cửa sổ. */
  hit(key: string): RateDecision;
}

export interface RateDecision {
  allowed: boolean;
  retryAfterSec: number;
}

export interface RateRule {
  limit: number;
  windowMs: number;
}

const MAX_KEYS = 20_000;

/** Cửa sổ cố định trong bộ nhớ (1 tiến trình api local). Tự dọn khoá hết hạn, có trần số khoá. */
export class MemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly rule: RateRule, private readonly now: () => number = Date.now) {}

  hit(key: string): RateDecision {
    const t = this.now();
    let b = this.buckets.get(key);
    if (!b || b.resetAt <= t) {
      if (this.buckets.size >= MAX_KEYS) this.sweep(t);
      b = { count: 0, resetAt: t + this.rule.windowMs };
      this.buckets.set(key, b);
    }
    b.count += 1;
    return { allowed: b.count <= this.rule.limit, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - t) / 1000)) };
  }

  private sweep(t: number): void {
    for (const [k, v] of this.buckets) if (v.resetAt <= t) this.buckets.delete(k);
    // Vẫn đầy (tấn công nhiều khoá): bỏ bớt khoá cũ nhất để bộ nhớ không phình.
    if (this.buckets.size >= MAX_KEYS) {
      let drop = Math.ceil(MAX_KEYS / 10);
      for (const k of this.buckets.keys()) {
        this.buckets.delete(k);
        if (--drop <= 0) break;
      }
    }
  }
}
