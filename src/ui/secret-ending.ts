/**
 * Ending scenes for the secret level "Đêm Hội Ngọc Vực":
 *  - Victory scene: paper fireworks and sky lanterns over a congratulatory lục bát verse.
 *  - True Ending "Tứ Linh Chầu Đình" (all four guardian missions done in the winning run): a second page with
 *    the secret Đông Hồ painting, drawn in code from the existing guardian sprites, and a hidden verse.
 */
import { audio } from '../core/audio';
import { button, h } from './dom';
import { TRUE_ENDING_VERSE, VICTORY_VERSE } from './secret-ending-text';
import { openModal } from './modal';
import { createTuLinhTableau, renderTuLinhPainting } from './tulinh-painting';

export interface SecretEndingOptions {
  /** every guardian mission was completed in the winning run */
  trueEnding: boolean;
  /** the true ending was reached for the first time, so the painting counts as just unlocked */
  firstTrueEnding: boolean;
  reduced: boolean;
  onDone: () => void;
}

const TAU = Math.PI * 2;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
}

interface Lantern {
  x: number;
  y: number;
  speed: number;
  sway: number;
  phase: number;
  size: number;
}

const FIREWORK_COLORS = ['#F3CB6B', '#E85432', '#58D6B8', '#FFF1B8', '#F0B93A', '#C83E2B'];

/** Fireworks and sky lanterns drawn on a full-screen canvas; returns a stop function. */
function startCelebration(canvas: HTMLCanvasElement, reduced: boolean): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;
  const resize = (): void => {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  };
  resize();
  const lanterns: Lantern[] = Array.from({ length: reduced ? 6 : 16 }, (_, i) => ({
    x: Math.random() * canvas.width,
    y: canvas.height * (reduced ? 0.15 + (i / 6) * 0.7 : 0.4 + Math.random() * 0.7),
    speed: 14 + Math.random() * 20,
    sway: 10 + Math.random() * 16,
    phase: Math.random() * TAU,
    size: 14 + Math.random() * 10,
  }));
  const sparks: Spark[] = [];
  let nextBurst = 0.2;
  let t = 0;
  let last = performance.now();
  let raf = 0;
  let stopped = false;

  const burst = (): void => {
    const cx = canvas.width * (0.15 + Math.random() * 0.7);
    const cy = canvas.height * (0.12 + Math.random() * 0.35);
    const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
    const n = 38;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const sp = 70 + Math.random() * 90;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 1.1 + Math.random() * 0.6, color });
    }
  };

  const drawLantern = (l: Lantern, x: number, y: number): void => {
    ctx.save();
    ctx.globalAlpha = 0.9;
    const g = ctx.createRadialGradient(x, y, 2, x, y, l.size * 2.2);
    g.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
    g.addColorStop(1, 'rgba(255, 160, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, l.size * 2.2, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x - l.size * 0.55, y - l.size * 0.7, l.size * 1.1, l.size * 1.4, 4);
    ctx.fillStyle = '#E8892F';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#7A3A12';
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(x - l.size * 0.3, y - l.size * 0.45, l.size * 0.6, l.size * 0.9);
    ctx.fillStyle = '#FFE9A8';
    ctx.fill();
    ctx.restore();
  };

  const frame = (now: number): void => {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const l of lanterns) {
      if (!reduced) {
        l.y -= l.speed * dt;
        if (l.y < -40) {
          l.y = canvas.height + 30;
          l.x = Math.random() * canvas.width;
        }
      }
      drawLantern(l, l.x + Math.sin(t * 0.8 + l.phase) * l.sway, l.y);
    }
    if (!reduced) {
      nextBurst -= dt;
      if (nextBurst <= 0) {
        burst();
        nextBurst = 0.7 + Math.random() * 0.8;
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.max) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy += 90 * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = 1 - s.life / s.max;
        ctx.globalAlpha = k;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.6 * k + 0.6, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  window.addEventListener('resize', resize);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
  };
}

function verseBlock(lines: readonly string[]): HTMLElement {
  return h('div', { class: 'secret-verse' }, ...lines.map((l) => h('p', {}, l)));
}

/** Menu viewer for the secret painting, available once the True Ending has been reached. */
export function showTuLinhPaintingModal(root: HTMLElement): void {
  openModal(root, {
    label: 'Tranh Tứ Linh Chầu Đình',
    modalClass: 'secret-painting-modal',
    build: (close) => {
      const closeBtn = button('<span>Đóng</span>', 'primary', close);
      return {
        body: [
          h('div', { class: 'secret-ending-kicker' }, 'Tranh bí mật'),
          h('h2', { class: 'modal-title secret-ending-title' }, 'Tứ Linh Chầu Đình'),
          renderTuLinhPainting(),
          verseBlock(TRUE_ENDING_VERSE),
          h('div', { class: 'modal-actions' }, closeBtn),
        ],
        focus: closeBtn,
      };
    },
  });
}

export function showSecretEnding(root: HTMLElement, opts: SecretEndingOptions): void {
  const { trueEnding, firstTrueEnding, reduced, onDone } = opts;
  const sky = h('canvas', { class: 'secret-ending-sky', 'aria-hidden': 'true' });
  const card = h('div', { class: 'secret-ending-card panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Phá đảo Đêm Hội Ngọc Vực' });
  const overlay = h('div', { class: `overlay secret-ending${reduced ? ' is-reduced' : ''}` }, sky, card);
  root.appendChild(overlay);
  const stop = startCelebration(sky, reduced);
  audio.play('win');
  audio.playJadeChime(16);

  const finish = (): void => {
    stop();
    overlay.remove();
    onDone();
  };

  const pageVictory = (): void => {
    card.replaceChildren(
      h('div', { class: 'secret-ending-kicker' }, 'Đêm Hội Ngọc Vực'),
      h('h2', { class: 'modal-title secret-ending-title' }, 'Kinh Thành Bình An'),
      h('p', { class: 'secret-ending-sub' }, 'Pháo hoa giấy nở rộ, đèn trời bay kín trời Kinh Thành.'),
      verseBlock(VICTORY_VERSE),
      h('div', { class: 'modal-actions' }, button('<span>Tiếp tục</span>', 'primary', trueEnding ? pageTrueEnding : finish)),
    );
  };

  const pageTrueEnding = (): void => {
    const tableau = createTuLinhTableau(reduced);
    const verse = verseBlock(TRUE_ENDING_VERSE);
    verse.classList.add('is-hidden');
    card.replaceChildren(
      h('div', { class: 'secret-ending-kicker' }, firstTrueEnding ? 'Mở khoá tranh bí mật' : 'True Ending'),
      h('h2', { class: 'modal-title secret-ending-title' }, 'Tứ Linh Chầu Đình'),
      tableau.el,
      verse,
      h('div', { class: 'modal-actions' }, button('<span>Tiếp tục</span>', 'primary', finish)),
    );
    tableau.play(() => {
      audio.playJadeChime(16);
      verse.classList.remove('is-hidden');
    });
  };

  pageVictory();
}
