import { describe, expect, it } from 'vitest';
import { ART } from '../src/data/art';
import { LEVELS } from '../src/data/levels';
import {
  BATTLE_CALLOUTS, ENDING_CONTINUE, ENDING_DIALOGUE, LEVEL_DIALOGUES, LOI_LANG,
  LoiLangPicker, NAMES, PAINTINGS, resolveStoryText,
} from '../src/data/story';
import { SAVE_KEY, SaveStore, STORY_KEYS } from '../src/core/save';
import { DONG_BANG_PINS } from '../src/ui/level-map';

describe('Cốt truyện, Tranh Đông Hồ và Lời làng (V1-STORY-01, 07, 11)', () => {
  it('đổi 1 tên trong bảng NAMES đổi ở mọi chuỗi sử dụng mã giữ chỗ (V1-STORY-01)', () => {
    const custom = { ...NAMES, moc: 'Lâm', lang: 'Tre Xanh', vung2: 'Rừng Sâu' };
    const line1 = resolveStoryText(LEVEL_DIALOGUES[1][0].text, custom);
    expect(line1).toContain('Lâm');
    expect(line1).not.toContain('{moc}');
    const cont = resolveStoryText(ENDING_CONTINUE.title, custom);
    expect(cont).toBe('Còn tiếp: Rừng Sâu');
    const body = resolveStoryText(ENDING_CONTINUE.body, custom);
    expect(body).toContain('Tre Xanh');
    expect(body).toContain('Lâm');
  });

  it('mọi màn 1–4 đều có thoại 2–4 câu, mọi mã giữ chỗ đều giải được', () => {
    for (const L of LEVELS) {
      const lines = LEVEL_DIALOGUES[L.id];
      expect(lines.length, `Màn ${L.id}`).toBeGreaterThanOrEqual(2);
      expect(lines.length, `Màn ${L.id}`).toBeLessThanOrEqual(4);
      for (const l of lines) expect(resolveStoryText(l.text)).not.toMatch(/\{[a-zA-Z0-9_]+\}/);
    }
    for (const l of ENDING_DIALOGUE) expect(resolveStoryText(l.text)).not.toMatch(/\{[a-zA-Z0-9_]+\}/);
    for (const c of Object.values(BATTLE_CALLOUTS)) expect(resolveStoryText(c.text)).not.toMatch(/\{[a-zA-Z0-9_]+\}/);
  });

  it('3 tranh Đông Hồ đều trỏ đúng mục manifest ảnh và có lời đề 2 câu lục bát', () => {
    for (const p of Object.values(PAINTINGS)) {
      expect(ART[p.artId], p.artId).toBeDefined();
      expect(p.couplet).toHaveLength(2);
      expect(resolveStoryText(p.title)).not.toMatch(/\{[a-zA-Z0-9_]+\}/);
    }
  });

  it('ngân sách chữ Vùng 1 ≤ 600 từ (V1-STORY-07) và toàn chiến dịch ≤ 3.000 từ (story.md §6)', () => {
    const r1Chunks: string[] = [
      ...Object.values(PAINTINGS).flatMap((p) => [p.title, ...p.couplet]),
      ...[1, 2, 3, 4].flatMap((id) => LEVEL_DIALOGUES[id]).map((l) => l.text),
      ...ENDING_DIALOGUE.map((l) => l.text),
      ENDING_CONTINUE.title,
      ENDING_CONTINUE.body,
      BATTLE_CALLOUTS.trauIntro.text,
      BATTLE_CALLOUTS.bossPhase2.text,
      ...LOI_LANG,
    ];
    const r1Words = r1Chunks.map((s) => resolveStoryText(s)).join(' ').trim().split(/\s+/).length;
    expect(r1Words).toBeLessThanOrEqual(600);

    const allChunks: string[] = [
      ...Object.values(PAINTINGS).flatMap((p) => [p.title, ...p.couplet]),
      ...Object.values(LEVEL_DIALOGUES).flat().map((l) => l.text),
      ...ENDING_DIALOGUE.map((l) => l.text),
      ENDING_CONTINUE.title,
      ENDING_CONTINUE.body,
      ...Object.values(BATTLE_CALLOUTS).map((c) => c.text),
      ...LOI_LANG,
    ];
    const allWords = allChunks.map((s) => resolveStoryText(s)).join(' ').trim().split(/\s+/).length;
    expect(allWords).toBeLessThanOrEqual(3000);
  });

  it('Lời làng có 8–12 câu và không lặp 2 lần liên tiếp (V1-STORY-11)', () => {
    expect(LOI_LANG.length).toBeGreaterThanOrEqual(8);
    expect(LOI_LANG.length).toBeLessThanOrEqual(12);
    const picker = new LoiLangPicker();
    let prev = '';
    for (let i = 0; i < 50; i++) {
      const cur = picker.next(() => 0); // kể cả RNG luôn trả 0 cũng không được lặp liền trước
      expect(cur).not.toBe(prev);
      prev = cur;
    }
  });
});

describe('Bản đồ chọn màn Đồng bằng và Save v2 painting3 (V1-VIS-08, V1-SAVE-03)', () => {
  it('toạ độ 4 địa danh nằm trong khung bản đồ và manifest có map-dong-bang + 4 ảnh tháp', () => {
    expect(ART['map-dong-bang']).toBeDefined();
    for (const k of ['tower-archer', 'tower-catapult', 'tower-drum', 'tower-forge']) {
      expect(ART[k], k).toBeDefined();
    }
    for (const L of LEVELS.filter((l) => l.region === 1)) {
      const p = DONG_BANG_PINS[L.id];
      expect(p, `Màn ${L.id}`).toBeDefined();
      expect(p.x).toBeGreaterThan(5);
      expect(p.x).toBeLessThan(95);
      expect(p.y).toBeGreaterThan(5);
      expect(p.y).toBeLessThan(95);
    }
  });

  it('save v2 cũ thiếu cờ painting3 vẫn đọc sạch và điền mặc định false', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => { mem.set(k, v); },
    };
    mem.set(SAVE_KEY, JSON.stringify({
      version: 2,
      unlocked: 3,
      stars: { easy: [3, 2, 0, 0], normal: [2, 1, 0, 0], nightmare: [0, 0, 0, 0] },
      storySeen: { intro: true, level1: true, level2: true, level3: false, level4: false, ending: false },
    }));
    const store = new SaveStore(storage);
    expect(STORY_KEYS).toContain('painting3');
    expect(store.data.unlocked).toBe(3);
    expect(store.data.storySeen.intro).toBe(true);
    expect(store.data.storySeen.painting3).toBe(false);
  });
});
