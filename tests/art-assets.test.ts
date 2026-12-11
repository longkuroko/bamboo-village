import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditArt } from '../scripts/art-audit';
import { ART } from '../src/data/art';

describe('Ảnh minh hoạ ngoài (V1-ART-01, V1-ART-05)', () => {
  it('manifest khớp file thật: tên, kích thước Bảng G, trần dung lượng, không file thừa', async () => {
    const report = await auditArt({ root: process.cwd() });
    expect(report.errors).toEqual([]);
    expect(report.rows).toHaveLength(Object.keys(ART).length);
  });

  it('báo lỗi khi manifest trỏ tới file không có và khi có file thừa trong public/art', async () => {
    const root = mkdtempSync(join(tmpdir(), 'art-'));
    try {
      mkdirSync(join(root, 'public/art/menu'), { recursive: true });
      writeFileSync(join(root, 'public/art/menu/stray-v1.webp'), 'x');
      const report = await auditArt({
        root,
        manifest: { 'menu-bg': { group: 'menu', path: 'art/menu/menu-bg-v1.webp', w: 1920, h: 1080, alt: 'Nền' } },
      });
      expect(report.errors.some((e) => e.includes('thiếu file art/menu/menu-bg-v1.webp'))).toBe(true);
      expect(report.errors.some((e) => e.includes('stray-v1.webp không có trong manifest'))).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('không dùng drawImage cho ảnh minh hoạ trong code trận (V1-ART-02)', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/game/render.ts', 'utf8');
    expect(src).not.toMatch(/art\b.*drawImage|drawImage.*\bart\b/);
    expect(src).not.toMatch(/from '\.\.\/art/);
  });
});
