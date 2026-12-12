import {
  PROGRESS_SCHEMA_VERSION, joinSave, mergeSaves, splitSave,
} from '../../../src/core/progress-merge';
import { SaveData, defaultSave } from '../../../src/core/save';
import type { ProgressRepository, ProgressRow } from './progress-repository';

/** Ảnh chụp tiến trình trả cho client. `data` null = người này chưa từng lưu gì lên server. */
export interface ProgressSnapshot {
  schemaVersion: number;
  epoch: number;
  rev: number;
  data: SaveData | null;
  updatedAt: string | null;
}

export interface PutRequest {
  epoch: number;
  /** người chơi vừa đổi tuỳ chọn ở máy gửi → tuỳ chọn của họ thắng */
  settingsDirty: boolean;
  data: SaveData;
}

export type ProgressOutcome =
  | { kind: 'ok'; snapshot: ProgressSnapshot }
  /** `epoch` client gửi lỗi thời (nơi khác đã xoá tiến trình): trả bản server, client bỏ dữ liệu cục bộ */
  | { kind: 'stale_epoch'; snapshot: ProgressSnapshot };

/** Dòng tiến trình trong DB không qua được kiểm tra (hỏng/luật đổi): báo lỗi chứ không âm thầm ghi đè bằng bản mặc định. */
export class CorruptProgressError extends Error {}

const isBlank = (v: unknown): boolean => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0;

function dataOf(row: ProgressRow): SaveData {
  const data = joinSave(row.progress, row.settings);
  if (data) return data;
  if (isBlank(row.progress) && isBlank(row.settings)) return defaultSave(); // dòng vừa được tạo, chưa có gì
  throw new CorruptProgressError('dòng tiến trình trong DB không hợp lệ');
}

function snapshotOf(row: ProgressRow, data: SaveData, rev = row.rev): ProgressSnapshot {
  return { schemaVersion: PROGRESS_SCHEMA_VERSION, epoch: row.epoch, rev, data, updatedAt: row.updatedAt.toISOString() };
}

export class ProgressService {
  constructor(private readonly repo: ProgressRepository) {}

  async get(userId: string): Promise<ProgressSnapshot> {
    const row = await this.repo.find(userId);
    if (!row) return { schemaVersion: PROGRESS_SCHEMA_VERSION, epoch: 0, rev: 0, data: null, updatedAt: null };
    return snapshotOf(row, dataOf(row));
  }

  /** Hợp nhất `req.data` vào bản trên server (database.md §10) và ghi; trả bản đã hợp nhất. */
  put(userId: string, req: PutRequest): Promise<ProgressOutcome> {
    return this.repo.update<ProgressOutcome>(userId, (cur) => {
      if (cur.epoch !== req.epoch) return { write: null, result: { kind: 'stale_epoch', snapshot: snapshotOf(cur, dataOf(cur)) } };
      const merged = mergeSaves(dataOf(cur), req.data, { settingsFromIncoming: req.settingsDirty });
      const { progress, settings } = splitSave(merged);
      return {
        write: { epoch: cur.epoch, progress, settings, settingsChanged: req.settingsDirty },
        result: { kind: 'ok', snapshot: snapshotOf(cur, merged, cur.rev + 1) },
      };
    });
  }

  /** "Xoá tiến trình": tăng epoch, đưa phần tiến trình về mặc định (giữ tuỳ chọn), lưu 1 bản trước để hoàn tác thủ công. */
  reset(userId: string, epoch: number): Promise<ProgressOutcome> {
    return this.repo.update<ProgressOutcome>(userId, (cur) => {
      if (cur.epoch !== epoch) return { write: null, result: { kind: 'stale_epoch', snapshot: snapshotOf(cur, dataOf(cur)) } };
      const kept = splitSave(dataOf(cur)).settings;
      const fresh = splitSave(defaultSave()).progress;
      const next: ProgressRow = { ...cur, epoch: cur.epoch + 1, progress: fresh, settings: kept };
      const data = joinSave(fresh, kept) ?? defaultSave();
      return {
        write: { epoch: next.epoch, progress: fresh, settings: kept, settingsChanged: false, prevProgress: cur.progress },
        result: { kind: 'ok', snapshot: snapshotOf(next, data, cur.rev + 1) },
      };
    });
  }
}
