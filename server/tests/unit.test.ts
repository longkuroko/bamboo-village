import { describe, expect, it } from 'vitest';
import { checkPassword, normalizeEmail, normalizeLoginIdentifier, normalizeUsername } from '../src/auth/credentials';
import { HasherBusyError, LimitedPasswordHasher, ScryptPasswordHasher } from '../src/auth/password-hasher';
import { HmacTokenService } from '../src/auth/token-service';
import { MemoryRateLimiter } from '../src/http/rate-limit';
import { loadApiConfig, loadMigrateConfig, ConfigError } from '../src/config';

describe('normalizeEmail / checkPassword', () => {
  it('chuẩn hoá: cắt khoảng trắng, chữ thường, NFKC', () => {
    expect(normalizeEmail('  A@X.com ')).toBe('a@x.com');
    expect(normalizeEmail('ａ@x.com')).toBe('a@x.com'); // chữ rộng → thường
  });
  it.each([['abc'], ['a@b'], ['a b@c.com'], [''], [null], [42], ['a'.repeat(250) + '@x.com']])('email không hợp lệ %j', (v) => {
    expect(normalizeEmail(v)).toBeNull();
  });
  it('mật khẩu: 8–128 ký tự Unicode, không bắt ký tự hỗn hợp', () => {
    expect(checkPassword('1234567')).toBe('too_short');
    expect(checkPassword('12345678')).toBeNull();
    expect(checkPassword('á'.repeat(128))).toBeNull();
    expect(checkPassword('a'.repeat(129))).toBe('too_long');
    expect(checkPassword(undefined)).toBe('invalid');
  });
});

describe('normalizeUsername / normalizeLoginIdentifier', () => {
  it('chuẩn hoá cùng cách với email: trim, NFKC, chữ thường', () => {
    expect(normalizeUsername('  Nguoi.Choi_01 ')).toBe('nguoi.choi_01');
    expect(normalizeUsername('\uFF2Eam')).toBe('nam');
  });
  it.each([['ab'], ['a'.repeat(21)], ['co dau cach'], ['co@at'], ['tiếng-việt'], ['a-b-c'], [''], [null], [7]])('tên đăng nhập không hợp lệ %j', (v) => {
    expect(normalizeUsername(v)).toBeNull();
  });
  it('có @ (kể cả ＠ full-width) là email, không thì là tên đăng nhập', () => {
    expect(normalizeLoginIdentifier('A@X.com')).toEqual({ kind: 'email', value: 'a@x.com' });
    expect(normalizeLoginIdentifier('a\uFF20x.com')).toEqual({ kind: 'email', value: 'a@x.com' });
    expect(normalizeLoginIdentifier(' Nam_01 ')).toEqual({ kind: 'username', value: 'nam_01' });
    expect(normalizeLoginIdentifier('khong@hop-le')).toBeNull();
    expect(normalizeLoginIdentifier('ab')).toBeNull();
    expect(normalizeLoginIdentifier(undefined)).toBeNull();
  });
});

describe('ScryptPasswordHasher', () => {
  const fast = new ScryptPasswordHasher({ N: 1024, r: 8, p: 1 });
  it('băm có muối riêng, verify đúng/sai, định dạng tự mô tả', async () => {
    const a = await fast.hash('mat-khau-test-1');
    const b = await fast.hash('mat-khau-test-1');
    expect(a).not.toBe(b);
    expect(a.startsWith('scrypt$1024$8$1$')).toBe(true);
    expect(a).not.toContain('mat-khau-test-1');
    expect(await fast.verify('mat-khau-test-1', a)).toBe(true);
    expect(await fast.verify('mat-khau-test-2', a)).toBe(false);
  });
  it('chuỗi băm hỏng → false, không ném', async () => {
    expect(await fast.verify('x', 'rac')).toBe(false);
    expect(await fast.verify('x', 'scrypt$a$b$c$d$e')).toBe(false);
  });
});

