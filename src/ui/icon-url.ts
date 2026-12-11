import { renderIcon } from '../game/render';

const cache = new Map<string, string>();

/** Biểu tượng vẽ bằng code (tháp, quái, đình…) dưới dạng data URL, có nhớ lại theo loại + cỡ. */
export function iconUrl(kind: Parameters<typeof renderIcon>[0], size = 64): string {
  const key = `${kind}|${size}`;
  let url = cache.get(key);
  if (!url) {
    url = renderIcon(kind, size).toDataURL();
    cache.set(key, url);
  }
  return url;
}
