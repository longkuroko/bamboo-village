/**
 * Nạp ảnh sprite 4 Boss Độc Quyền Màn Ẩn Cuối (`.webp` nền trong suốt) cho Canvas & HUD.
 * Tách riêng khỏi `src/art/` để tuân thủ luật cô lập manifest (V1-ART-02).
 */
import type { EnemyKind } from '../data/enemies';

export type SecretBossKind =
  | 'boss-ancient-tree'
  | 'boss-mask-white'
  | 'boss-mask-red'
  | 'boss-nine-tail';

const BASE = import.meta.env.BASE_URL ?? './';

export const SECRET_BOSS_IMAGE_PATHS: Record<SecretBossKind, string> = {
  'boss-ancient-tree': `${BASE}art/enemies/enemy-boss-ancient-tree-v1.webp`,
  'boss-mask-white': `${BASE}art/enemies/enemy-boss-mask-white-v1.webp`,
  'boss-mask-red': `${BASE}art/enemies/enemy-boss-mask-red-v1.webp`,
  'boss-nine-tail': `${BASE}art/enemies/enemy-boss-nine-tail-v1.webp`,
};

export function isSecretBossKind(kind: EnemyKind): kind is SecretBossKind {
  return kind === 'boss-ancient-tree'
    || kind === 'boss-mask-white'
    || kind === 'boss-mask-red'
    || kind === 'boss-nine-tail';
}

const cache = new Map<SecretBossKind, HTMLImageElement>();

export function preloadSecretBossImages(): void {
  if (typeof Image === 'undefined') return;
  for (const kind of Object.keys(SECRET_BOSS_IMAGE_PATHS) as SecretBossKind[]) {
    if (cache.has(kind)) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = SECRET_BOSS_IMAGE_PATHS[kind];
    cache.set(kind, img);
  }
}

export function getSecretBossImage(kind: SecretBossKind): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = cache.get(kind);
  if (!img) {
    preloadSecretBossImages();
    img = cache.get(kind);
  }
  if (!img || !img.complete || img.naturalWidth <= 0) return null;
  return img;
}
