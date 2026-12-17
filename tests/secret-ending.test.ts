import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/core/progress-merge';
import { SAVE_KEY, SaveStore, StorageLike, defaultSave, validateV2 } from '../src/core/save';
import { TRUE_ENDING_VERSE, VICTORY_VERSE } from '../src/ui/secret-ending-text';
import { REVEAL_SEC, guardianPose } from '../src/ui/tulinh-timeline';

const makeMem = (): StorageLike => {
  const mem = new Map<string, string>();
  return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
};

const syllables = (line: string): number => line.replace(/[,.;!?]/g, '').trim().split(/\s+/).length;

describe('Secret level clear tracking and ending scene data', () => {
  it('recordSecretClear reports first-time milestones once and persists them', () => {
    const storage = makeMem();
    const st = new SaveStore(storage);
    expect(st.data.secretCleared).toBe(false);
    expect(st.data.secretTrueEnding).toBe(false);

    expect(st.recordSecretClear(false)).toEqual({ firstClear: true, firstTrueEnding: false });
    expect(st.data.secretCleared).toBe(true);
    expect(st.data.secretTrueEnding).toBe(false);
    expect(st.data.secretUnlocked).toBe(true);

    // A later plain win is not a new milestone
    expect(st.recordSecretClear(false)).toEqual({ firstClear: false, firstTrueEnding: false });
    // The true ending is a milestone of its own, even after an earlier plain clear
    expect(st.recordSecretClear(true)).toEqual({ firstClear: false, firstTrueEnding: true });
    expect(st.recordSecretClear(true)).toEqual({ firstClear: false, firstTrueEnding: false });

    const parsed = validateV2(JSON.parse(storage.getItem(SAVE_KEY)!));
    expect(parsed?.secretCleared).toBe(true);
    expect(parsed?.secretTrueEnding).toBe(true);
  });

  it('a true ending implies a clear and an unlocked gate when loading, and old saves default to false', () => {
    const old = JSON.parse(JSON.stringify(defaultSave())) as Record<string, unknown>;
    delete old.secretCleared;
    delete old.secretTrueEnding;
    const loaded = validateV2(old);
    expect(loaded?.secretCleared).toBe(false);
    expect(loaded?.secretTrueEnding).toBe(false);

    const odd = { ...JSON.parse(JSON.stringify(defaultSave())), secretTrueEnding: true } as Record<string, unknown>;
    const fixed = validateV2(odd);
    expect(fixed?.secretCleared).toBe(true);
    expect(fixed?.secretUnlocked).toBe(true);
  });

  it('mergeSaves keeps a clear or true ending from either side', () => {
    const a = defaultSave();
    const b = defaultSave();
    b.secretCleared = true;
    b.secretTrueEnding = true;
    const merged = mergeSaves(a, b, { settingsFromIncoming: false });
    expect(merged.secretCleared).toBe(true);
    expect(merged.secretTrueEnding).toBe(true);
    const reverse = mergeSaves(b, a, { settingsFromIncoming: false });
    expect(reverse.secretCleared).toBe(true);
    expect(reverse.secretTrueEnding).toBe(true);
  });

  it('both verses are lục bát: lines alternate 6 and 8 syllables', () => {
    for (const verse of [VICTORY_VERSE, TRUE_ENDING_VERSE]) {
      expect(verse).toHaveLength(4);
      verse.forEach((line, i) => expect(syllables(line)).toBe(i % 2 === 0 ? 6 : 8));
    }
  });
});

describe('Tứ Linh painting reveal timeline', () => {
  it('guardians enter one after another and all rest at their painting slots by the end', () => {
    expect(guardianPose('kimQuy', 0)).toBeNull();
    expect(guardianPose('kimQuy', 1.5)).not.toBeNull();
    expect(guardianPose('rongThan', 1.5)).toBeNull();
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as const) {
      const p = guardianPose(id, REVEAL_SEC)!;
      expect(p.u).toBe(1);
      expect(p.scale).toBeCloseTo(1, 5);
      expect(p.alpha).toBe(1);
    }
  });
});
