/**
 * Lưu tiến trình (MP-07, MP-08 · V1-SAVE-01..03).
 * v2 = 4 màn × 3 độ khó. Chuyển một chiều v1 → v2, không xoá key v1 (để quay lui được).
 * Không phụ thuộc DOM: kho lưu được truyền vào (localStorage trên trình duyệt, kho giả trong Vitest).
 */
import {
  BLESSING_BY_ID, BONUS_INCENSE_CAP, BlessingId, isBlessingId, sanitizeBlessings, spentIncense,
} from '../data/blessings';
import { DIFFICULTY_ORDER, Difficulty, isDifficulty } from '../data/difficulty';
import type { ReducedSetting } from '../game/effects';

export const SAVE_KEY = 'thu-thanh-lang-tre:save:v2';
export const SAVE_KEY_V1 = 'thu-thanh-lang-tre:save:v1';
export const LEVEL_COUNT = 12;
const MIN_V2_LEVEL_COUNT = 4;
const V1_LEVEL_COUNT = 3;

/** Các đoạn truyện có cờ "đã xem" (V1-SAVE-01). */
export const STORY_KEYS = [
  'intro', 'painting3',
  'level1', 'level2', 'level3', 'level4', 'ending',
  'level5', 'level6', 'level7', 'level8', 'ending2',
  'level9', 'level10', 'level11', 'level12', 'ending3',
] as const;
export type StoryKey = (typeof STORY_KEYS)[number];
export const HINT_KEYS = ['trau', 'boss', 'rain'] as const;
export type HintKey = (typeof HINT_KEYS)[number];
/** Loại quái có thẻ giới thiệu lần đầu (V1-ENM-04); boss có giới thiệu riêng. */
export const ENEMY_CARD_KEYS = ['rat', 'wisp', 'tiger', 'lizard', 'venom', 'boar', 'bear', 'wasp', 'shrimp'] as const;
export type EnemyCardKey = (typeof ENEMY_CARD_KEYS)[number];
export const isEnemyCardKey = (k: string): k is EnemyCardKey => (ENEMY_CARD_KEYS as readonly string[]).includes(k);

export type PerDifficulty<T> = Record<Difficulty, T>;

export interface SaveData {
  version: 2;
  /** số màn đã mở (1..4), tính chung mọi độ khó */
  unlocked: number;
  /** sao tốt nhất [độ khó][màn-1], 0..3 */
  stars: PerDifficulty<number[]>;
  /** độ khó đã chọn; null = chưa từng chọn (V1-DIFF-03) */
  difficulty: Difficulty | null;
  /** Ác mộng đã mở (thắng Màn 4 ở Thường) */
  nightmareUnlocked: boolean;
  muted: boolean;
  /** "Giảm hiệu ứng" (V1-VIS-04): bật / tắt / chưa đặt (chưa đặt → theo prefers-reduced-motion) */
  reducedEffects: ReducedSetting;
  tutorialSeen: boolean;
  storySeen: Record<StoryKey, boolean>;
  hintsSeen: Record<HintKey, boolean>;
  /** đã xem thẻ giới thiệu từng loại quái (V1-ENM-04) */
  enemyCardsSeen: Record<EnemyCardKey, boolean>;
  /** số lần bắt đầu mỗi màn [độ khó][màn-1] (tham số `attempt` analytics) */
  attempts: PerDifficulty<number[]>;
  /** đã gợi ý "Chơi ở Dễ" ở màn nào [màn-1] (V1-GPL-06): mỗi màn chỉ một lần */
  easySuggested: boolean[];
  /** Hương khói thưởng thêm khi chơi lại màn đã thắng (ngoài phần 1 sao = 1 Hương khói) */
  bonusIncense: number;
  /** Các nút đã mở trên Cây Phúc Làng (đổi điểm miễn phí 100%) */
  blessings: BlessingId[];
}

export interface SaveDataV1 {
  unlocked: number;
  stars: number[];
  muted: boolean;
  tutorialSeen: boolean;
}

/** Tập con của Web Storage mà SaveStore cần. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const zeros = (): number[] => new Array<number>(LEVEL_COUNT).fill(0);
const perDiff = <T>(make: () => T): PerDifficulty<T> => ({ easy: make(), normal: make(), nightmare: make() });
const flags = <K extends string>(keys: readonly K[]): Record<K, boolean> =>
  Object.fromEntries(keys.map((k) => [k, false])) as Record<K, boolean>;

export function defaultSave(): SaveData {
  return {
    version: 2,
    unlocked: 1,
    stars: perDiff(zeros),
    difficulty: null,
    nightmareUnlocked: false,
    muted: false,
    reducedEffects: 'unset',
    tutorialSeen: false,
    storySeen: flags(STORY_KEYS),
    hintsSeen: flags(HINT_KEYS),
    enemyCardsSeen: flags(ENEMY_CARD_KEYS),
    attempts: perDiff(zeros),
    easySuggested: new Array<boolean>(LEVEL_COUNT).fill(false),
    bonusIncense: 0,
    blessings: [],
  };
}

/** Tổng Hương khói đã tích luỹ = tổng sao mọi độ khó + Hương khói thưởng chơi lại. */
export function totalIncenseEarned(save: Pick<SaveData, 'stars' | 'bonusIncense'>): number {
  let starsSum = 0;
  for (const k of DIFFICULTY_ORDER) {
    for (const s of save.stars[k]) starsSum += s;
  }
  return starsSum + save.bonusIncense;
}

