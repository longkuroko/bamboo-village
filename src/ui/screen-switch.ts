/** Chỉ một màn hình mang class `active` (CSS ẩn mọi `.screen` còn lại). */
export const ACTIVE_SCREEN_CLASS = 'active';

export type ScreenName = 'menu' | 'levels' | 'game';

/** Màn hiển thị ngay khi khởi động. */
export const INITIAL_SCREEN: ScreenName = 'menu';

interface ClassToggler {
  classList: { toggle(token: string, force?: boolean): boolean };
}

/** Bật `active` cho màn `name`, tắt ở các màn còn lại. */
export function activateScreen<K extends string>(screens: Record<K, ClassToggler>, name: K): void {
  for (const key of Object.keys(screens) as K[]) {
    screens[key].classList.toggle(ACTIVE_SCREEN_CLASS, key === name);
  }
}
