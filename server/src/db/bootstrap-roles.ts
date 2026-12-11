import type { Client } from 'pg';
import type { MigrateConfig } from '../config';

/** Tên schema chứa bảng theo dõi migration: api không có quyền gì ở đây. */
export const MIGRATIONS_SCHEMA = 'migrations';

/**
 * Bootstrap vai trò DB (database.md §6, §9). Chạy bằng superuser local, idempotent, KHÔNG phải migration
 * (migration chạy bằng ttlt_migrator, không có quyền tạo vai trò).
 *  - ttlt_migrator: sở hữu schema, chạy DDL, không superuser.
 *  - ttlt_api: chỉ SELECT/INSERT/UPDATE/DELETE, không DDL, có timeout truy vấn/giao dịch.
 * Mật khẩu vai trò đi vào câu lệnh bằng escapeLiteral; không ghi log câu lệnh.
 */
export async function bootstrapRoles(admin: Client, cfg: MigrateConfig): Promise<void> {
  const q = (sql: string): Promise<unknown> => admin.query(sql);
  const lit = (v: string): string => admin.escapeLiteral(v);
  const id = (v: string): string => admin.escapeIdentifier(v);
  const mig = id(cfg.migrator.user);
  const api = id(cfg.api.user);
  const db = id(cfg.database);

  // Câu CREATE/ALTER ROLE chứa mật khẩu: nếu lỗi, Postgres mặc định ghi nguyên câu lệnh vào log. Tắt cho phiên này.
  await q("SET log_statement = 'none'");
  await q("SET log_min_error_statement = 'panic'");

  for (const role of [
    { name: cfg.migrator.user, pw: cfg.migrator.password, extra: '' },
    { name: cfg.api.user, pw: cfg.api.password, extra: ' CONNECTION LIMIT 15' },
  ]) {
    const exists = await admin.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [role.name]);
    const verb = exists.rowCount ? 'ALTER' : 'CREATE';
    await q(`${verb} ROLE ${id(role.name)} LOGIN PASSWORD ${lit(role.pw)} NOSUPERUSER NOCREATEDB NOCREATEROLE${role.extra}`);
  }

  await q('RESET log_statement');
  await q('RESET log_min_error_statement');

  // Giới hạn chống truy vấn/giao dịch treo cho role ứng dụng.
  await q(`ALTER ROLE ${api} SET statement_timeout = '5s'`);
  await q(`ALTER ROLE ${api} SET lock_timeout = '2s'`);
  await q(`ALTER ROLE ${api} SET idle_in_transaction_session_timeout = '15s'`);

  // Schema do migrator sở hữu (app có thể đã được db/init/01-schema.sql tạo với chủ là superuser).
  await q(`CREATE SCHEMA IF NOT EXISTS auth AUTHORIZATION ${mig}`);
  await q(`CREATE SCHEMA IF NOT EXISTS app AUTHORIZATION ${mig}`);
  await q(`CREATE SCHEMA IF NOT EXISTS ${id(MIGRATIONS_SCHEMA)} AUTHORIZATION ${mig}`);
  await q(`ALTER SCHEMA auth OWNER TO ${mig}`);
  await q(`ALTER SCHEMA app OWNER TO ${mig}`);
  await q(`ALTER SCHEMA ${id(MIGRATIONS_SCHEMA)} OWNER TO ${mig}`);

  await q('REVOKE ALL ON SCHEMA public FROM PUBLIC');
  await q(`REVOKE CREATE ON DATABASE ${db} FROM PUBLIC`);
  await q(`GRANT CONNECT ON DATABASE ${db} TO ${api}, ${mig}`);
  await q(`GRANT CREATE ON DATABASE ${db} TO ${mig}`);
  await q(`GRANT USAGE ON SCHEMA auth, app TO ${api}`);

  // Bảng/sequence migrator tạo sau này: api tự có DML, không có DDL.
  await q(`ALTER DEFAULT PRIVILEGES FOR ROLE ${mig} IN SCHEMA auth, app GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${api}`);
  await q(`ALTER DEFAULT PRIVILEGES FOR ROLE ${mig} IN SCHEMA auth, app GRANT USAGE, SELECT ON SEQUENCES TO ${api}`);
  // Bảng đã có từ lần chạy trước (chạy lại bootstrap) cũng được đồng bộ quyền.
  await q(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA auth, app TO ${api}`);
  await q(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA auth, app TO ${api}`);
}