/** Hương khói còn dư để nâng Cây Phúc Làng. */
export function availableIncense(save: Pick<SaveData, 'stars' | 'bonusIncense' | 'blessings'>): number {
  return Math.max(0, totalIncenseEarned(save) - spentIncense(save.blessings));
}

function isInt(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
}

function isObj(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** Save v1 hợp lệ (đúng luật kiểm của MVP) hoặc null. */
export function validateV1(raw: unknown): SaveDataV1 | null {
  if (!isObj(raw)) return null;
  const o = raw;
  if (!isInt(o.unlocked, 1, V1_LEVEL_COUNT)) return null;
  if (!Array.isArray(o.stars) || o.stars.length !== V1_LEVEL_COUNT || !o.stars.every((s) => isInt(s, 0, 3))) return null;
  if (typeof o.muted !== 'boolean' || typeof o.tutorialSeen !== 'boolean') return null;
  return { unlocked: o.unlocked, stars: [...(o.stars as number[])], muted: o.muted, tutorialSeen: o.tutorialSeen };
}

/** v1 → v2 (V1-SAVE-02): sao v1 [a,b,c] → Thường [a,b,0,c,…]; Gò đình (c ≥ 1) → mở Màn 4. */
export function migrateV1(v1: SaveDataV1): SaveData {
  const d = defaultSave();
  const [a, b, c] = v1.stars;
  d.stars.normal[0] = a;
  d.stars.normal[1] = b;
  d.stars.normal[3] = c;
  d.unlocked = c >= 1 ? 4 : v1.unlocked;
  d.muted = v1.muted;
  d.tutorialSeen = v1.tutorialSeen;
  return d;
}

class Invalid extends Error {}

/**
 * Đọc v2 (V1-SAVE-03): sai cấu trúc hoặc giá trị ngoài miền → null (dùng mặc định);
 * thiếu trường → trường đó nhận mặc định; trường lạ → bỏ qua.
 */
export function validateV2(raw: unknown): SaveData | null {
  if (!isObj(raw) || raw.version !== 2) return null;
  const d = defaultSave();
  try {
    const intArr = (v: unknown, max: number): number[] => {
      if (!Array.isArray(v) || v.length < MIN_V2_LEVEL_COUNT || v.length > LEVEL_COUNT || !v.every((s) => isInt(s, 0, max))) {
        throw new Invalid();
      }
      const out = zeros();
      (v as number[]).forEach((val, i) => { out[i] = val; });
      return out;
    };
    const perDiffArr = (v: unknown, max: number, into: PerDifficulty<number[]>): void => {
      if (v === undefined) return;
      if (!isObj(v)) throw new Invalid();
      for (const k of DIFFICULTY_ORDER) if (v[k] !== undefined) into[k] = intArr(v[k], max);
    };
    const bool = (v: unknown, fallback: boolean): boolean => {
      if (v === undefined) return fallback;
      if (typeof v !== 'boolean') throw new Invalid();
      return v;
    };
    const flagSet = <K extends string>(v: unknown, into: Record<K, boolean>): void => {
      if (v === undefined) return;
      if (!isObj(v)) throw new Invalid();
      for (const k of Object.keys(into) as K[]) into[k] = bool(v[k], into[k]);
    };

    if (raw.unlocked !== undefined) {
      if (!isInt(raw.unlocked, 1, LEVEL_COUNT)) throw new Invalid();
      d.unlocked = raw.unlocked;
    }
    perDiffArr(raw.stars, 3, d.stars);
    perDiffArr(raw.attempts, Number.MAX_SAFE_INTEGER, d.attempts);
    if (raw.difficulty !== undefined && raw.difficulty !== null) {
      if (!isDifficulty(raw.difficulty)) throw new Invalid();
      d.difficulty = raw.difficulty;
    }
    d.nightmareUnlocked = bool(raw.nightmareUnlocked, d.nightmareUnlocked);
    d.muted = bool(raw.muted, d.muted);
    if (raw.reducedEffects !== undefined) {
      if (raw.reducedEffects !== 'on' && raw.reducedEffects !== 'off' && raw.reducedEffects !== 'unset') throw new Invalid();
      d.reducedEffects = raw.reducedEffects;
    }
    d.tutorialSeen = bool(raw.tutorialSeen, d.tutorialSeen);
    flagSet(raw.storySeen, d.storySeen);
    flagSet(raw.hintsSeen, d.hintsSeen);
    flagSet(raw.enemyCardsSeen, d.enemyCardsSeen);
    if (raw.easySuggested !== undefined) {
      const v = raw.easySuggested;
      if (!Array.isArray(v) || v.length < MIN_V2_LEVEL_COUNT || v.length > LEVEL_COUNT || !v.every((b) => typeof b === 'boolean')) {
        throw new Invalid();
      }
      const out = new Array<boolean>(LEVEL_COUNT).fill(false);
      (v as boolean[]).forEach((val, i) => { out[i] = val; });
      d.easySuggested = out;
    }
    if (raw.bonusIncense !== undefined) {
      if (!isInt(raw.bonusIncense, 0, Number.MAX_SAFE_INTEGER)) throw new Invalid();
      d.bonusIncense = Math.min(BONUS_INCENSE_CAP, raw.bonusIncense);
    }
    if (raw.blessings !== undefined) {
      if (!Array.isArray(raw.blessings) || !raw.blessings.every(isBlessingId)) throw new Invalid();
      d.blessings = sanitizeBlessings(raw.blessings, totalIncenseEarned(d));
    }
  } catch (e) {
    if (e instanceof Invalid) return null;
    throw e;
  }
  // Nhất quán: màn đã có sao ở bất kỳ độ khó thì màn kế phải mở.
  for (const k of DIFFICULTY_ORDER) {
    d.stars[k].forEach((s, i) => {
      if (s > 0) d.unlocked = Math.max(d.unlocked, Math.min(LEVEL_COUNT, i + 2));
    });
  }
  return d;
}

function parse(s: string | null): unknown {
  if (s === null) return undefined;
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}

/** Kho lưu mặc định: localStorage nếu truy cập được (iframe bị chặn có thể ném lỗi ngay khi đọc thuộc tính). */
export function browserStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Loại thay đổi báo cho người nghe: tiến trình (màn/sao/cờ), tuỳ chọn, hoặc xoá tiến trình. */
export type SaveChange = 'progress' | 'settings' | 'reset';
export type SaveListener = (change: SaveChange) => void;

export interface WinResult {
  /** màn vừa được mở (nếu có) */
  unlockedLevel: number | null;
  /** vừa mở Ác mộng */
  unlockedNightmare: boolean;
  /** Hương khói vừa nhận được từ trận thắng này */
  incenseGained: number;
}

export class SaveStore {
  data: SaveData;
  /** nguồn của save lúc nạp (để debug/Vitest kiểm) */
  readonly source: 'v2' | 'v1' | 'default';
  private readonly listeners: SaveListener[] = [];

  constructor(private storage: StorageLike | null = browserStorage()) {
    const [data, source] = this.load();
    this.data = data;
    this.source = source;
    if (source === 'v1') this.write();
  }

  /** Đăng ký nghe thay đổi (đồng bộ tài khoản dùng cái này). Không được báo khi `replace`. */
  subscribe(fn: SaveListener): void {
    this.listeners.push(fn);
  }

  /** Thay toàn bộ dữ liệu (kết quả hợp nhất với server) và lưu; KHÔNG báo người nghe để khỏi lặp vòng đồng bộ. */
  replace(data: SaveData): void {
    this.data = data;
    this.write();
  }

  private read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private load(): [SaveData, SaveStore['source']] {
    const v2raw = this.read(SAVE_KEY);
    if (v2raw !== null) {
      const v2 = validateV2(parse(v2raw));
      // có v2 mà hỏng → mặc định, không quay về v1 (V1-SAVE-03)
      return v2 ? [v2, 'v2'] : [defaultSave(), 'default'];
    }
    const v1 = validateV1(parse(this.read(SAVE_KEY_V1)));
    if (v1) return [migrateV1(v1), 'v1'];
    return [defaultSave(), 'default'];
  }

  private write(): void {
    try {
      this.storage?.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* chế độ riêng tư / bị chặn / hết dung lượng: game vẫn chạy (V1-FIX-07) */
    }
  }

  persist(change: SaveChange = 'progress'): void {
    this.write();
    for (const fn of this.listeners) fn(change);
  }

  /** Ghi nhận thắng màn (1-based) ở độ khó d. */
  recordWin(level: number, d: Difficulty, stars: number): WinResult {
    const s = this.data;
    const arr = s.stars[d];
    const prev = arr[level - 1] ?? 0;
    arr[level - 1] = Math.max(prev, stars);
    let incenseGained = Math.max(0, arr[level - 1] - prev);
    // Chơi lại màn đã có sao đủ (hoặc không vượt kỷ lục sao cũ) vẫn thưởng +1 Hương khói khích lệ chơi lại
    if (incenseGained === 0 && stars > 0 && s.bonusIncense < BONUS_INCENSE_CAP) {
      s.bonusIncense++;
      incenseGained = 1;
    }
    const res: WinResult = { unlockedLevel: null, unlockedNightmare: false, incenseGained };
    if (level < LEVEL_COUNT && s.unlocked < level + 1) {
      s.unlocked = level + 1;
      res.unlockedLevel = level + 1;
    }
    if (level >= 4 && d === 'normal' && !s.nightmareUnlocked) {
      s.nightmareUnlocked = true;
      res.unlockedNightmare = true;
    }
    this.persist();
    return res;
  }

  /** Kiểm tra có mở được nút Cây Phúc Làng không. */
  canUnlockBlessing(id: BlessingId): { ok: boolean; reason?: string } {
    const node = BLESSING_BY_ID[id];
    if (!node) return { ok: false, reason: 'Không tồn tại nút phúc lành' };
    if (this.data.blessings.includes(id)) return { ok: false, reason: 'Đã mở phúc lành này' };
    if (node.requires && !this.data.blessings.includes(node.requires)) {
      return { ok: false, reason: `Cần mở "${BLESSING_BY_ID[node.requires].name}" trước` };
    }
    if (availableIncense(this.data) < node.cost) {
      return { ok: false, reason: `Cần ${node.cost} Hương khói` };
    }
    return { ok: true };
  }

  /** Mở 1 nút trên Cây Phúc Làng bằng Hương khói. */
  unlockBlessing(id: BlessingId): boolean {
    if (!this.canUnlockBlessing(id).ok) return false;
    this.data.blessings = sanitizeBlessings([...this.data.blessings, id], totalIncenseEarned(this.data));
    this.persist();
    return true;
  }

  /** Đổi điểm miễn phí 100%: hoàn trả toàn bộ Hương khói đã cộng trên Cây Phúc Làng. */
  resetBlessings(): void {
    if (!this.data.blessings.length) return;
    this.data.blessings = [];
    this.persist();
  }

  debugAddIncense(n: number): void {
    this.data.bonusIncense = Math.max(0, Math.min(BONUS_INCENSE_CAP, this.data.bonusIncense + n));
    this.persist();
  }

  /** Đếm một lần bắt đầu màn; trả về số lần (1-based). */
  recordAttempt(level: number, d: Difficulty): number {
    const arr = this.data.attempts[d];
    arr[level - 1] = Math.min(Number.MAX_SAFE_INTEGER, arr[level - 1] + 1);
    this.persist();
    return arr[level - 1];
  }

  /** Đánh dấu đã gợi ý "Chơi ở Dễ" cho màn (1-based). */
  markEasySuggested(level: number): void {
    this.data.easySuggested[level - 1] = true;
    this.persist();
  }

  setDifficulty(d: Difficulty): void {
    this.data.difficulty = d;
    this.persist('settings');
  }

  setMuted(m: boolean): void {
    this.data.muted = m;
    this.persist('settings');
  }

  setReducedEffects(v: ReducedSetting): void {
    this.data.reducedEffects = v;
    this.persist('settings');
  }

  setTutorialSeen(): void {
    this.data.tutorialSeen = true;
    this.persist();
  }

  setStorySeen(k: StoryKey): void {
    this.data.storySeen[k] = true;
    this.persist();
  }

  setHintSeen(k: HintKey): void {
    this.data.hintsSeen[k] = true;
    this.persist();
  }

  setEnemyCardSeen(k: EnemyCardKey): void {
    this.data.enemyCardsSeen[k] = true;
    this.persist();
  }

  /** Debug: đặt lại mọi cờ "đã xem" (hướng dẫn, truyện, gợi ý, thẻ quái). */
  resetSeenFlags(): void {
    const d = defaultSave();
    this.data.tutorialSeen = false;
    this.data.storySeen = d.storySeen;
    this.data.hintsSeen = d.hintsSeen;
    this.data.enemyCardsSeen = d.enemyCardsSeen;
    this.data.easySuggested = d.easySuggested;
    this.persist();
  }

  unlockAll(): void {
    this.data.unlocked = LEVEL_COUNT;
    this.persist();
  }

  unlockNightmare(): void {
    this.data.nightmareUnlocked = true;
    this.persist();
  }

  /** Xoá tiến trình (MP-09): giữ tắt tiếng và "Giảm hiệu ứng" vì đó là thiết lập, không phải tiến trình. */
  reset(): void {
    this.data = { ...defaultSave(), muted: this.data.muted, reducedEffects: this.data.reducedEffects };
    this.persist('reset');
  }
}
