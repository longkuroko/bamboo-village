import { SaveData, validateV2 } from '../../../src/core/save';
import { PROGRESS_SCHEMA_VERSION } from '../../../src/core/progress-merge';
import { HttpError } from '../http/body';
import type { PutRequest } from './progress-service';

const MAX_EPOCH = 1_000_000_000;

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

export function parseEpoch(raw: unknown): number {
  if (typeof raw !== 'number' || !Number.isInteger(raw) || raw < 0 || raw > MAX_EPOCH) throw new HttpError(422, 'invalid_epoch');
  return raw;
}

/** Kiểm body PUT /progress: sai cấu trúc → 422 (không đoán sửa). Trường lạ bị bỏ qua. */
export function parsePutBody(raw: unknown): PutRequest {
  if (!isRecord(raw)) throw new HttpError(422, 'invalid_body');
  if (raw.schemaVersion !== PROGRESS_SCHEMA_VERSION) throw new HttpError(409, 'schema_unsupported');
  const epoch = parseEpoch(raw.epoch);
  if (typeof raw.settingsDirty !== 'boolean') throw new HttpError(422, 'invalid_body');
  const data: SaveData | null = validateV2(raw.data);
  if (!data) throw new HttpError(422, 'invalid_progress');
  return { epoch, settingsDirty: raw.settingsDirty, data };
}

export function parseResetBody(raw: unknown): number {
  if (!isRecord(raw)) throw new HttpError(422, 'invalid_body');
  return parseEpoch(raw.epoch);
}
