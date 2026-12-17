import { GAME } from '../data/config';
import type { ResultSummary } from '../game/result-summary';
import { ICON, button, h } from './dom';
import { ResultJadeInfo, buildResultJadeCard } from './jade-seal';

export interface ResultView {
  won: boolean;
  /** 0–3 sao (chỉ dùng khi thắng) */
  stars: number;
  levelId: number;
  levelName: string;
  shrineHp: number;
  /** màn cuối: nút "Màn tiếp" thành "Về menu" (hoặc "Tiếp" sang kết vùng ở lần thắng đầu) */
  isLastLevel: boolean;
  /** thắng Màn 4 lần đầu → nút "Tiếp" mở thoại kết + Tranh 2 + "Còn tiếp" (V1-STORY-05) */
  endingNext?: boolean;
  /** số liệu + lý do sao + mẹo (V1-GPL-05); thiếu → màn kết như MVP */
  summary?: ResultSummary | null;
  /** thua 2 lần liền ở Thường, chưa gợi ý màn này (V1-GPL-06) */
  suggestEasy?: boolean;
  /** câu ca dao "Lời làng" hiện ở màn Thua (V1-STORY-11) */
  loiLang?: string | null;
  /** Thông tin Ấn Ngọc Vực (16 mảnh) ở màn thắng */
  jade?: ResultJadeInfo | null;
}

export interface ResultActions {
  restart(): void;
  goMenu(): void;
  nextLevel(): void;
  goLevels(): void;
  playEasy(): void;
  playEnding?(): void;
  claimJade?(shardId: number): void;
}

/** Chữ gợi ý Dễ (V1-GPL-06); chủ nhân duyệt cùng file truyện. */
const EASY_SUGGEST_TEXT = 'Màn này hơi khó? Thử độ Dễ: quái yếu hơn, nhiều tre hơn.';
const EASY_BUTTON_TEXT = 'Chơi ở Dễ';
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

/** Khối số liệu (V1-GPL-05): 2–3 dòng, kèm mẹo khi thua. */
function summaryBlock(sum: ResultSummary): HTMLElement {
  const box = h('div', { class: 'result-stats' });
  for (const line of sum.lines) box.append(h('div', { class: 'result-stat' }, line));
  if (sum.tip) box.append(h('div', { class: 'result-tip' }, `Mẹo: ${sum.tip}`));
  return box;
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
      v.summary?.starReason
        ? h('p', { class: 'modal-sub' }, v.summary.starReason)
        : h('p', { class: 'modal-sub' }, 'Máu đình còn lại: ', h('b', {}, `${v.shrineHp}/${GAME.shrineHp}`)),
      ...(v.jade ? [buildResultJadeCard(v.jade, a.claimJade)] : []),
      ...(v.summary ? [summaryBlock(v.summary)] : []),
      h('div', { class: 'modal-actions' },
        button(`${ICON.replay}<span>Chơi lại</span>`, 'secondary', () => a.restart()),
        v.endingNext && a.playEnding
          ? button(`<span>Tiếp</span>${ICON.next}`, 'primary', () => a.playEnding!())
          : v.isLastLevel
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
      ...(v.summary ? [summaryBlock(v.summary)] : []),
      ...(v.loiLang ? [h('p', { class: 'result-loilang' }, `“${v.loiLang}”`)] : []),
      ...(v.suggestEasy ? [h('p', { class: 'result-easy' }, EASY_SUGGEST_TEXT)] : []),
      h('div', { class: 'modal-actions' },
        button(`${ICON.replay}<span>Chơi lại</span>`, 'primary', () => a.restart()),
        ...(v.suggestEasy ? [button(`<span>${EASY_BUTTON_TEXT}</span>`, 'secondary', () => a.playEasy())] : []),
        button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => a.goLevels()),
      ),
    );
  }
  return modal;
}
