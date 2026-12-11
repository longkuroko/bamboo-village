import pg from 'pg';
import type { DbConnection } from '../config';

/** Pool dùng chung của api: tối đa 10 kết nối (database.md §7.1), không xếp hàng vô hạn khi DB bận. */
export const POOL_MAX = 10;

export function createPool(conn: DbConnection): pg.Pool {
  const pool = new pg.Pool({
    ...conn,
    max: POOL_MAX,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'ttlt-api',
  });
  // Lỗi trên kết nối rảnh (DB khởi động lại) không được làm sập tiến trình.
  pool.on('error', (err) => console.error('[pg] lỗi kết nối rảnh:', err.message));
  return pool;
}
