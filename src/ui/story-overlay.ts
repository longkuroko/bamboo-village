/**
 * Giao diện Cốt truyện Vùng 1 (V1-STORY-02..06, 09, 12):
 *  - Màn Tranh Đông Hồ kèm lời đề lục bát (dự phòng màn chữ + chân dung khi tắt C2 hoặc lỗi ảnh)
 *  - Hộp thoại nhân vật trước/sau màn (chân dung vẽ bằng code trong khung tròn đỏ son, Space/Enter/chạm để tiếp)
 *  - Màn "Còn tiếp" sau kết vùng
 *  - Khung thoại ngắn trong trận (`BattleCallout`, không tạm dừng game)
 */
import type { ArtService } from '../art/art-service';
import { FEATURES } from '../data/features';
import {
  DialogueLine, ENDING_CONTINUE, PaintingDef, SpeakerId, resolveStoryText, speakerName,
} from '../data/story';
import { audio } from '../core/audio';
import { button, h } from './dom';

/** Chân dung nhân vật vẽ bằng SVG kiểu tranh Đông Hồ trong khung tròn đỏ son (V1-STORY-02). */
export function portraitSvg(speaker: SpeakerId): string {
  switch (speaker) {
    case 'moc':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F2E3C6" stroke="#B33A2B" stroke-width="4"/>
        <path d="M16 58c3-11 9-15 16-15s13 4 16 15" fill="#8B5A2B" stroke="#2A1F17" stroke-width="2.4"/>
        <circle cx="32" cy="29" r="11.5" fill="#F4D7B0" stroke="#2A1F17" stroke-width="2.4"/>
        <path d="M20 26c2-7 8-10 12-10s10 3 12 10c-4-2-8-3-12-3s-8 1-12 3z" fill="#2F4B6E" stroke="#2A1F17" stroke-width="2.2"/>
        <path d="M25 27c2-1 4-1 5 0M34 27c1-1 3-1 5 0" stroke="#2A1F17" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="27.5" cy="30.5" r="1.4" fill="#2A1F17"/><circle cx="36.5" cy="30.5" r="1.4" fill="#2A1F17"/>
        <path d="M29 35.5c2 1.2 4 1.2 6 0" stroke="#2A1F17" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>`;
    case 'cuTu':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F2E3C6" stroke="#B33A2B" stroke-width="4"/>
        <path d="M15 58c3-11 9-15 17-15s14 4 17 15" fill="#1E3350" stroke="#2A1F17" stroke-width="2.4"/>
        <circle cx="32" cy="30" r="11" fill="#F0CFA8" stroke="#2A1F17" stroke-width="2.4"/>
        <path d="M20 24c1-6 6-9 12-9s11 3 12 9c-4-2-8-2.5-12-2.5S24 22 20 24z" fill="#2A1F17" stroke="#2A1F17" stroke-width="2"/>
        <path d="M25 30c1.5-1 3.5-1 5 0M34 30c1.5-1 3.5-1 5 0" stroke="#2A1F17" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <path d="M28 38c1 5 2.5 8 4 9 1.5-1 3-4 4-9" fill="#FFF8EA" stroke="#2A1F17" stroke-width="1.8"/>
      </svg>`;
    case 'sen':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F2E3C6" stroke="#B33A2B" stroke-width="4"/>
        <path d="M16 58c3-10 9-14 16-14s13 4 16 14" fill="#E3A72F" stroke="#2A1F17" stroke-width="2.4"/>
        <circle cx="32" cy="30" r="11" fill="#F5D8B3" stroke="#2A1F17" stroke-width="2.4"/>
        <path d="M21 27c1-7 6-11 11-11s10 4 11 11c-3-3-7-4-11-4s-8 1-11 4z" fill="#2A1F17"/>
        <path d="M21 22l-4-3 2 6zM22 22c6-3 14-3 20 0" fill="#B33A2B" stroke="#2A1F17" stroke-width="1.6"/>
        <circle cx="27.5" cy="30.5" r="1.5" fill="#2A1F17"/><circle cx="36.5" cy="30.5" r="1.5" fill="#2A1F17"/>
        <circle cx="24" cy="33.5" r="1.8" fill="#D9787A" opacity="0.7"/><circle cx="40" cy="33.5" r="1.8" fill="#D9787A" opacity="0.7"/>
        <path d="M28.5 35c2 2 5 2 7 0" stroke="#2A1F17" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>`;
    case 'thach':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F2E3C6" stroke="#B33A2B" stroke-width="4"/>
        <path d="M13 58c3-12 10-16 19-16s16 4 19 16" fill="#5E3A1A" stroke="#2A1F17" stroke-width="2.4"/>
        <rect x="21" y="19" width="22" height="22" rx="8" fill="#E5BE93" stroke="#2A1F17" stroke-width="2.4"/>
        <path d="M21 25c3-5 19-5 22 0" fill="#2A1F17"/>
        <path d="M24 27l5 1.5M40 27l-5 1.5" stroke="#2A1F17" stroke-width="2" stroke-linecap="round"/>
        <circle cx="27.5" cy="30.5" r="1.5" fill="#2A1F17"/><circle cx="36.5" cy="30.5" r="1.5" fill="#2A1F17"/>
        <path d="M28 36.5h8" stroke="#2A1F17" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    case 'nhan':
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F2E3C6" stroke="#B33A2B" stroke-width="4"/>
        <path d="M15 58c3-11 9-15 17-15s14 4 17 15" fill="#2B5470" stroke="#2A1F17" stroke-width="2.4"/>
        <circle cx="32" cy="30.5" r="11" fill="#ECC9A2" stroke="#2A1F17" stroke-width="2.4"/>
        <path d="M18 27c2-9 8-13 14-13s12 4 14 13L32 21z" fill="#1F3648" stroke="#2A1F17" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M25 29c1.6-1 3.4-1 5 0M34 29c1.6-1 3.4-1 5 0" stroke="#2A1F17" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        <circle cx="27.5" cy="31.5" r="1.4" fill="#2A1F17"/><circle cx="36.5" cy="31.5" r="1.4" fill="#2A1F17"/>
        <path d="M28 36c2.2 1.5 5.8 1.5 8 0" stroke="#2A1F17" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>`;
  }
}

