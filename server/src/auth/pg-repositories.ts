import type { Pool } from 'pg';
import { EmailTakenError, SessionRecord, SessionRepository, UserRecord, UserRepository, UsernameTakenError } from './repositories';

const UNIQUE_VIOLATION = '23505';

interface UserRow {
  id: string;
  email: string;
  username: string | null;
  password_hash: string;
}

const USERNAME_UNIQUE_CONSTRAINT = 'user_username_key';

const toUser = (row: UserRow): UserRecord => ({ id: row.id, email: row.email, username: row.username, passwordHash: row.password_hash });

/** Vi phạm UNIQUE: cột nào trùng (theo tên ràng buộc) → lỗi nghiệp vụ tương ứng. */
function uniqueViolation(err: unknown): EmailTakenError | UsernameTakenError | null {
  const e = err as { code?: string; constraint?: string };
  if (e.code !== UNIQUE_VIOLATION) return null;
  return e.constraint === USERNAME_UNIQUE_CONSTRAINT ? new UsernameTakenError() : new EmailTakenError();
}

export class PgUserRepository implements UserRepository {
  constructor(private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.findOne('email', email);
  }

  async findByUsername(username: string): Promise<UserRecord | null> {
    return this.findOne('username', username);
  }

  async create(email: string, username: string | null, passwordHash: string): Promise<UserRecord> {
    try {
      const r = await this.pool.query<{ id: string }>(
        'INSERT INTO auth."user" (email, username, password_hash) VALUES ($1, $2, $3) RETURNING id', [email, username, passwordHash]);
      return { id: r.rows[0].id, email, username, passwordHash };
    } catch (err) {
      throw uniqueViolation(err) ?? err;
    }
  }

  async setUsername(userId: string, username: string): Promise<void> {
    try {
      await this.pool.query('UPDATE auth."user" SET username = $2, updated_at = now() WHERE id = $1', [userId, username]);
    } catch (err) {
      throw uniqueViolation(err) ?? err;
    }
  }

  /** `column` chỉ nhận hai hằng của lớp này (không bao giờ từ người dùng), nên nối chuỗi tên cột là an toàn. */
  private async findOne(column: 'email' | 'username', value: string): Promise<UserRecord | null> {
    const r = await this.pool.query<UserRow>(
      `SELECT id, email, username, password_hash FROM auth."user" WHERE ${column} = $1`, [value]);
    return r.rows[0] ? toUser(r.rows[0]) : null;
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
    const r = await this.pool.query<{ user_id: string; email: string; username: string | null }>(
      `SELECT s.user_id, u.email, u.username FROM auth.session s JOIN auth."user" u ON u.id = s.user_id
        WHERE s.token_hash = $1 AND s.expires_at > $2`, [tokenHash, now]);
    const row = r.rows[0];
    return row ? { userId: row.user_id, email: row.email, username: row.username } : null;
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
