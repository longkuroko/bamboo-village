import { serve } from '@hono/node-server';
import { createApp } from './app';
import { AuthService, daysToMs } from './auth/auth-service';
import { PgSessionRepository, PgUserRepository } from './auth/pg-repositories';
import { LimitedPasswordHasher, ScryptPasswordHasher } from './auth/password-hasher';
import { HmacTokenService } from './auth/token-service';
import { ConfigError, loadApiConfig } from './config';
import { createPool } from './db/pool';
import { MemoryRateLimiter } from './http/rate-limit';
import { PgProgressRepository } from './progress/pg-progress-repository';
import { ProgressService } from './progress/progress-service';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const CLEANUP_INTERVAL_MS = HOUR;
const CLEANUP_BATCH = 1000;

function main(): void {
  const cfg = loadApiConfig(process.env);
  const pool = createPool(cfg.db);

  const sessions = new PgSessionRepository(pool);
  const auth = new AuthService(
    new PgUserRepository(pool),
    sessions,
    new LimitedPasswordHasher(new ScryptPasswordHasher(), cfg.passwordHashConcurrency),
    new HmacTokenService(cfg.authSecret),
    { sessionTtlMs: daysToMs(cfg.sessionTtlDays), maxSessionsPerUser: cfg.maxSessionsPerUser },
  );

  const app = createApp({
    health: { check: async () => void (await pool.query('SELECT 1')) },
    auth,
    progress: new ProgressService(new PgProgressRepository(pool)),
    cookie: { secure: cfg.cookieSecure },
    trustProxy: cfg.trustProxy,
    extraOrigins: cfg.extraOrigins,
    limits: {
      register: new MemoryRateLimiter({ limit: 10, windowMs: HOUR }),
      loginByIp: new MemoryRateLimiter({ limit: 30, windowMs: 15 * MINUTE }),
      loginByEmail: new MemoryRateLimiter({ limit: 8, windowMs: 15 * MINUTE }),
      progressWrite: new MemoryRateLimiter({ limit: 30, windowMs: HOUR }),
    },
  });

  const server = serve({ fetch: app.fetch, port: cfg.port, hostname: '0.0.0.0' });
  console.log(`api nghe cổng ${cfg.port}`);

  // Dọn phiên hết hạn theo lô (database.md §7.4) để bảng không phình.
  const cleanup = setInterval(() => {
    sessions.deleteExpired(new Date(), CLEANUP_BATCH).catch((err: Error) => console.error('[dọn phiên]', err.message));
  }, CLEANUP_INTERVAL_MS);
  cleanup.unref();

  const stop = (): void => {
    clearInterval(cleanup);
    server.close(() => {
      void pool.end().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

try {
  main();
} catch (err) {
  console.error(err instanceof ConfigError ? `Cấu hình sai: ${err.message}` : (err as Error).message);
  process.exit(1);
}
