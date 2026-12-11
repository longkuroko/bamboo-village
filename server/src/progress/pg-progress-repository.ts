import type { Pool } from 'pg';
import type { ProgressMutation, ProgressRepository, ProgressRow } from './progress-repository';

interface Row {
  epoch: number;
  rev: number;
  progress: unknown;
  settings: unknown;
  updated_at: Date;
}

const toRow = (r: Row): ProgressRow => ({ epoch: r.epoch, rev: r.rev, progress: r.progress, settings: r.settings, updatedAt: r.updated_at });

export class PgProgressRepository implements ProgressRepository {
  constructor(private readonly pool: Pool) {}

  async find(userId: string): Promise<ProgressRow | null> {
    const r = await this.pool.query<Row>(
      'SELECT epoch, rev, progress, settings, updated_at FROM app.player_progress WHERE user_id = $1', [userId]);
    return r.rows[0] ? toRow(r.rows[0]) : null;
  }

  async update<T>(userId: string, mutate: (current: ProgressRow) => ProgressMutation<T>): Promise<T> {
    const client = await this.pool.connect();
    let broken: Error | undefined;
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO app.player_progress (user_id, progress, settings) VALUES ($1, '{}'::jsonb, '{}'::jsonb)
         ON CONFLICT (user_id) DO NOTHING`, [userId]);
      const cur = await client.query<Row>(
        'SELECT epoch, rev, progress, settings, updated_at FROM app.player_progress WHERE user_id = $1 FOR UPDATE', [userId]);
      const { write, result } = mutate(toRow(cur.rows[0]));
      if (write) {
        await client.query(
          `UPDATE app.player_progress SET
             epoch = $2, rev = rev + 1, progress = $3::jsonb, settings = $4::jsonb,
             settings_updated_at = CASE WHEN $5::boolean THEN now() ELSE settings_updated_at END,
             prev_progress = CASE WHEN $6::boolean THEN $7::jsonb ELSE prev_progress END,
             prev_at = CASE WHEN $6::boolean THEN now() ELSE prev_at END,
             updated_at = now()
           WHERE user_id = $1`,
          [userId, write.epoch, JSON.stringify(write.progress), JSON.stringify(write.settings), write.settingsChanged,
            write.prevProgress !== undefined, write.prevProgress === undefined ? null : JSON.stringify(write.prevProgress)]);
      }
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK').catch((rollbackErr: Error) => {
        broken = rollbackErr; // kết nối có thể hỏng: pool phải bỏ nó thay vì tái dùng
      });
      throw err;
    } finally {
      client.release(broken);
    }
  }
}