/** Hiện 1 Tranh Đông Hồ + lời đề lục bát (V1-STORY-04, 09). Trả về Promise khi đóng. */
export function showPainting(root: HTMLElement, artService: ArtService, def: PaintingDef): Promise<void> {
  return new Promise((resolve) => {
    const title = resolveStoryText(def.title);
    const couplet1 = resolveStoryText(def.couplet[0]);
    const couplet2 = resolveStoryText(def.couplet[1]);
    const caption = resolveStoryText(def.fallbackCaption);

    const artSlot = h('div', { class: 'story-art-slot' },
      h('div', { class: 'story-fallback' },
        h('div', { class: 'story-portrait big', html: portraitSvg(def.fallbackSpeaker) }),
        h('p', { class: 'story-fallback-text' }, caption),
      ),
    );

    const card = h('div', { class: 'story-painting-card panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'story-head' },
        h('span', { class: 'story-seal' }, 'Tranh làng'),
        h('h2', { class: 'story-title' }, title),
        button('<span>Bỏ qua</span>', 'quiet small story-skip', () => close()),
      ),
      artSlot,
      h('blockquote', { class: 'story-couplet' },
        h('div', {}, couplet1),
        h('div', {}, couplet2),
      ),
      h('div', { class: 'story-foot' },
        h('span', { class: 'story-hint' }, 'Chạm hoặc bấm Space để tiếp'),
        button('<span>Tiếp tục</span>', 'primary small', () => close()),
      ),
    );

    const overlay = h('div', { class: 'overlay dialog-overlay story-overlay' }, card);
    let closed = false;
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'Escape') {
        ev.preventDefault();
        close();
      }
    };
    const close = (): void => {
      if (closed) return;
      closed = true;
      audio.play('click');
      window.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve();
    };
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay || (ev.target as HTMLElement).closest('.story-art-slot, .story-couplet')) close();
    });
    window.addEventListener('keydown', onKey);
    root.append(overlay);

    if (FEATURES.storyPaintings) {
      void artService.request(def.artId).then((url) => {
        if (closed || !url) return;
        const img = h('img', { class: 'story-painting-img', src: url, alt: artService.alt(def.artId) });
        artSlot.replaceChildren(img);
      });
    }
  });
}

