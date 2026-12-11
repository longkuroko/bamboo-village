import { serve } from '@hono/node-server';
import { createApp } from './app';
import { ConfigError, loadApiConfig } from './config';
import { createPool } from './db/pool';

function main(): void {
  const cfg = loadApiConfig(process.env);
  const pool = createPool(cfg.db);
  const app = createApp({ health: { check: async () => void (await pool.query('SELECT 1')) } });
  const server = serve({ fetch: app.fetch, port: cfg.port, hostname: '0.0.0.0' });
  console.log(`api nghe cổng ${cfg.port}`);

  const stop = (): void => {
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
