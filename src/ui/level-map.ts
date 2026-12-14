/**
 * Màn Chọn màn dạng Tranh bản đồ vùng Đồng bằng (V1-VIS-08, H14).
 * Tải `map-dong-bang-v1.webp` qua ArtService; nếu cờ `mapSelectPainting` tắt hoặc ảnh lỗi → dự phòng về lưới thẻ MVP.
 */
import type { ArtService } from '../art/art-service';
import type { LevelDef } from '../data/levels';
import { ICON, h } from './dom';

export interface MapPinCoord {
  /** % ngang trên ảnh bản đồ 16:9 */
  x: number;
  /** % dọc trên ảnh bản đồ 16:9 */
  y: number;
}

/** Toạ độ 4 địa danh khớp trực tiếp với `public/art/map/map-dong-bang-v1.webp`. */
export const DONG_BANG_PINS: Readonly<Record<number, MapPinCoord>> = {
  1: { x: 27, y: 74 }, // Cổng làng & ruộng lúa non (dưới trái)
  2: { x: 26, y: 42 }, // Bến sông & cây gạo hoa đỏ (giữa trái)
  3: { x: 68, y: 70 }, // Cánh đồng khô & giếng cạn (giữa phải)
  4: { x: 71, y: 31 }, // Gò đình & cây đa (trên phải)
};

export interface LevelMapOptions {
  levels: readonly LevelDef[];
  unlocked: number;
  stars: readonly number[];
  art: ArtService;
  onSelect(levelId: number): void;
  onLocked(levelId: number, el: HTMLElement): void;
  /** gọi khi ảnh bản đồ không tải được để quay lại lưới thẻ */
  onFallback(): void;
}

/** Dựng màn chọn màn dạng tranh bản đồ vùng Đồng bằng với 4 điểm ấn đỏ tương tác. */
export function buildLevelMapView(opts: LevelMapOptions): HTMLElement {
  const img = h('img', { class: 'region-map-img', alt: opts.art.alt('map-dong-bang') });
  const pathPoints = opts.levels
    .map((l) => DONG_BANG_PINS[l.id])
    .filter(Boolean)
    .map((p) => `${p.x},${p.y}`)
    .join(' ');
  const trail = h('div', {
    class: 'region-map-trail',
    'aria-hidden': 'true',
    html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><polyline points="${pathPoints}" fill="none" stroke="#2A1F17" stroke-width="0.65" stroke-dasharray="1.8 1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.65"/></svg>`,
  });

  const stage = h('div', { class: 'region-map-stage panel' }, img, trail);

  for (const L of opts.levels) {
    const pos = DONG_BANG_PINS[L.id] ?? { x: 20 * L.id, y: 50 };
    const locked = L.id > opts.unlocked;
    const earned = opts.stars[L.id - 1] ?? 0;
    const starRow = h('div', { class: 'map-pin-stars' });
    for (let k = 0; k < 3; k++) {
      starRow.append(h('span', { class: `star-slot${k < earned ? ' on' : ''}`, html: ICON.star }));
    }
    const pin = h('button', {
      type: 'button',
      class: `map-pin${locked ? ' locked' : ''}${L.id === opts.unlocked ? ' current' : ''}`,
      'aria-disabled': String(locked),
      'aria-label': `Màn ${L.id}: ${L.name}${locked ? ' (đang khoá)' : `, ${earned} sao`}`,
    },
      h('span', { class: 'map-pin-seal' }, locked ? h('span', { class: 'map-pin-lock', html: ICON.lock }) : `${L.id}`),
      h('span', { class: 'map-pin-card' },
        h('span', { class: 'map-pin-name' }, L.name),
        starRow,
      ),
    );
    pin.style.left = `${pos.x}%`;
    pin.style.top = `${pos.y}%`;
    pin.addEventListener('click', () => {
      if (locked) opts.onLocked(L.id, pin);
      else opts.onSelect(L.id);
    });
    stage.append(pin);
  }

  let alive = true;
  void opts.art.request('map-dong-bang').then((url) => {
    if (!alive) return;
    if (!url) {
      alive = false;
      opts.onFallback();
      return;
    }
    img.src = url;
    stage.classList.add('loaded');
  });

  return h('div', { class: 'region-map-wrap' }, stage);
}
