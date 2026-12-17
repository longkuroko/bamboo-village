/**
 * Nạp ảnh sprite Tứ Linh (`.webp` nền trong suốt) dùng cho hoạt ảnh Flyview & Tứ Trụ trên Canvas.
 * Tách riêng khỏi `src/art/` để tuân thủ luật cô lập manifest (V1-ART-02).
 */
import type { GuardianId } from '../data/level-secret';

const BASE = import.meta.env.BASE_URL ?? './';

export const TULINH_IMAGE_PATHS: Record<GuardianId, string> = {
  kimQuy: `${BASE}art/tulinh/tulinh-kim-quy-v1.webp`,
  kyLan: `${BASE}art/tulinh/tulinh-ky-lan-v1.webp`,
  phuongHoang: `${BASE}art/tulinh/tulinh-phuong-hoang-v1.webp`,
  rongThan: `${BASE}art/tulinh/tulinh-rong-than-v1.webp`,
};

const cache = new Map<GuardianId, HTMLImageElement>();

export function preloadTulinhImages(): void {
  if (typeof Image === 'undefined') return;
  for (const id of Object.keys(TULINH_IMAGE_PATHS) as GuardianId[]) {
    if (cache.has(id)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = TULINH_IMAGE_PATHS[id];
    cache.set(id, img);
  }
}

export function getTulinhImage(id: GuardianId): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = cache.get(id);
  if (!img) {
    preloadTulinhImages();
    img = cache.get(id);
  }
  if (!img || !img.complete || img.naturalWidth <= 0) return null;
  return img;
}
