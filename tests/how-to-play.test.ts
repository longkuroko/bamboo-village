import { describe, expect, it } from 'vitest';
import { GAME, SKILL_MO, SKILL_TRAU } from '../src/data/config';
import { ENEMIES } from '../src/data/enemies';
import { HOWTO_ENEMY_ORDER, HOWTO_HOTKEYS, buildHowToPlay } from '../src/data/how-to-play';
import { PIT, SPIKE, TOWERS, WALL, isBuildEnabled } from '../src/data/towers';

const sections = buildHowToPlay();
const byId = (id: string) => sections.find((s) => s.id === id)!;
const textOf = (id: string): string => byId(id).entries.map((e) => `${e.label ?? ''} ${e.text}`).join(' ');

describe('Nội dung Cách chơi', () => {
  it('có đủ các mục theo yêu cầu, id không trùng', () => {
    expect(sections.map((s) => s.id)).toEqual(['goal', 'bamboo', 'build', 'wall', 'towers', 'enemies', 'skills', 'stars', 'keys']);
    expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length);
  });

  it('mỗi mục có tiêu đề và nội dung không rỗng', () => {
    for (const s of sections) {
      expect(s.title.trim().length).toBeGreaterThan(0);
      expect(s.entries.length).toBeGreaterThan(0);
      for (const e of s.entries) expect(e.text.trim().length).toBeGreaterThan(0);
    }
  });

  it('mục tháp và bẫy nhắc đủ tên và giá lấy từ dữ liệu', () => {
    const text = textOf('towers');
    for (const t of Object.values(TOWERS).filter((x) => isBuildEnabled(x.kind))) {
      expect(text).toContain(t.name);
      expect(text).toContain(`${t.cost} tre`);
    }
    for (const b of [SPIKE, PIT, WALL]) expect(text).toContain(b.name);
  });

  it('mục quái nhắc đủ mọi loại quái theo tên trong dữ liệu, mỗi loại có mẹo', () => {
    expect(new Set(HOWTO_ENEMY_ORDER)).toEqual(new Set(Object.keys(ENEMIES)));
    const entries = byId('enemies').entries;
    for (const k of HOWTO_ENEMY_ORDER) {
      const e = entries.find((x) => x.label === ENEMIES[k].name);
      expect(e, ENEMIES[k].name).toBeDefined();
      expect(e!.text.length).toBeGreaterThan(30);
    }
  });

  it('số liệu đình, sao, kỹ năng khớp cấu hình', () => {
    expect(textOf('goal')).toContain(`${GAME.shrineHp} máu`);
    expect(textOf('stars')).toContain(`${GAME.stars.three} máu`);
    expect(textOf('skills')).toContain(`${SKILL_MO.cooldownSec} giây`);
    expect(textOf('skills')).toContain(SKILL_TRAU.name);
    expect(textOf('keys')).toContain(SKILL_TRAU.key.toUpperCase());
  });

  it('có nhãn +N ô / −N ô và Esc trong phím tắt', () => {
    expect(textOf('wall')).toContain('+N ô');
    expect(textOf('wall')).toContain('−N ô');
    expect(HOWTO_HOTKEYS.some((k) => k.key === 'Esc')).toBe(true);
  });
});
