import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { ArtDecoder, ArtService, parseArtFail } from '../src/art/art-service';
import { ART, ART_TIMEOUT_MS } from '../src/data/art';

const KB = 1024;
const pub = (p: string): string => join(process.cwd(), 'public', p);

/** Trần theo Bảng G của requirement v1.0 — viết cứng ở đây để ai nới hằng số trong src/data/art.ts cũng bị bắt. */
const CEILING_KB: Record<string, number> = { menu: 250, story: 220, enemy: 30, tower: 30, map: 250, og: 300, tulinh: 30, ending: 220 };
const BOSS_CEILING_KB = 60;

describe('Ngân sách ảnh độc lập với hằng số trong mã (V1-ART-05, 06)', () => {
  const entries = Object.entries(ART);

  it('mỗi file ≤ trần Bảng G (boss 60 KB)', () => {
    for (const [id, e] of entries) {
      const max = id === 'enemy-boss' || id.startsWith('enemy-boss-') ? BOSS_CEILING_KB : CEILING_KB[e.group];
      expect(max, `nhóm ${e.group} chưa có trần trong test`).toBeDefined();
      expect(statSync(pub(e.path)).size, id).toBeLessThanOrEqual(max * KB);
    }
  });

  it('tổng public/art/ (không tính OG) ≤ 1.9 MB; nền menu — phần duy nhất tải trước Menu — ≤ 250 KB', () => {
    const artOnly = entries.filter(([, e]) => e.group !== 'og');
    const total = artOnly.reduce((s, [, e]) => s + statSync(pub(e.path)).size, 0);
    expect(total).toBeLessThanOrEqual(1.9 * 1024 * KB);
    const menu = entries.filter(([, e]) => e.group === 'menu');
    expect(menu).toHaveLength(1);
    expect(statSync(pub(menu[0][1].path)).size).toBeLessThanOrEqual(250 * KB);
  });

  it('định dạng THẬT của file: ảnh trong game là WebP, ảnh OG là JPEG (không chỉ đúng đuôi)', async () => {
    for (const [id, e] of entries) {
      const meta = await sharp(pub(e.path)).metadata();
      expect(meta.format, id).toBe(e.group === 'og' ? 'jpeg' : 'webp');
    }
  });

  it('tên file có hậu tố -vN, chữ thường không dấu; alt không chứa tên riêng nhân vật/làng', () => {
    const names = ['Trúc Nguyệt', 'Mộc', 'Bé Sen', 'Cụ Từ', 'Mộng', 'Bác Thạch', 'Cô Điệp'];
    for (const [id, e] of entries) {
      expect(e.path, id).toMatch(/-v\d+\.(webp|jpg)$/);
      expect(e.path, id).toBe(e.path.toLowerCase());
      expect(e.path, id).toMatch(/^[a-z0-9/.-]+$/);
      for (const n of names) expect(e.alt, `${id} alt chứa "${n}"`).not.toContain(n);
    }
  });

  it('public/_headers: /art/* và /og/* cache dài hạn immutable; HTML no-cache', () => {
    const h = readFileSync(pub('_headers'), 'utf8');
    const block = (path: string): string => {
      const i = h.split('\n').findIndex((l) => l.trim() === path);
      expect(i, `thiếu ${path}`).toBeGreaterThanOrEqual(0);
      return h.split('\n')[i + 1] ?? '';
    };
    expect(block('/art/*')).toMatch(/max-age=31536000.*immutable/);
    expect(block('/og/*')).toMatch(/max-age=31536000.*immutable/);
    expect(block('/assets/*')).toMatch(/immutable/);
    expect(block('/index.html')).toMatch(/no-cache/);
  });

  it('LICENSE-ART.md có trong public/art và nói rõ không thuộc MIT', () => {
    const t = readFileSync(pub('art/LICENSE-ART.md'), 'utf8');
    expect(t).toMatch(/không.*MIT/i);
  });
});

describe('Dự phòng khi lỗi ảnh — mọi id trong manifest (V1-ART-03)', () => {
  const ids = Object.keys(ART);
  const makeDecoder = (impl: (url: string) => Promise<void>): ArtDecoder & { calls: string[] } => {
    const calls: string[] = [];
    return { calls, decode: (u) => { calls.push(u); return impl(u); } };
  };
  const make = (d: ArtDecoder, forcedFail?: ReturnType<typeof parseArtFail>) =>
    new ArtService(ART, d, { enabled: true, forcedFail, timeoutMs: ART_TIMEOUT_MS, resolveUrl: (p) => `./${p}` });

  it('artfail=all: mọi ảnh → null, không có request nào', async () => {
    const d = makeDecoder(() => Promise.resolve());
    const s = make(d, parseArtFail('?debug=1&artfail=all'));
    for (const id of ids) expect(await s.request(id)).toBeNull();
    expect(d.calls).toEqual([]);
  });

  it('artfail theo id chỉ chặn đúng id đó; id khác vẫn tải được', async () => {
    const d = makeDecoder(() => Promise.resolve());
    const s = make(d, parseArtFail('?debug=1&artfail=enemy-rat,menu-bg'));
    expect(await s.request('enemy-rat')).toBeNull();
    expect(await s.request('menu-bg')).toBeNull();
    expect(await s.request('enemy-tiger')).toMatch(/enemy-tiger-v1\.webp$/);
    expect(d.calls).toHaveLength(1);
  });

  it('không có debug=1 thì artfail bị bỏ qua (người chơi thường không giả lập được lỗi)', async () => {
    const d = makeDecoder(() => Promise.resolve());
    const s = make(d, parseArtFail('?artfail=all'));
    expect(await s.request('menu-bg')).not.toBeNull();
  });

  it('mọi ảnh lỗi giải mã/404 → null, không ném lỗi ra ngoài (không js_error)', async () => {
    const d = makeDecoder(() => Promise.reject(new Error('404')));
    const s = make(d);
    for (const id of ids) await expect(s.request(id)).resolves.toBeNull();
  });
});
