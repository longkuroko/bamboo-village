/**
 * Hợp nhất tiến trình giữa các nơi lưu (máy này, server) — hàm thuần, KHÔNG phụ thuộc DOM/mạng.
 * Dùng CHUNG cho client (src) và server (server/), có test ở tests/progress-merge.test.ts.
 *
 * Luật (database.md §10, accounts.md §6.2):
 *  - Phần đơn điệu: màn đã mở, sao, số lần thử → max từng phần tử; mọi cờ "đã xem"/"đã mở" → OR.
 *  - Tuỳ chọn (độ khó, tắt tiếng, giảm hiệu ứng): chỉ đổi khi bên gửi nói "tuỳ chọn của tôi là mới nhất".
 *  - Sau khi gộp chạy lại luật nhất quán của validateV2 (màn có sao ⇒ màn kế đã mở).
 */
import { BONUS_INCENSE_CAP, sanitizeBlessings } from '../data/blessings';
import { DIFFICULTY_ORDER } from '../data/difficulty';
import { SaveData, defaultSave, totalIncenseEarned, validateV2 } from './save';

/** Số lần thử tối đa chấp nhận (chặn số rác phình dữ liệu). */
export const ATTEMPTS_CAP = 1_000_000;
/** Trần kích thước một lần gửi tiến trình (byte, theo database.md §7.3). */
export const MAX_PROGRESS_BODY_BYTES = 8192;

/** Phiên bản định dạng lưu trên server (khớp SaveData.version). */
export const PROGRESS_SCHEMA_VERSION = 2;

/** Phần tuỳ chọn của người chơi (mới nhất thắng). */
export interface ProgressSettings {
  difficulty: SaveData['difficulty'];
  muted: boolean;
  reducedEffects: SaveData['reducedEffects'];
}

/** Phần đơn điệu (max/OR). */
export type ProgressCore = Omit<SaveData, 'version' | keyof ProgressSettings>;

export function splitSave(save: SaveData): { progress: ProgressCore; settings: ProgressSettings } {
  const { version: _version, difficulty, muted, reducedEffects, ...progress } = save;
  return { progress: structuredClone(progress), settings: { difficulty, muted, reducedEffects } };
}

/** Ghép lại và kiểm bằng validateV2; null nếu dữ liệu lưu hỏng. */
export function joinSave(progress: unknown, settings: unknown): SaveData | null {
  if (!isRecord(progress) || !isRecord(settings)) return null;
  return validateV2({ ...progress, ...settings, version: 2 });
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

const maxArr = (a: number[], b: number[], cap: number): number[] => a.map((v, i) => Math.min(cap, Math.max(v, b[i] ?? 0)));
const orArr = (a: boolean[], b: boolean[]): boolean[] => a.map((v, i) => v || (b[i] ?? false));
function orFlags<K extends string>(a: Record<K, boolean>, b: Record<K, boolean>): Record<K, boolean> {
  const out = { ...a };
  for (const k of Object.keys(a) as K[]) out[k] = a[k] || b[k];
  return out;
}

export interface MergeOptions {
  /** true: tuỳ chọn của `incoming` thắng (người chơi vừa đổi tuỳ chọn ở nơi gửi); false: giữ tuỳ chọn của `base`. */
  settingsFromIncoming: boolean;
}

/** Gộp `incoming` vào `base`; không bao giờ làm giảm sao/màn mở/cờ. Không sửa đối số. */
export function mergeSaves(base: SaveData, incoming: SaveData, opts: MergeOptions): SaveData {
  const out = defaultSave();
  out.unlocked = Math.max(base.unlocked, incoming.unlocked);
  for (const d of DIFFICULTY_ORDER) {
    out.stars[d] = maxArr(base.stars[d], incoming.stars[d], 3);
    out.attempts[d] = maxArr(base.attempts[d], incoming.attempts[d], ATTEMPTS_CAP);
  }
  out.nightmareUnlocked = base.nightmareUnlocked || incoming.nightmareUnlocked;
  out.tutorialSeen = base.tutorialSeen || incoming.tutorialSeen;
  out.storySeen = orFlags(base.storySeen, incoming.storySeen);
  out.hintsSeen = orFlags(base.hintsSeen, incoming.hintsSeen);
  out.enemyCardsSeen = orFlags(base.enemyCardsSeen, incoming.enemyCardsSeen);
  out.easySuggested = orArr(base.easySuggested, incoming.easySuggested);
  out.bonusIncense = Math.min(BONUS_INCENSE_CAP, Math.max(base.bonusIncense, incoming.bonusIncense));
  out.blessings = sanitizeBlessings([...base.blessings, ...incoming.blessings], totalIncenseEarned(out));
  out.jadeShards = [...new Set([...base.jadeShards, ...incoming.jadeShards])].sort((a, b) => a - b);
  out.pendingJadeShards = [...new Set(base.pendingJadeShards)]
    .filter((id) => out.jadeShards.includes(id))
    .sort((a, b) => a - b);
  out.secretUnlocked = base.secretUnlocked || incoming.secretUnlocked;
  out.secretCleared = base.secretCleared || incoming.secretCleared;
  out.secretTrueEnding = base.secretTrueEnding || incoming.secretTrueEnding;

  const pref = opts.settingsFromIncoming ? incoming : base;
  const other = opts.settingsFromIncoming ? base : incoming;
  // "chưa đặt" (null / 'unset') không được xoá một lựa chọn đã có ở bên kia.
  out.difficulty = pref.difficulty ?? other.difficulty;
  out.reducedEffects = pref.reducedEffects !== 'unset' ? pref.reducedEffects : other.reducedEffects;
  out.muted = opts.settingsFromIncoming ? incoming.muted : base.muted;

  // Nhất quán + clamp: chạy lại luật kiểm của validateV2 (không bao giờ null với đầu vào đã hợp lệ).
  return validateV2(out) ?? out;
}

/** Hai save bằng nhau về nội dung (để khỏi gửi lên server khi không có gì mới). */
export function saveEquals(a: SaveData, b: SaveData): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
