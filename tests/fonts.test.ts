import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CREDITS } from '../src/data/credits';

const OLD_FONT = /playfair|be[\s-]?vietnam/i;

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

describe('Font Alfa Slab One + Sarabun (V1-VIS-font)', () => {
  it('không còn tham chiếu font cũ trong src, package.json, vite.config.ts', () => {
    const files = [...listFiles('src'), 'package.json', 'vite.config.ts'];
    const hits = files.filter((f) => OLD_FONT.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });

  it('fonts.css chỉ nạp subset latin + vietnamese, không dùng woff cũ', () => {
    const css = readFileSync('src/fonts.css', 'utf8');
    expect(css).not.toMatch(/latin-ext|thai|\.woff['")]/);
    const faces = [...css.matchAll(/font-family: '([^']+)';[\s\S]*?font-weight: (\d+);/g)].map((m) => `${m[1]} ${m[2]}`);
    expect(new Set(faces)).toEqual(new Set(['Alfa Slab One 400', 'Sarabun 400', 'Sarabun 600', 'Sarabun 800']));
  });

  it('tiêu đề dùng Alfa Slab One chỉ ở độ đậm 400 (tránh đậm giả) và chặn font-synthesis', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).not.toMatch(/font:\s*[5-9]00[^;]*var\(--font-title\)/);
    expect(css).toMatch(/font-synthesis:\s*none/);
    expect(css).toMatch(/--font-title:\s*'Alfa Slab One'/);
    expect(css).toMatch(/--font-ui:\s*'Sarabun'/);
  });

  it('credits khai báo hai font và file giấy phép OFL gốc có trong gói', () => {
    expect(CREDITS.fonts.map((f) => f.name)).toEqual(['Alfa Slab One', 'Sarabun']);
    for (const pkg of ['alfa-slab-one', 'sarabun']) {
      expect(existsSync(join('node_modules/@fontsource', pkg, 'LICENSE'))).toBe(true);
    }
  });

  it('vite.config.ts phát đúng các file giấy phép mà credits trỏ tới (vào dist/licenses)', () => {
    const config = readFileSync('vite.config.ts', 'utf8');
    for (const f of CREDITS.fonts) expect(config).toContain(`'${f.file.replace('licenses/', '')}'`);
  });
});
