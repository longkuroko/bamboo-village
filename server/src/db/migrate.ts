import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { runner } from 'node-pg-migrate';
import type { MigrateConfig } from '../config';
import { MIGRATIONS_SCHEMA, bootstrapRoles } from './bootstrap-roles';

/** Thư mục migration SQL thuần (chỉ tiến): <repo>/db/migrations, tính từ vị trí file này. */
const MIGRATIONS_DIR = fileURLToPath(new URL('../../../db/migrations', import.meta.url));

function client(cfg: MigrateConfig, who: { user: string; password: string }): pg.Client {
  return new pg.Client({ host: cfg.host, port: cfg.port, database: cfg.database, user: who.user, password: who.password });
}

/** Bước 1: bootstrap vai trò (superuser). Bước 2: áp migration còn thiếu (ttlt_migrator). Chạy lại an toàn. */
export async function migrate(cfg: MigrateConfig, log: (m: string) => void = console.log): Promise<number> {
  const admin = client(cfg, cfg.admin);
  await admin.connect();
  try {
    await bootstrapRoles(admin, cfg);
    log('Đã bootstrap vai trò DB (ttlt_migrator, ttlt_api).');
  } finally {
    await admin.end();
  }

  const mig = client(cfg, cfg.migrator);
  await mig.connect();
  try {
    const applied = await runner({
      dbClient: mig,
      dir: MIGRATIONS_DIR,
      direction: 'up',
      migrationsTable: 'pgmigrations',
      migrationsSchema: MIGRATIONS_SCHEMA,
      checkOrder: true,
      singleTransaction: true,
      log: () => undefined,
    });
    log(applied.length ? `Đã áp ${applied.length} migration: ${applied.map((m) => m.name).join(', ')}` : 'Không có migration mới.');
    return applied.length;
  } finally {
    await mig.end();
  }
}
