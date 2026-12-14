import { describe, expect, it } from 'vitest';
import {
  ATTEMPTS_CAP, joinSave, mergeSaves, saveEquals, splitSave,
} from '../src/core/progress-merge';
import { LEVEL_COUNT, SaveData, defaultSave, validateV2 } from '../src/core/save';

const pad = (a: number[]): number[] => [...a, ...new Array<number>(LEVEL_COUNT - a.length).fill(0)];

function save(patch: Partial<SaveData> = {}): SaveData {
  return { ...defaultSave(), ...patch };
}

describe('mergeSaves — phần đơn điệu (T1, T2, T6)', () => {
  it('T1: sao và màn mở lấy max từng phần tử, không bao giờ giảm', () => {
    const a = save({ unlocked: 3 });
    a.stars.normal = pad([3, 1, 0, 0]);
    const b = save({ unlocked: 2 });
    b.stars.normal = pad([1, 3, 2, 0]);
    const m = mergeSaves(a, b, { settingsFromIncoming: false });
    expect(m.stars.normal).toEqual(pad([3, 3, 2, 0]));
    expect(m.unlocked).toBe(4); // 2 sao ở màn 3 ⇒ màn 4 mở (nhất quán)
    // gộp theo chiều ngược lại cho cùng kết quả (giao hoán)
    const m2 = mergeSaves(b, a, { settingsFromIncoming: false });
    expect(m2.stars).toEqual(m.stars);
    expect(m2.unlocked).toBe(m.unlocked);
  });

  it('T2: cờ OR — gửi lại trạng thái cũ (false) không tắt cờ đã bật', () => {
    const a = save({ tutorialSeen: true });
    const b = save();
    b.storySeen.intro = true;
    b.enemyCardsSeen.rat = true;
    b.easySuggested[1] = true;
    const m = mergeSaves(a, b, { settingsFromIncoming: false });
    expect(m.tutorialSeen).toBe(true);
    expect(m.storySeen.intro).toBe(true);
    expect(m.enemyCardsSeen.rat).toBe(true);
    expect(m.easySuggested[1]).toBe(true);
    const again = mergeSaves(m, save(), { settingsFromIncoming: true });
    expect(again.tutorialSeen).toBe(true);
    expect(again.storySeen.intro).toBe(true);
  });

  it('Ác mộng đã mở không bị tắt', () => {
    const m = mergeSaves(save({ nightmareUnlocked: true }), save(), { settingsFromIncoming: true });
    expect(m.nightmareUnlocked).toBe(true);
  });

  it('T6: gộp cùng một save hai lần không đếm đôi attempts và không đổi kết quả', () => {
    const a = save();
    a.attempts.normal = pad([5, 2, 0, 0]);
    const b = save();
    b.attempts.normal = pad([5, 2, 0, 0]);
    const once = mergeSaves(a, b, { settingsFromIncoming: false });
    const twice = mergeSaves(once, b, { settingsFromIncoming: false });
    expect(once.attempts.normal).toEqual(pad([5, 2, 0, 0]));
    expect(saveEquals(once, twice)).toBe(true);
  });

  it('attempts bị kẹp ở ATTEMPTS_CAP', () => {
    const a = save();
    a.attempts.easy[0] = Number.MAX_SAFE_INTEGER;
    const m = mergeSaves(save(), a, { settingsFromIncoming: false });
    expect(m.attempts.easy[0]).toBe(ATTEMPTS_CAP);
  });

  it('nhất quán: màn có sao ⇒ màn kế đã mở', () => {
    const a = save();
    a.stars.easy = pad([0, 2, 0, 0]);
    const m = mergeSaves(save(), a, { settingsFromIncoming: false });
    expect(m.unlocked).toBeGreaterThanOrEqual(3);
  });

  it('không sửa đối số', () => {
    const a = save();
    const b = save({ unlocked: 4 });
    const snapA = JSON.stringify(a);
    const snapB = JSON.stringify(b);
    mergeSaves(a, b, { settingsFromIncoming: true });
    expect(JSON.stringify(a)).toBe(snapA);
    expect(JSON.stringify(b)).toBe(snapB);
  });
});

describe('mergeSaves — tuỳ chọn (T3)', () => {
  it('T3: settingsFromIncoming=false giữ tuỳ chọn của base (máy kia không đè)', () => {
    const server = save({ muted: true, difficulty: 'easy' });
    const other = save({ muted: false, difficulty: 'nightmare' });
    const m = mergeSaves(server, other, { settingsFromIncoming: false });
    expect(m.muted).toBe(true);
    expect(m.difficulty).toBe('easy');
  });

  it('settingsFromIncoming=true: tuỳ chọn của bên gửi thắng', () => {
    const server = save({ muted: false, difficulty: 'easy', reducedEffects: 'off' });
    const mine = save({ muted: true, difficulty: 'normal', reducedEffects: 'on' });
    const m = mergeSaves(server, mine, { settingsFromIncoming: true });
    expect(m.muted).toBe(true);
    expect(m.difficulty).toBe('normal');
    expect(m.reducedEffects).toBe('on');
  });

  it('"chưa đặt" của bên gửi không xoá lựa chọn đã có trên server', () => {
    const server = save({ difficulty: 'easy', reducedEffects: 'on' });
    const mine = save({ muted: true });
    const m = mergeSaves(server, mine, { settingsFromIncoming: true });
    expect(m.difficulty).toBe('easy');
    expect(m.reducedEffects).toBe('on');
    expect(m.muted).toBe(true);
  });
});

describe('splitSave / joinSave', () => {
  it('tách rồi ghép lại ra đúng save', () => {
    const s = save({ unlocked: 3, muted: true, difficulty: 'normal' });
    s.stars.normal = pad([3, 2, 0, 0]);
    const { progress, settings } = splitSave(s);
    expect(Object.keys(progress)).not.toContain('muted');
    expect(Object.keys(settings).sort()).toEqual(['difficulty', 'muted', 'reducedEffects']);
    expect(joinSave(progress, settings)).toEqual(validateV2(s));
  });

  it('dữ liệu hỏng → null', () => {
    expect(joinSave(null, {})).toBeNull();
    expect(joinSave({ unlocked: 99 }, {})).toBeNull();
    expect(joinSave([], {})).toBeNull();
  });

  it('kích thước một save mặc định nhỏ hơn nhiều so với trần 8 KB', () => {
    const { progress } = splitSave(defaultSave());
    expect(JSON.stringify(progress).length).toBeLessThan(2000);
  });
});

describe('validateV2 như cổng vào của server (T7)', () => {
  const bad: [string, unknown][] = [
    ['mảng sao sai độ dài', { version: 2, stars: { easy: [1, 2] } }],
    ['số ngoài miền', { version: 2, stars: { normal: [4, 0, 0, 0] } }],
    ['unlocked ngoài miền', { version: 2, unlocked: LEVEL_COUNT + 1 }],
    ['kiểu sai', { version: 2, muted: 'yes' }],
    ['không phải object', 'abc'],
    ['sai version', { version: 3 }],
  ];
  it.each(bad)('%s → bị từ chối', (_name, raw) => {
    expect(validateV2(raw)).toBeNull();
  });
  it('trường lạ bị bỏ qua, không lọt vào kết quả', () => {
    const v = validateV2({ version: 2, hack: { a: 1 } });
    expect(v).not.toBeNull();
    expect(Object.keys(v as object)).not.toContain('hack');
  });
});
