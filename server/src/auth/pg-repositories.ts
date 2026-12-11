import type { Pool } from 'pg';
import { EmailTakenError, SessionRecord, SessionRepository, UserRecord, UserRepository } from './repositories';

const UNIQUE_VIOLATION = '23505';

export class PgUserRepository implements UserRepository {
  constructor(private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const r = await this.pool.query<{ id: string; email: string; password_hash: string }>(
      'SELECT id, email, password_hash FROM auth."user" WHERE email = $1', [email]);
    const row = r.rows[0];
    return row ? { id: row.id, email: row.email, passwordHash: row.password_hash } : null;
  }

  async create(email: string, passwordHash: string): Promise<UserRecord> {
    try {
      const r = await this.pool.query<{ id: string }>(
        'INSERT INTO auth."user" (email, password_hash) VALUES ($1, $2) RETURNING id', [email, passwordHash]);
      return { id: r.rows[0].id, email, passwordHash };
    } catch (err) {
      if ((err as { code?: string }).code === UNIQUE_VIOLATION) throw new EmailTakenError();
      throw err;
    }
  }
}

export class PgSessionRepository implements SessionRepository {
  constructor(private readonly pool: Pool) {}

  async create(userId: string, tokenHash: Buffer, expiresAt: Date, maxPerUser: number): Promise<void> {
    const client = await this.pool.connect();
    let broken: Error | undefined;
    try {
      await client.query('BEGIN');
      await client.query('INSERT INTO auth.session (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [tokenHash, userId, expiresAt]);
      await client.query(
        `DELETE FROM auth.session WHERE user_id = $1 AND id NOT IN
           (SELECT id FROM auth.session WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2)`,
        [userId, maxPerUser]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch((rollbackErr: Error) => {
        broken = rollbackErr; // kết nối có thể hỏng: pool phải bỏ nó thay vì tái dùng
      });
      throw err;
    } finally {
      client.release(broken);
    }
  }

  async findValid(tokenHash: Buffer, now: Date): Promise<SessionRecord | null> {
    const r = await this.pool.query<{ user_id: string; email: string }>(
      `SELECT s.user_id, u.email FROM auth.session s JOIN auth."user" u ON u.id = s.user_id
        WHERE s.token_hash = $1 AND s.expires_at > $2`, [tokenHash, now]);
    const row = r.rows[0];
    return row ? { userId: row.user_id, email: row.email } : null;
  }

  async deleteByTokenHash(tokenHash: Buffer): Promise<void> {
    await this.pool.query('DELETE FROM auth.session WHERE token_hash = $1', [tokenHash]);
  }

  async deleteExpired(now: Date, limit: number): Promise<number> {
    const r = await this.pool.query(
      'DELETE FROM auth.session WHERE id IN (SELECT id FROM auth.session WHERE expires_at < $1 LIMIT $2)', [now, limit]);
    return r.rowCount ?? 0;
  }
}
