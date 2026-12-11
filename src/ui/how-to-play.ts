import { audio } from '../core/audio';
import { buildHowToPlay, HowToEntry, HowToSection } from '../data/how-to-play';
import { button, h } from './dom';
import { openModal } from './modal';

export interface HowToPlayOptions {
  /** có = hiện nút "Xem lại hướng dẫn từng bước" (chỉ từ menu: bắt đầu lại Màn 1, nên không đưa vào giữa trận) */
  onReplayTutorial?: () => void;
}

function entryEl(e: HowToEntry): HTMLElement {
  return h('div', { class: 'howto-entry' },
    e.label ? h('span', { class: 'howto-label' }, e.label) : null,
    h('span', { class: 'howto-text' }, e.text),
  );
}

function sectionEl(s: HowToSection): HTMLElement {
  return h('section', { class: 'howto-section', 'aria-labelledby': `howto-${s.id}` },
    h('h3', { class: 'howto-title', id: `howto-${s.id}` }, s.title),
    ...s.entries.map(entryEl),
  );
}

/** Hộp thoại "Cách chơi": dùng lại openModal (Esc đóng, focus nút Đóng); phần thân cuộn được. */
export function showHowToPlay(root: HTMLElement, opts: HowToPlayOptions = {}): void {
  audio.play('click');
  openModal(root, {
    label: 'Cách chơi',
    modalClass: 'howto scrollable',
    build: (close) => {
      const ok = button('<span>Đóng</span>', 'primary', () => {
        audio.play('click');
        close();
      });
      const replay = opts.onReplayTutorial
        ? button('<span>Xem lại hướng dẫn từng bước</span>', 'secondary', () => {
          close();
          opts.onReplayTutorial?.();
        })
        : null;
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Cách chơi'),
          h('div', { class: 'howto-body' }, ...buildHowToPlay().map(sectionEl)),
          h('div', { class: 'modal-actions' }, replay, ok),
        ],
        focus: ok,
      };
    },
  });
}
