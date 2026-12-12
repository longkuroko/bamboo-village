import { Hono } from 'hono';
import { MAX_PROGRESS_BODY_BYTES } from '../../../src/core/progress-merge';
import type { AuthService } from '../auth/auth-service';
import { HttpError, readJsonBody } from '../http/body';
import type { RateLimiter } from '../http/rate-limit';
import { AppEnv, requireUser } from '../http/session';
import { parsePutBody, parseResetBody } from '../progress/progress-request';
import type { ProgressOutcome, ProgressService } from '../progress/progress-service';

export interface ProgressRouteDeps {
  auth: AuthService;
  progress: ProgressService;
  /** giới hạn ghi theo người dùng (database.md §7.3: 30 lần/giờ) */
  writeLimit: RateLimiter;
}

export function progressRoutes(deps: ProgressRouteDeps): Hono<AppEnv> {
  const r = new Hono<AppEnv>();
  r.use('*', requireUser(deps.auth));

  const respond = (o: ProgressOutcome): Response =>
    Response.json(o.kind === 'ok' ? o.snapshot : { error: 'stale_epoch', ...o.snapshot }, { status: o.kind === 'ok' ? 200 : 409 });

  const throttle = (userId: string): void => {
    const d = deps.writeLimit.hit(userId);
    if (!d.allowed) throw new HttpError(429, 'rate_limited', { retryAfterSec: d.retryAfterSec });
  };

  r.get('/', async (c) => c.json(await deps.progress.get(c.get('user').userId)));

  r.put('/', async (c) => {
    const { userId } = c.get('user');
    throttle(userId);
    const req = parsePutBody(await readJsonBody(c, MAX_PROGRESS_BODY_BYTES));
    return respond(await deps.progress.put(userId, req));
  });

  r.post('/reset', async (c) => {
    const { userId } = c.get('user');
    throttle(userId);
    const epoch = parseResetBody(await readJsonBody(c, 256));
    return respond(await deps.progress.reset(userId, epoch));
  });

  return r;
}
