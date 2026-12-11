import { h } from './dom';

export interface ModalSpec {
  /** nhãn đọc màn hình (aria-label) */
  label?: string;
  /** lớp CSS thêm cho khung hộp thoại (vd 'about scrollable') */
  modalClass?: string;
  /** dựng nội dung; trả phần tử nhận focus đầu tiên */
  build(close: () => void): { body: Node[]; focus: HTMLElement };
}

const CLOSE_MS = 160;

/** Hộp thoại giữa màn hình: lớp phủ + khung, Esc để đóng, đóng có hiệu ứng. Dùng chung cho mọi hộp thoại của menu. */
export function openModal(root: HTMLElement, spec: ModalSpec): void {
  const overlay = h('div', { class: 'overlay dialog-overlay', tabindex: '-1' });
  const close = (): void => {
    overlay.classList.add('closing');
    window.setTimeout(() => overlay.remove(), CLOSE_MS);
  };
  const { body, focus } = spec.build(close);
  overlay.append(h('div', {
    class: `modal panel${spec.modalClass ? ` ${spec.modalClass}` : ''}`,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': spec.label,
  }, ...body));
  overlay.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') close();
  });
  root.append(overlay);
  focus.focus();
}
