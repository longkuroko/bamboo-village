import { GAME } from '../data/config';
import { ICON, button, h } from './dom';

export interface ResultView {
  won: boolean;
  /** 0–3 sao (chỉ dùng khi thắng) */
  stars: number;
  levelId: number;
  levelName: string;
  shrineHp: number;
  /** màn cuối: nút "Màn tiếp" thành "Về menu" */
  isLastLevel: boolean;
}

export interface ResultActions {
  restart(): void;
  goMenu(): void;
  nextLevel(): void;
  goLevels(): void;
}

const STAR_SLOTS = 3;
const STAR_DELAY_START = 0.25;
const STAR_DELAY_STEP = 0.35;

function starRow(earned: number): HTMLElement {
  const row = h('div', { class: 'stars big' });
  for (let k = 0; k < STAR_SLOTS; k++) {
    const slot = h('span', { class: `star-slot${k < earned ? ' on' : ''}`, html: ICON.star });
    slot.style.animationDelay = `${STAR_DELAY_START + k * STAR_DELAY_STEP}s`;
    row.append(slot);
  }
  return row;
}

/** Hộp kết quả trận (thắng/thua): chỉ dựng giao diện từ dữ liệu, không biết gì về trận đang chạy. */
export function buildResultModal(v: ResultView, a: ResultActions): HTMLElement {
  const modal = h('div', { class: `modal panel result ${v.won ? 'won' : 'lost'}` });
  const kicker = h('div', { class: 'result-kicker' }, `Màn ${v.levelId} · ${v.levelName}`);
  if (v.won) {
    modal.append(
      kicker,
      h('h2', { class: 'modal-title' }, 'Giữ vững đình làng!'),
      starRow(v.stars),
      h('p', { class: 'modal-sub' }, 'Máu đình còn lại: ', h('b', {}, `${v.shrineHp}/${GAME.shrineHp}`)),
      h('div', { class: 'modal-actions' },
        button(`${ICON.replay}<span>Chơi lại</span>`, 'secondary', () => a.restart()),
        v.isLastLevel
          ? button(`${ICON.home}<span>Về menu</span>`, 'primary', () => a.goMenu())
          : button(`<span>Màn tiếp</span>${ICON.next}`, 'primary', () => a.nextLevel()),
        button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => a.goLevels()),
      ),
    );
  } else {
    modal.append(
      kicker,
      h('h2', { class: 'modal-title' }, 'Đình làng thất thủ'),
      h('p', { class: 'modal-sub' }, 'Quái đã tràn vào sân đình. Dựng lại luỹ tre và thử thêm lần nữa!'),
      h('div', { class: 'modal-actions' },
        button(`${ICON.replay}<span>Chơi lại</span>`, 'primary', () => a.restart()),
        button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => a.goLevels()),
      ),
    );
  }
  return modal;
}
