/** Lưu tiến trình vào localStorage (MP-07, MP-08). */
export const SAVE_KEY = 'thu-thanh-lang-tre:save:v1';
export const LEVEL_COUNT = 3;

export interface SaveData {
  /** số màn đã mở (1..3) */
  unlocked: number;
  /** sao tốt nhất mỗi màn */
  stars: number[];
  muted: boolean;
  tutorialSeen: boolean;
}

export function defaultSave(): SaveData {
  return { unlocked: 1, stars: [0, 0, 0], muted: false, tutorialSeen: false };
}

function isInt(v: unknown, min: number, max: number): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
}

function validate(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (!isInt(o.unlocked, 1, LEVEL_COUNT)) return null;
  if (!Array.isArray(o.stars) || o.stars.length !== LEVEL_COUNT || !o.stars.every((s) => isInt(s, 0, 3))) return null;
  if (typeof o.muted !== 'boolean' || typeof o.tutorialSeen !== 'boolean') return null;
  return { unlocked: o.unlocked, stars: [...(o.stars as number[])], muted: o.muted, tutorialSeen: o.tutorialSeen };
}

export class SaveStore {
  data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      const s = window.localStorage.getItem(SAVE_KEY);
      if (s === null) return defaultSave();
      const v = validate(JSON.parse(s));
      return v ?? defaultSave();
    } catch {
      return defaultSave();
    }
  }

  persist(): void {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* chế độ riêng tư / hết dung lượng: bỏ qua */
    }
  }

  /** Ghi nhận thắng màn (1-based). Trả về true nếu vừa mở màn mới. */
  recordWin(level: number, stars: number): boolean {
    const d = this.data;
    d.stars[level - 1] = Math.max(d.stars[level - 1], stars);
    let unlockedNew = false;
    if (level < LEVEL_COUNT && d.unlocked < level + 1) {
      d.unlocked = level + 1;
      unlockedNew = true;
    }
    this.persist();
    return unlockedNew;
  }

  setMuted(m: boolean): void {
    this.data.muted = m;
    this.persist();
  }

  setTutorialSeen(): void {
    this.data.tutorialSeen = true;
    this.persist();
  }

  unlockAll(): void {
    this.data.unlocked = LEVEL_COUNT;
    this.persist();
  }

  /** Xoá tiến trình (giữ lựa chọn tắt tiếng vì đó là thiết lập, không phải tiến trình). */
  reset(): void {
    this.data = { ...defaultSave(), muted: this.data.muted };
    this.persist();
  }
}
