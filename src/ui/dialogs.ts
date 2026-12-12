import { audio } from '../core/audio';
import { ART } from '../data/art';
import { CREDITS } from '../data/credits';
import type { Difficulty } from '../data/difficulty';
import { button, h, ICON } from './dom';
import { openModal } from './modal';

/** Hộp thoại "Xoá tiến trình?" (MP-09). */
export function showConfirmReset(root: HTMLElement, onConfirm: () => void, alsoOnAccount = false): void {
  audio.play('click');
  openModal(root, {
    build: (close) => {
      const yes = button(`${ICON.trash}<span>Xoá</span>`, 'danger', () => {
        onConfirm();
        close();
      });
      const no = button('<span>Huỷ</span>', 'secondary', () => {
        audio.play('click');
        close();
      });
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Xoá tiến trình?'),
          h('p', { class: 'modal-sub' }, `Mọi màn đã mở, số sao ở mọi độ khó và độ khó đã chọn sẽ mất; hướng dẫn, truyện sẽ hiện lại từ đầu.${alsoOnAccount ? ' Bản đã lưu trên tài khoản cũng bị xoá, ở mọi máy.' : ''} Không thể hoàn tác.`),
          h('div', { class: 'modal-actions' }, no, yes),
        ],
        focus: no,
      };
    },
  });
}

/** Màn "Thông tin" (V1-REL-07): phiên bản, credits, quyền riêng tư, liên hệ. */
export function showInfo(root: HTMLElement): void {
  audio.play('click');
  openModal(root, {
    label: 'Thông tin',
    modalClass: 'about scrollable',
    build: (close) => {
      const link = (href: string, text: string): HTMLAnchorElement =>
        h('a', { href, target: '_blank', rel: 'noopener', class: 'info-link' }, text);
      const email = CREDITS.contactEmail.trim();
      const hasArt = Object.keys(ART).length > 0;
      const rows = h('dl', { class: 'about-list' },
        h('dt', {}, 'Phiên bản'), h('dd', {}, __APP_VERSION__),
        h('dt', {}, 'Font chữ'), h('dd', {}, ...CREDITS.fonts.flatMap((f, i) => [
          i ? h('br') : null, `${f.name} — `, link(f.file, f.license)])),
        ...(hasArt ? [h('dt', {}, 'Tranh minh hoạ'), h('dd', {}, CREDITS.artCredit)] : []),
        h('dt', {}, 'Người chơi thử'), h('dd', {}, CREDITS.playtesters.length ? CREDITS.playtesters.join(', ') : 'Đang cập nhật'),
        h('dt', {}, 'Quyền riêng tư'), h('dd', {}, link(CREDITS.privacyPath, 'Chính sách quyền riêng tư')),
        h('dt', {}, 'Liên hệ'), h('dd', {}, email ? h('a', { href: `mailto:${email}`, class: 'info-link' }, email) : 'Đang cập nhật'),
      );
      const ok = button('<span>Đóng</span>', 'primary', () => {
        audio.play('click');
        close();
      });
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Thông tin'),
          h('p', { class: 'modal-sub' }, `Thủ Thành Làng Tre. ${CREDITS.madeWith}`),
          rows,
          h('div', { class: 'modal-actions' }, ok),
        ],
        focus: ok,
      };
    },
  });
}

export interface PickDifficultyDeps {
  /** các độ khó đang hiển thị (cờ C3 tắt → không có Ác mộng) */
  visible: Difficulty[];
  makeButton(d: Difficulty, selected: boolean, onPick: (d: Difficulty) => void): HTMLButtonElement;
  /** người chơi đã chọn một độ khó (hộp thoại đã đóng) */
  onPicked(d: Difficulty): void;
}

/** Hộp thoại chọn độ khó lần đầu vào trận (V1-DIFF-03); mặc định focus vào Thường. */
export function showPickDifficulty(root: HTMLElement, deps: PickDifficultyDeps): void {
  audio.play('click');
  openModal(root, {
    label: 'Chọn độ khó',
    build: (close) => {
      const list = h('div', { class: 'diff-bar col' });
      let focusEl: HTMLElement | null = null;
      for (const d of deps.visible) {
        const b = deps.makeButton(d, d === 'normal', (pick) => {
          close();
          deps.onPicked(pick);
        });
        if (d === 'normal') focusEl = b;
        list.append(b);
      }
      const cancel = button('<span>Huỷ</span>', 'secondary', () => {
        audio.play('click');
        close();
      });
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Chọn độ khó'),
          h('p', { class: 'modal-sub' }, 'Đổi lại được bất cứ lúc nào ở màn Chọn màn.'),
          list,
          h('div', { class: 'modal-actions' }, cancel),
        ],
        focus: focusEl ?? cancel,
      };
    },
  });
}