describe('LimitedPasswordHasher', () => {
  it('giới hạn đồng thời và từ chối khi hàng đợi đầy', async () => {
    let running = 0;
    let peak = 0;
    const release: (() => void)[] = [];
    const slow = {
      async hash(): Promise<string> {
        running += 1;
        peak = Math.max(peak, running);
        await new Promise<void>((r) => release.push(r));
        running -= 1;
        return 'h';
      },
      async verify(): Promise<boolean> { return true; },
    };
    const lim = new LimitedPasswordHasher(slow, 2, 1);
    const jobs = [lim.hash('a'), lim.hash('b'), lim.hash('c')]; // 2 chạy + 1 chờ
    await expect(lim.hash('d')).rejects.toBeInstanceOf(HasherBusyError);
    await Promise.resolve();
    while (release.length < 2) await Promise.resolve();
    expect(peak).toBe(2);
    release.splice(0).forEach((r) => r());
    while (release.length < 1) await Promise.resolve();
    release.splice(0).forEach((r) => r());
    expect(await Promise.all(jobs)).toEqual(['h', 'h', 'h']);
    expect(peak).toBe(2);
  });
});

describe('HmacTokenService', () => {
  it('token ngẫu nhiên 256 bit, băm 32 byte tất định theo khoá', () => {
    const t = new HmacTokenService('k'.repeat(40));
    const a = t.generate();
    expect(a).not.toBe(t.generate());
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(t.hash(a)).toHaveLength(32);
    expect(t.hash(a).equals(t.hash(a))).toBe(true);
    expect(t.hash(a).equals(new HmacTokenService('z'.repeat(40)).hash(a))).toBe(false);
  });
});

describe('MemoryRateLimiter', () => {
  it('cho tới hạn mức rồi chặn, mở lại sau cửa sổ', () => {
    let now = 0;
    const l = new MemoryRateLimiter({ limit: 2, windowMs: 1000 }, () => now);
    expect(l.hit('k').allowed).toBe(true);
    expect(l.hit('k').allowed).toBe(true);
    const third = l.hit('k');
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSec).toBe(1);
    expect(l.hit('khác').allowed).toBe(true);
    now = 1001;
    expect(l.hit('k').allowed).toBe(true);
  });
});

describe('cấu hình', () => {
  const base = { DB_NAME: 'd', DB_USER: 'u', DB_PASSWORD: 'p', AUTH_SECRET: 's'.repeat(32) };
  it('hợp lệ → có mặc định an toàn', () => {
    const c = loadApiConfig(base);
    expect(c.cookieSecure).toBe(false);
    expect(c.db.host).toBe('db');
    expect(c.maxSessionsPerUser).toBe(10);
    expect(c.trustProxy).toBe(false); // không tin X-Real-IP trừ khi được bật tường minh (m2)
    expect(loadApiConfig({ ...base, TRUST_PROXY: 'true' }).trustProxy).toBe(true);
  });
  it('từ chối giá trị mẫu, secret ngắn, REQUIRE_EMAIL_VERIFICATION=true', () => {
    expect(() => loadApiConfig({ ...base, AUTH_SECRET: 'DOI-TRUOC-KHI-DUNG' })).toThrow(ConfigError);
    expect(() => loadApiConfig({ ...base, AUTH_SECRET: 'ngan' })).toThrow(ConfigError);
    expect(() => loadApiConfig({ ...base, DB_PASSWORD: 'DOI-TRUOC-KHI-DUNG' })).toThrow(ConfigError);
    expect(() => loadApiConfig({ ...base, REQUIRE_EMAIL_VERIFICATION: 'true' })).toThrow(/chưa được hỗ trợ/);
    expect(() => loadMigrateConfig({ DB_NAME: 'd', DB_ADMIN_USER: 'a', DB_ADMIN_PASSWORD: 'x', API_DB_PASSWORD: 'DOI-TRUOC-KHI-DUNG', MIGRATOR_DB_PASSWORD: 'y' })).toThrow(ConfigError);
  });
});
