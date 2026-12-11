import { Hono } from 'hono';

/** Kiểm tra phụ thuộc cho /healthz (ở đây: DB trả lời được). */
export interface HealthCheck {
  check(): Promise<void>;
}

export interface AppDeps {
  health: HealthCheck;
}

/** Hono dạng createApp(deps): DB/hàm băm/... truyền vào để test không cần Postgres. */
export function createApp(deps: AppDeps): Hono {
  const app = new Hono();
  const health = async (c: import('hono').Context): Promise<Response> => {
    try {
      await deps.health.check();
      return c.json({ status: 'ok' });
    } catch {
      return c.json({ status: 'db_unavailable' }, 503);
    }
  };
  app.get('/healthz', health);
  app.get('/api/v1/health', health);
  return app;
}
