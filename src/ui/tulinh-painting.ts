/**
 * The secret Đông Hồ painting "Tứ Linh Chầu Đình" drawn on a canvas, plus its animated reveal:
 * the four guardians fly in along curved paths, land around the Thái Hoà palace, and the scene settles into
 * exactly the same frame the static painting shows.
 */
import { art } from '../art';
import { audio } from '../core/audio';
import type { GuardianId } from '../data/level-secret';
import { drawPalaceThaiHoa } from '../game/scenery/palace-thai-hoa';
import { TULINH_IMAGE_PATHS } from '../game/tulinh-images';
import { mountArtImage } from './art-image';
import { h } from './dom';

import {
  CX, CY, FINAL_T, FLY_DUR, FLY_START, FLY_STAGGER, H, LAND_ALL, ORDER, REVEAL_SEC, SLOTS, TAU, TITLE_DELAY, W,
  clamp01, easeOut, guardianPose,
} from './tulinh-timeline';
import type { Pose, Slot } from './tulinh-timeline';

type ImageMap = ReadonlyMap<GuardianId, HTMLImageElement>;

function ready(img: HTMLImageElement | undefined): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}

function drawBackdrop(ctx: CanvasRenderingContext2D): void {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1B2A4A');
  bg.addColorStop(1, '#2C3E66');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(243, 203, 107, 0.12)';
  ctx.beginPath();
  ctx.arc(CX, CY, 150, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6C7D5A';
  ctx.fillRect(14, 262, W - 28, H - 276);
}

function drawFrame(ctx: CanvasRenderingContext2D): void {
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#B5392B';
  ctx.strokeRect(5, 5, W - 10, H - 10);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#F3CB6B';
  ctx.strokeRect(14, 14, W - 28, H - 28);
}

function drawPalace(ctx: CanvasRenderingContext2D, t: number): void {
  ctx.save();
  ctx.translate(CX - 64 * 1.1, 78);
  ctx.scale(1.1, 1.1);
  drawPalaceThaiHoa(ctx, 0, 0, t, 9);
  ctx.restore();
}

function drawGuardian(ctx: CanvasRenderingContext2D, img: HTMLImageElement, slot: Slot, p: Pose): void {
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.translate(p.x, p.y);
  ctx.scale(slot.flip ? -p.scale : p.scale, p.scale);
  ctx.drawImage(img, -62, -62, 124, 124);
  ctx.restore();
}

/** Golden comet tail: earlier poses of a flying guardian drawn as fading dots. */
function drawTrail(ctx: CanvasRenderingContext2D, id: GuardianId, t: number): void {
  for (let k = 1; k <= 7; k++) {
    const p = guardianPose(id, t - k * 0.05);
    if (!p || p.u >= 1) continue;
    ctx.globalAlpha = (1 - k / 8) * 0.55 * p.alpha;
    ctx.fillStyle = '#F3CB6B';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9 - k, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Expanding gold ring at a landing spot, or around the palace for the finale. */
function drawRing(ctx: CanvasRenderingContext2D, x: number, y: number, age: number, maxR: number): void {
  if (age < 0 || age > 0.9) return;
  const k = age / 0.9;
  ctx.globalAlpha = (1 - k) * 0.8;
  ctx.lineWidth = 3 * (1 - k) + 1;
  ctx.strokeStyle = '#FFE9A8';
  ctx.beginPath();
  ctx.arc(x, y, 12 + maxR * easeOut(k), 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawTitle(ctx: CanvasRenderingContext2D, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#F3CB6B';
  ctx.font = '700 18px "Sarabun", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TỨ LINH CHẦU ĐÌNH', CX, H - 30);
  ctx.globalAlpha = 1;
}

/** Draws the whole scene at animation time `t`; any `t >= REVEAL_SEC` gives the final painting. */
function drawScene(ctx: CanvasRenderingContext2D, images: ImageMap, t: number): void {
  drawBackdrop(ctx);
  drawPalace(ctx, t >= REVEAL_SEC ? 0 : t);
  for (const id of ORDER) drawTrail(ctx, id, t);
  for (const id of ORDER) {
    const img = images.get(id);
    const p = guardianPose(id, t);
    if (ready(img) && p) drawGuardian(ctx, img, SLOTS[id], p);
  }
  for (const id of ORDER) {
    const landed = FLY_START + FLY_STAGGER * ORDER.indexOf(id) + FLY_DUR;
    drawRing(ctx, SLOTS[id].x, SLOTS[id].y + 40, t - landed, 50);
  }
  drawRing(ctx, CX, CY + 20, t - LAND_ALL, 210);
  drawFrame(ctx);
  drawTitle(ctx, clamp01((t - LAND_ALL - TITLE_DELAY) / 0.9));
}

function loadImages(onLoad: () => void): ImageMap {
  const map = new Map<GuardianId, HTMLImageElement>();
  for (const id of ORDER) {
    const img = new Image();
    img.onload = onLoad;
    img.src = TULINH_IMAGE_PATHS[id];
    map.set(id, img);
  }
  return map;
}

function createCanvas(): HTMLCanvasElement {
  return h('canvas', { class: 'secret-painting', width: W, height: H, role: 'img', 'aria-label': 'Tranh Đông Hồ Tứ Linh Chầu Đình' });
}

const PAINTING_ART_ID = 'ending-tu-linh-chau-dinh';

/**
 * Frame holding the code-drawn canvas (fallback and animation stage) and, on top of it, the illustrated painting
 * once the external image has loaded. If the image is unavailable the code-drawn scene simply stays visible.
 */
function createFrame(canvas: HTMLCanvasElement): { el: HTMLElement; photo: Promise<HTMLImageElement | null> } {
  const el = h('div', { class: 'secret-painting-frame' }, canvas);
  const photo = mountArtImage(art, PAINTING_ART_ID, el, 'secret-painting-photo').then(
    (ok) => (ok ? el.querySelector<HTMLImageElement>('.secret-painting-photo') : null),
  );
  return { el, photo };
}

/** The static painting, shown again from the menu. */
export function renderTuLinhPainting(): HTMLElement {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const { el, photo } = createFrame(canvas);
  if (ctx) {
    const images = loadImages(() => drawScene(ctx, images, FINAL_T));
    drawScene(ctx, images, FINAL_T);
  }
  void photo.then((img) => img?.classList.add('is-shown', 'is-instant'));
  return el;
}

export interface TableauHandle {
  el: HTMLElement;
  /** starts the flight animation; `onDone` fires when the painting has fully settled */
  play(onDone: () => void): void;
}

/** The animated reveal. With `reduced` it jumps straight to the final painting. */
export function createTuLinhTableau(reduced: boolean): TableauHandle {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');
  const { el, photo } = createFrame(canvas);
  const images: ImageMap = loadImages(() => undefined);
  /** the flight is over: fade the illustrated painting in over the code-drawn scene */
  const reveal = (): void => {
    void photo.then((img) => img?.classList.add('is-shown'));
  };
  const play = (onDone: () => void): void => {
    if (!ctx) {
      reveal();
      onDone();
      return;
    }
    if (reduced) {
      drawScene(ctx, images, FINAL_T);
      void photo.then((img) => img?.classList.add('is-shown', 'is-instant'));
      onDone();
      return;
    }
    const began = performance.now();
    const landedPlayed = new Set<GuardianId>();
    const frame = (now: number): void => {
      if (!canvas.isConnected) return;
      const t = (now - began) / 1000;
      drawScene(ctx, images, t);
      for (const id of ORDER) {
        const landed = FLY_START + FLY_STAGGER * ORDER.indexOf(id) + FLY_DUR;
        if (t >= landed && !landedPlayed.has(id)) {
          landedPlayed.add(id);
          audio.play(id);
        }
      }
      if (t >= REVEAL_SEC) {
        drawScene(ctx, images, FINAL_T);
        reveal();
        onDone();
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  return { el, play };
}