/** Hiện chuỗi thoại 2–4 câu trước/sau màn (V1-STORY-02). */
export function showDialogue(root: HTMLElement, lines: readonly DialogueLine[]): Promise<void> {
  if (!lines.length) return Promise.resolve();
  return new Promise((resolve) => {
    let idx = 0;
    const portraitEl = h('div', { class: 'story-portrait' });
    const nameEl = h('div', { class: 'dlg-speaker' });
    const textEl = h('p', { class: 'dlg-text' });
    const countEl = h('span', { class: 'dlg-count' });
    const nextBtn = button('<span>Tiếp</span>', 'primary small', () => advance());

    const box = h('div', { class: 'story-dlg-box panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Thoại nhân vật' },
      portraitEl,
      h('div', { class: 'dlg-body' },
        h('div', { class: 'dlg-top' }, nameEl, countEl, button('<span>Bỏ qua</span>', 'quiet small story-skip', () => close())),
        textEl,
        h('div', { class: 'dlg-actions' },
          h('span', { class: 'story-hint' }, 'Chạm hoặc bấm Space'),
          nextBtn,
        ),
      ),
    );
    const overlay = h('div', { class: 'overlay dialog-overlay story-overlay story-dlg-overlay' }, box);

    const render = (): void => {
      const line = lines[idx];
      portraitEl.innerHTML = portraitSvg(line.speaker);
      nameEl.textContent = speakerName(line.speaker);
      textEl.textContent = resolveStoryText(line.text);
      countEl.textContent = `${idx + 1}/${lines.length}`;
      nextBtn.innerHTML = `<span>${idx + 1 < lines.length ? 'Tiếp' : 'Vào trận'}</span>`;
    };

    let closed = false;
    const close = (): void => {
      if (closed) return;
      closed = true;
      audio.play('click');
      window.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve();
    };
    const advance = (): void => {
      audio.play('click');
      idx++;
      if (idx >= lines.length) close();
      else render();
    };
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        close();
      } else if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        advance();
      }
    };
    overlay.addEventListener('click', (ev) => {
      if ((ev.target as HTMLElement).closest('button')) return;
      advance();
    });
    window.addEventListener('keydown', onKey);
    render();
    root.append(overlay);
  });
}

export interface EndingContinueOpts {
  seal?: string;
  title?: string;
  body?: string;
  buttonLabel?: string;
}

/** Màn "Còn tiếp" sau kết vùng (V1-STORY-05). */
export function showEndingContinue(root: HTMLElement, opts?: EndingContinueOpts): Promise<void> {
  return new Promise((resolve) => {
    const title = resolveStoryText(opts?.title ?? ENDING_CONTINUE.title);
    const body = resolveStoryText(opts?.body ?? ENDING_CONTINUE.body);
    const seal = opts?.seal ?? 'Hết Vùng 1 · Đồng bằng';
    const actions = h('div', { class: 'modal-actions' });
    if (ENDING_CONTINUE.channelUrl) {
      actions.append(h('a', {
        class: 'btn secondary',
        href: ENDING_CONTINUE.channelUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
      }, ENDING_CONTINUE.channelLabel));
    }
    actions.append(button(`<span>${opts?.buttonLabel ?? 'Về menu chính'}</span>`, 'primary', () => close()));

    const modal = h('div', { class: 'modal panel story-continue', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('div', { class: 'story-seal' }, seal),
      h('h2', { class: 'modal-title' }, title),
      h('p', { class: 'modal-sub' }, body),
      actions,
    );
    const overlay = h('div', { class: 'overlay dialog-overlay story-overlay' }, modal);
    let closed = false;
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        close();
      }
    };
    const close = (): void => {
      if (closed) return;
      closed = true;
      audio.play('click');
      window.removeEventListener('keydown', onKey);
      overlay.remove();
      resolve();
    };
    window.addEventListener('keydown', onKey);
    root.append(overlay);
  });
}

/** Thoại ngắn trong trận (V1-STORY-06, V1-SKL-08): không tạm dừng, tự tắt sau `durationSec` hoặc khi chạm. */
export class BattleCallout {
  readonly el: HTMLElement;
  private portraitEl: HTMLElement;
  private nameEl: HTMLElement;
  private textEl: HTMLElement;
  private timer = 0;
  private active = false;

  constructor() {
    this.portraitEl = h('div', { class: 'callout-portrait' });
    this.nameEl = h('div', { class: 'callout-name' });
    this.textEl = h('div', { class: 'callout-text' });
    this.el = h('div', { class: 'battle-callout panel hidden', role: 'status', 'aria-live': 'polite' },
      this.portraitEl,
      h('div', { class: 'callout-body' }, this.nameEl, this.textEl),
    );
    this.el.addEventListener('click', () => this.hide());
  }

  show(speaker: SpeakerId, rawText: string, durationSec: number): void {
    this.portraitEl.innerHTML = portraitSvg(speaker);
    this.nameEl.textContent = speakerName(speaker);
    this.textEl.textContent = resolveStoryText(rawText);
    this.timer = durationSec;
    this.active = true;
    this.el.classList.remove('hidden');
  }

  tick(dt: number): void {
    if (!this.active) return;
    this.timer -= dt;
    if (this.timer <= 0) this.hide();
  }

  hide(): void {
    this.active = false;
    this.timer = 0;
    this.el.classList.add('hidden');
  }
}
