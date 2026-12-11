import { randomUUID } from 'node:crypto';
import { createApp } from '../../src/app';
import { AuthService } from '../../src/auth/auth-service';
import type { PasswordHasher } from '../../src/auth/password-hasher';
import { EmailTakenError, SessionRecord, SessionRepository, UserRecord, UserRepository, UsernameTakenError } from '../../src/auth/repositories';
import { HmacTokenService } from '../../src/auth/token-service';
import { MemoryRateLimiter, RateLimiter } from '../../src/http/rate-limit';
import type { ProgressMutation, ProgressRepository, ProgressRow } from '../../src/progress/progress-repository';
import { ProgressService } from '../../src/progress/progress-service';

/** Băm giả (nhanh, tất định): chỉ dùng trong test, đi qua đúng giao diện PasswordHasher. */
export class FakeHasher implements PasswordHasher {
  calls = 0;
  async hash(password: string): Promise<string> {
    this.calls += 1;
    return `fake$${password}`;
  }
  async verify(password: string, stored: string): Promise<boolean> {
    this.calls += 1;
    return stored === `fake$${password}`;
  }
}

export class MemoryUsers implements UserRepository {
  readonly rows: (UserRecord)[] = [];
  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.rows.find((u) => u.email === email) ?? null;
  }
  async findByUsername(username: string): Promise<UserRecord | null> {
    return this.rows.find((u) => u.username === username) ?? null;
  }
  async create(email: string, username: string | null, passwordHash: string): Promise<UserRecord> {
    if (this.rows.some((u) => u.email === email)) throw new EmailTakenError();
    if (username !== null && this.rows.some((u) => u.username === username)) throw new UsernameTakenError();
    const u = { id: randomUUID(), email, username, passwordHash };
    this.rows.push(u);
    return u;
  }
  async setUsername(userId: string, username: string): Promise<void> {
    if (this.rows.some((u) => u.username === username && u.id !== userId)) throw new UsernameTakenError();
    const u = this.rows.find((x) => x.id === userId);
    if (u) u.username = username;
  }
}

export class MemorySessions implements SessionRepository {
  readonly rows: { userId: string; hash: string; expiresAt: Date; seq: number }[] = [];
  private seq = 0;
  constructor(private readonly users: MemoryUsers) {}
  async create(userId: string, tokenHash: Buffer, expiresAt: Date, maxPerUser: number): Promise<void> {
    this.rows.push({ userId, hash: tokenHash.toString('hex'), expiresAt, seq: this.seq++ });
    const mine = this.rows.filter((r) => r.userId === userId).sort((a, b) => b.seq - a.seq);
    for (const old of mine.slice(maxPerUser)) this.rows.splice(this.rows.indexOf(old), 1);
  }
  async findValid(tokenHash: Buffer, now: Date): Promise<SessionRecord | null> {
    const r = this.rows.find((s) => s.hash === tokenHash.toString('hex') && s.expiresAt > now);
    const user = r ? this.users.rows.find((u) => u.id === r.userId) : undefined;
    return r && user ? { userId: r.userId, email: user.email, username: user.username } : null;
  }
  async deleteByTokenHash(tokenHash: Buffer): Promise<void> {
    const i = this.rows.findIndex((s) => s.hash === tokenHash.toString('hex'));
    if (i >= 0) this.rows.splice(i, 1);
  }
  async deleteExpired(now: Date): Promise<number> {
    const before = this.rows.length;
    for (let i = this.rows.length - 1; i >= 0; i--) if (this.rows[i].expiresAt < now) this.rows.splice(i, 1);
    return before - this.rows.length;
  }
}

export class MemoryProgress implements ProgressRepository {
  readonly rows = new Map<string, ProgressRow & { prevProgress?: unknown }>();
  async find(userId: string): Promise<ProgressRow | null> {
    return this.rows.get(userId) ?? null;
  }
  async update<T>(userId: string, mutate: (c: ProgressRow) => ProgressMutation<T>): Promise<T> {
    const cur = this.rows.get(userId) ?? { epoch: 0, rev: 0, progress: {}, settings: {}, updatedAt: new Date() };
    const { write, result } = mutate(structuredClone(cur));
    this.rows.set(userId, write
      ? { epoch: write.epoch, rev: cur.rev + 1, progress: structuredClone(write.progress), settings: structuredClone(write.settings), updatedAt: new Date(), prevProgress: write.prevProgress ?? (cur as { prevProgress?: unknown }).prevProgress }
      : cur);
    return result;
  }
}

const open = (): RateLimiter => ({ hit: () => ({ allowed: true, retryAfterSec: 1 }) });

export interface TestRig {
  app: ReturnType<typeof createApp>;
  users: MemoryUsers;
  sessions: MemorySessions;
  progress: MemoryProgress;
  hasher: FakeHasher;
  logs: string[];
}

export function makeRig(opts: { limits?: Partial<Parameters<typeof createApp>[0]['limits']>; healthy?: boolean } = {}): TestRig {
  const users = new MemoryUsers();
  const sessions = new MemorySessions(users);
  const progress = new MemoryProgress();
  const hasher = new FakeHasher();
  const logs: string[] = [];
  const auth = new AuthService(users, sessions, hasher, new HmacTokenService('x'.repeat(40)), { sessionTtlMs: 3_600_000, maxSessionsPerUser: 3 });
  const app = createApp({
    health: { check: async () => { if (opts.healthy === false) throw new Error('down'); } },
    auth,
    progress: new ProgressService(progress),
    cookie: { secure: false },
    trustProxy: true,
    extraOrigins: [],
    limits: { register: open(), loginByIp: open(), loginByEmail: open(), progressWrite: open(), ...opts.limits },
    log: (l) => logs.push(l),
  });
  return { app, users, sessions, progress, hasher, logs };
}

export { MemoryRateLimiter };
