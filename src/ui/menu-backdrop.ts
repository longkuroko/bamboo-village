import type { ArtService } from '../art/art-service';
import { mountArtImage } from './art-image';
import { h } from './dom';

/** Id ảnh nền menu trong manifest (V1-VIS-07). */
export const MENU_BG_ID = 'menu-bg';
const FIREFLY_COUNT = 9;
const HAS_ART = 'has-art';

/**
 * Nền menu: ảnh tĩnh + lớp đom đóm chạy bằng CSS đè lên (V1-VIS-07). Chưa có ảnh/lỗi/cờ tắt → không đổi gì,
 * giữ cảnh làng vẽ bằng code của MVP (dự phòng theo V1-ART-03). Ảnh chỉ hiện sau khi giải mã xong.
 */
export class MenuBackdrop {
  readonly el: HTMLElement;

  constructor(private art: ArtService) {
    const fireflies = Array.from({ length: FIREFLY_COUNT }, (_, i) =>
      h('span', { class: 'menu-firefly', style: `--i:${i}` }));
    this.el = h('div', { class: 'menu-backdrop', 'aria-hidden': 'true' }, ...fireflies);
  }

  /** Bắt đầu tải ảnh nền ngay (chạy khi dựng menu, không chặn hiển thị menu); xong thì bật lớp `has-art` ở `screen`. */
  load(screen: HTMLElement): void {
    void mountArtImage(this.art, MENU_BG_ID, this.el, 'menu-bg-img').then((shown) => {
      if (shown) screen.classList.add(HAS_ART);
    });
  }
}
