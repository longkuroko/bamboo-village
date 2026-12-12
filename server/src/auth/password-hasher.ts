import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

/** Băm/kiểm mật khẩu sau một giao diện: test dùng bản giả cho nhanh, production dùng scrypt. */
export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, stored: string): Promise<boolean>;
}

/** Hàng đợi băm đầy: api trả 503 thay vì để CPU/bộ nhớ cạn. */
export class HasherBusyError extends Error {}

export interface ScryptParams {
  N: number;
  r: number;
  p: number;
}

/** Tham số khởi điểm theo accounts.md §3.1: N=2^14, r=8, p=5 (≈16 MiB bộ nhớ/lần). */
export const DEFAULT_SCRYPT: ScryptParams = { N: 16384, r: 8, p: 5 };
const KEY_LEN = 32;
const SALT_LEN = 16;
const MAXMEM = 64 * 1024 * 1024;
const FORMAT = 'scrypt';

function derive(password: string, salt: Buffer, prm: ScryptParams): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // normalize NFKC: cùng một mật khẩu gõ bằng bàn phím khác nhau vẫn khớp.
    scrypt(password.normalize('NFKC'), salt, KEY_LEN, { N: prm.N, r: prm.r, p: prm.p, maxmem: MAXMEM }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

/** Chuỗi băm tự mô tả: scrypt$N$r$p$muối(b64)$băm(b64). scrypt của node chạy ở luồng libuv, không chặn vòng lặp. */
export class ScryptPasswordHasher implements PasswordHasher {
  constructor(private readonly prm: ScryptParams = DEFAULT_SCRYPT) {}

  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_LEN);
    const key = await derive(password, salt, this.prm);
    return [FORMAT, this.prm.N, this.prm.r, this.prm.p, salt.toString('base64'), key.toString('base64')].join('$');
  }

  async verify(password: string, stored: string): Promise<boolean> {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== FORMAT) return false;
    const [N, r, p] = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
    if (![N, r, p].every((n) => Number.isInteger(n) && n > 0)) return false;
    const expected = Buffer.from(parts[5], 'base64');
    if (expected.length !== KEY_LEN) return false;
    const actual = await derive(password, Buffer.from(parts[4], 'base64'), { N, r, p });
    return timingSafeEqual(actual, expected);
  }
}

/** Giới hạn số lần băm đồng thời (OOM/CPU) và độ dài hàng đợi. */
export class LimitedPasswordHasher implements PasswordHasher {
  private active = 0;
  private readonly waiting: (() => void)[] = [];

  constructor(private readonly inner: PasswordHasher, private readonly concurrency: number, private readonly maxQueue = 50) {}

  hash(password: string): Promise<string> {
    return this.run(() => this.inner.hash(password));
  }

  verify(password: string, stored: string): Promise<boolean> {
    return this.run(() => this.inner.verify(password, stored));
  }

  private async run<T>(job: () => Promise<T>): Promise<T> {
    if (this.active >= this.concurrency) {
      if (this.waiting.length >= this.maxQueue) throw new HasherBusyError('hàng đợi băm đầy');
      await new Promise<void>((resolve) => this.waiting.push(resolve));
    } else {
      this.active += 1;
    }
    try {
      return await job();
    } finally {
      const next = this.waiting.shift();
      if (next) next(); // giữ nguyên chỗ cho người kế tiếp
      else this.active -= 1;
    }
  }
}
