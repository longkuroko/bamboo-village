import { h } from './dom';

export type TutorialSignal = 'select:archer' | 'place:archer' | 'select:wall' | 'place:wall' | 'wave' | 'deselect';

export interface TutorialStep {
  title: string;
  text: string;
  /** phần tử/ô cần làm nổi */
  target: () => DOMRect | null;
  /** tín hiệu để chuyển bước; không có = bước giới thiệu (nút Tiếp) */
  advanceOn?: TutorialSignal;
  /** ô bản đồ cần tô sáng */
  tile?: { x: number; y: number };
  /** quay lại bước trước nếu nhận tín hiệu này */
  backOn?: TutorialSignal;
  /** dừng mô phỏng khi hiển thị */
  freeze?: boolean;
  nextLabel?: string;
}

/** Hướng dẫn từng bước: làm nổi phần tử + ô chữ ngắn; mọi bước có "Bỏ qua" (GP-17, GP-18). */
export class Tutorial {
  private root: HTMLElement;
  private spot: HTMLElement;
  private bubble: HTMLElement;
  private titleEl: HTMLElement;
  private textEl: HTMLElement;
  private countEl: HTMLElement;
  private nextBtn: HTMLButtonElement;
  private index = 0;
  active = true;

  constructor(
    parent: HTMLElement,
    private steps: TutorialStep[],
    private onDone: () => void,
    private onClick: () => void,
    /** các vùng hộp chữ không được che (HUD trên cùng: máu đình, tre, đợt, nút đợt, Gõ mõ, tua, tạm dừng) */
    private avoid: () => DOMRect[] = () => [],
  ) {
    this.titleEl = h('div', { class: 'tut-title' });
    this.textEl = h('div', { class: 'tut-text' });
    this.countEl = h('div', { class: 'tut-count' });
    this.nextBtn = h('button', { type: 'button', class: 'btn gold small' }, 'Tiếp');
    this.nextBtn.addEventListener('click', () => {
      this.onClick();
      this.next();
    });
    const skip = h('button', { type: 'button', class: 'btn ghost small' }, 'Bỏ qua');
    skip.addEventListener('click', () => {
      this.onClick();
      this.finish();
    });
    this.bubble = h('div', { class: 'tut-bubble panel' },
      h('div', { class: 'tut-head' }, this.countEl, this.titleEl),
      this.textEl,
      h('div', { class: 'tut-actions' }, skip, this.nextBtn),
    );
    this.spot = h('div', { class: 'tut-spot' });
    this.root = h('div', { class: 'tutorial' }, this.spot, this.bubble);
    parent.append(this.root);
    this.render();
  }

  get step(): TutorialStep | undefined {
    return this.active ? this.steps[this.index] : undefined;
  }

  get freezes(): boolean {
    return !!this.step?.freeze;
  }

  get tile(): { x: number; y: number } | null {
    return this.step?.tile ?? null;
  }

  signal(s: TutorialSignal): void {
    const st = this.step;
    if (!st) return;
    if (st.advanceOn === s) this.next();
    else if (st.backOn === s && this.index > 0) {
      this.index--;
      this.render();
    }
  }

  next(): void {
    if (!this.active) return;
    this.index++;
    if (this.index >= this.steps.length) this.finish();
    else this.render();
  }

  finish(): void {
    if (!this.active) return;
    this.active = false;
    this.root.remove();
    this.onDone();
  }

  destroy(): void {
    this.active = false;
    this.root.remove();
  }

  private render(): void {
    const st = this.steps[this.index];
    this.titleEl.textContent = st.title;
    this.textEl.innerHTML = st.text;
    this.countEl.textContent = `${this.index + 1}/${this.steps.length}`;
    this.nextBtn.style.display = st.advanceOn ? 'none' : '';
    this.nextBtn.textContent = st.nextLabel ?? 'Tiếp';
    this.bubble.classList.remove('enter');
    void this.bubble.offsetWidth;
    this.bubble.classList.add('enter');
    this.layout();
  }

  /** Gọi mỗi khung hình để bám theo phần tử (khi đổi kích thước cửa sổ) — V1-FIX-02. */
  layout(): void {
    const st = this.step;
    if (!st) return;
    const r = st.target();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!r) {
      this.spot.style.opacity = '0';
      return;
    }
    // vòng đánh dấu bao trọn mục tiêu, lệch ≤ 4 px mỗi cạnh
    const pad = SPOT_PAD;
    this.spot.style.opacity = '1';
    this.spot.style.left = `${r.left - pad}px`;
    this.spot.style.top = `${r.top - pad}px`;
    this.spot.style.width = `${r.width + pad * 2}px`;
    this.spot.style.height = `${r.height + pad * 2}px`;
    const bw = this.bubble.offsetWidth;
    const bh = this.bubble.offsetHeight;
    const pos = placeBubble(
      { left: r.left - pad, top: r.top - pad, right: r.right + pad, bottom: r.bottom + pad },
      bw, bh, vw, vh, this.avoid().map(toBox),
    );
    this.bubble.style.left = `${Math.round(pos.x)}px`;
    this.bubble.style.top = `${Math.round(pos.y)}px`;
  }
}

/** Khoảng đệm của vòng đánh dấu quanh mục tiêu (px). */
export const SPOT_PAD = 3;

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const toBox = (r: DOMRect): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });

function overlap(a: Box, b: Box): number {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * Chọn chỗ đặt hộp chữ: thử phải → trái → dưới → trên mục tiêu, kẹp trong khung nhìn; loại chỗ che
 * mục tiêu hoặc các vùng cấm (HUD). Không có chỗ sạch → chọn chỗ che ít nhất (ưu tiên không che HUD).
 * Hàm thuần — kiểm được bằng Vitest.
 */
export function placeBubble(target: Box, bw: number, bh: number, vw: number, vh: number, avoid: Box[]): { x: number; y: number } {
  const gap = 12;
  const margin = 8;
  const cx = (target.left + target.right) / 2;
  const cy = (target.top + target.bottom) / 2;
  const cands: [number, number][] = [
    [target.right + gap, cy - bh / 2],
    [target.left - gap - bw, cy - bh / 2],
    [cx - bw / 2, target.bottom + gap],
    [cx - bw / 2, target.top - gap - bh],
  ];
  // Thêm các chỗ ngay dưới từng vùng cấm (vd mục tiêu nằm trong HUD → hộp chữ xuống dưới HUD)
  for (const a of avoid) {
    cands.push([target.right + gap, a.bottom + gap], [target.left - gap - bw, a.bottom + gap], [cx - bw / 2, a.bottom + gap]);
  }
  let best: { x: number; y: number; score: number } | null = null;
  for (const [x0, y0] of cands) {
    const x = Math.max(margin, Math.min(vw - bw - margin, x0));
    const y = Math.max(margin, Math.min(vh - bh - margin, y0));
    const b: Box = { left: x, top: y, right: x + bw, bottom: y + bh };
    const hud = avoid.reduce((s, a) => s + overlap(b, a), 0);
    const tgt = overlap(b, target);
    const score = hud * 4 + tgt;
    if (score === 0) return { x, y };
    if (!best || score < best.score) best = { x, y, score };
  }
  return best!;
}
