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

  /** Gọi mỗi khung hình để bám theo phần tử (khi đổi kích thước cửa sổ). */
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
    const pad = 6;
    this.spot.style.opacity = '1';
    this.spot.style.left = `${r.left - pad}px`;
    this.spot.style.top = `${r.top - pad}px`;
    this.spot.style.width = `${r.width + pad * 2}px`;
    this.spot.style.height = `${r.height + pad * 2}px`;
    const bw = this.bubble.offsetWidth;
    const bh = this.bubble.offsetHeight;
    const gap = 14;
    let x: number;
    let y: number;
    if (r.right + gap + bw < vw - 8) {
      x = r.right + gap;
      y = r.top + r.height / 2 - bh / 2;
    } else if (r.left - gap - bw > 8) {
      x = r.left - gap - bw;
      y = r.top + r.height / 2 - bh / 2;
    } else if (r.bottom + gap + bh < vh - 8) {
      x = r.left + r.width / 2 - bw / 2;
      y = r.bottom + gap;
    } else {
      x = r.left + r.width / 2 - bw / 2;
      y = r.top - gap - bh;
    }
    x = Math.max(8, Math.min(vw - bw - 8, x));
    y = Math.max(8, Math.min(vh - bh - 8, y));
    this.bubble.style.left = `${x}px`;
    this.bubble.style.top = `${y}px`;
  }
}
