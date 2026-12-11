import { describe, expect, it } from 'vitest';
import { INITIAL_SCREEN, activateScreen } from '../src/ui/screen-switch';

/** Phần tử giả chỉ có classList.toggle — dự án không dùng môi trường DOM (vitest chạy `node`). */
function fakeScreen(): { classes: Set<string>; classList: { toggle(t: string, f?: boolean): boolean } } {
  const classes = new Set<string>();
  return {
    classes,
    classList: {
      toggle(t, f) {
        const on = f ?? !classes.has(t);
        if (on) classes.add(t); else classes.delete(t);
        return on;
      },
    },
  };
}

describe('chọn màn hình đang hiển thị', () => {
  it('khởi động: màn menu active, các màn khác không (lỗi fb88685: không màn nào active → màn đen)', () => {
    const screens = { menu: fakeScreen(), levels: fakeScreen(), game: fakeScreen() };
    activateScreen(screens, INITIAL_SCREEN);
    expect(INITIAL_SCREEN).toBe('menu');
    expect(screens.menu.classes.has('active')).toBe(true);
    expect(screens.levels.classes.has('active')).toBe(false);
    expect(screens.game.classes.has('active')).toBe(false);
  });

  it('chuyển màn: luôn đúng một màn active', () => {
    const screens = { menu: fakeScreen(), levels: fakeScreen(), game: fakeScreen() };
    activateScreen(screens, 'menu');
    activateScreen(screens, 'game');
    const active = Object.values(screens).filter((s) => s.classes.has('active'));
    expect(active).toEqual([screens.game]);
  });
});

describe('kiểm tra tĩnh main.ts', () => {
  it('constructor App gọi activateScreen với INITIAL_SCREEN', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
    expect(src).toContain('activateScreen(this.screens, INITIAL_SCREEN)');
  });
});
