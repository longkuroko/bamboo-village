/**
 * Dựng chữ cho phần số liệu ở màn kết trận (V1-GPL-05). Hàm thuần: nhận số liệu, trả chữ — không biết giao diện.
 */
import { GAME } from '../data/config';
import { LOSS_TIPS } from '../data/result-tips';
import type { BattleStats } from './battle-stats';

export interface ResultSummary {
  /** chỉ khi thắng: lý do được số sao */
  starReason: string | null;
  /** 2–3 số liệu */
  lines: string[];
  /** chỉ khi thua và có quái đã trừ máu đình */
  tip: string | null;
}

export interface ResultSummaryInput {
  won: boolean;
  stars: number;
  shrineHp: number;
  /** màn có kỹ năng Gọi trâu (Màn 3–4) */
  hasTrau: boolean;
}

/** "Máu đình còn 15/20 — cần ≥ 18 cho 3★"; đã 3★ thì ghi trọn vẹn. */
export function starReason(shrineHp: number, stars: number): string {
  const left = `Máu đình còn ${shrineHp}/${GAME.shrineHp}`;
  if (stars >= 3) return `${left} — đạt trọn 3★`;
  const need = stars === 2 ? GAME.stars.three : GAME.stars.two;
  const target = stars === 2 ? 3 : 2;
  return `${left} — cần ≥ ${need} cho ${target}★`;
}

export function buildResultSummary(input: ResultSummaryInput, stats: BattleStats): ResultSummary {
  const lines = [`Đường dài nhất đã bẻ: +${stats.longestDetour} ô`];
  if (input.hasTrau) lines.push(`Trâu húc: ${stats.trauHits} quái`);
  lines.push(`Quái đã hạ: ${stats.kills}`);
  const worst = stats.worstKind;
  return {
    starReason: input.won ? starReason(input.shrineHp, input.stars) : null,
    lines,
    tip: !input.won && worst ? LOSS_TIPS[worst] : null,
  };
}
