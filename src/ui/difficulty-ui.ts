import { audio } from '../core/audio';
import { DIFFICULTIES, Difficulty, NIGHTMARE_LOCK_HINT } from '../data/difficulty';
import { ICON, h } from './dom';

export interface DiffButtonSpec {
  difficulty: Difficulty;
  selected: boolean;
  /** Ác mộng chưa mở khoá */
  locked: boolean;
  onPick(d: Difficulty): void;
  /** bấm vào nút đang khoá */
  onLockedClick(hint: string): void;
}

/** Nút chọn độ khó (V1-DIFF-02/03) dùng ở thanh Chọn màn và hộp thoại chọn độ khó lần đầu. */
export function createDiffButton(spec: DiffButtonSpec): HTMLButtonElement {
  const { difficulty: d, selected, locked } = spec;
  const def = DIFFICULTIES[d];
  const b = h('button', {
    type: 'button',
    class: `diff-btn diff-${d}${selected ? ' selected' : ''}${locked ? ' locked' : ''}`,
    role: 'radio',
    'aria-checked': String(selected),
    'aria-disabled': String(locked),
  },
  h('span', { class: 'diff-name' }, locked ? h('span', { class: 'diff-lock', html: ICON.lock }) : null, def.label),
  h('span', { class: 'diff-desc' }, locked ? NIGHTMARE_LOCK_HINT : def.desc));
  b.addEventListener('click', () => {
    if (locked) {
      audio.play('deny');
      spec.onLockedClick(NIGHTMARE_LOCK_HINT);
      return;
    }
    audio.play('click');
    spec.onPick(d);
  });
  return b;
}
