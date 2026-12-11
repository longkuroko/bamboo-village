import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArtDecoder, ArtService, ArtServiceOptions, parseArtFail } from '../src/art/art-service';
import type { ArtManifest } from '../src/data/art';

const manifest: ArtManifest = {
  'enemy-rat': { group: 'enemy', path: 'art/enemies/enemy-rat-v1.webp', w: 256, h: 256, alt: 'Chuột' },
  'menu-bg': { group: 'menu', path: 'art/menu/menu-bg-v1.webp', w: 1920, h: 1080, alt: 'Nền' },
};

class FakeDecoder implements ArtDecoder {
  calls: string[] = [];
  pending: { url: string; ok: () => void; fail: () => void }[] = [];
  decode(url: string): Promise<void> {
    this.calls.push(url);
    return new Promise((resolve, reject) => {
      this.pending.push({ url, ok: resolve, fail: () => reject(new Error('lỗi')) });
    });
  }
}

const opts = (o: Partial<ArtServiceOptions> = {}): ArtServiceOptions => ({
  enabled: true, timeoutMs: 3000, resolveUrl: (p) => `/${p}`, ...o,
});

describe('Chọn ảnh / dự phòng (V1-ART-03)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('ảnh có và giải mã xong → trả địa chỉ', async () => {
    const dec = new FakeDecoder();
    const svc = new ArtService(manifest, dec, opts());
    const p = svc.request('enemy-rat');
    dec.pending[0].ok();
    await expect(p).resolves.toBe('/art/enemies/enemy-rat-v1.webp');
    expect(svc.readyUrl('enemy-rat')).toBe('/art/enemies/enemy-rat-v1.webp');
  });

  it('404 hoặc lỗi giải mã → null (dùng dự phòng), lần sau không tải lại', async () => {
    const dec = new FakeDecoder();
    const svc = new ArtService(manifest, dec, opts());
    const p = svc.request('enemy-rat');
    dec.pending[0].fail();
    await expect(p).resolves.toBeNull();
    await expect(svc.request('enemy-rat')).resolves.toBeNull();
    expect(dec.calls).toHaveLength(1);
  });

  it('quá 3 s → null; ảnh tới muộn không đổi kết quả đã trả nhưng lần sau dùng được', async () => {
    const dec = new FakeDecoder();
    const svc = new ArtService(manifest, dec, opts());
    const p = svc.request('enemy-rat');
    await vi.advanceTimersByTimeAsync(3001);
    await expect(p).resolves.toBeNull();
    expect(svc.readyUrl('enemy-rat')).toBeNull();
    dec.pending[0].ok();
    await vi.advanceTimersByTimeAsync(0);
    await expect(svc.request('enemy-rat')).resolves.toBe('/art/enemies/enemy-rat-v1.webp');
    expect(dec.calls).toHaveLength(1);
  });

  it('id không có trong manifest → null, không request', async () => {
    const dec = new FakeDecoder();
    const svc = new ArtService(manifest, dec, opts());
    await expect(svc.request('enemy-ghost')).resolves.toBeNull();
    expect(dec.calls).toHaveLength(0);
  });

  it('cờ externalArt tắt → mọi ảnh null và 0 request (V1-ART-04)', async () => {
    const dec = new FakeDecoder();
    const svc = new ArtService(manifest, dec, opts({ enabled: false }));
    await expect(svc.request('menu-bg')).resolves.toBeNull();
    await expect(svc.request('enemy-rat')).resolves.toBeNull();
    expect(dec.calls).toHaveLength(0);
  });

  it('artfail giả lập lỗi: all hoặc theo id, không request', async () => {
    const dec = new FakeDecoder();
    const all = new ArtService(manifest, dec, opts({ forcedFail: 'all' }));
    await expect(all.request('menu-bg')).resolves.toBeNull();
    const some = new ArtService(manifest, dec, opts({ forcedFail: new Set(['enemy-rat']) }));
    await expect(some.request('enemy-rat')).resolves.toBeNull();
    expect(some.has('menu-bg')).toBe(true);
    expect(dec.calls).toHaveLength(0);
  });
});

describe('parseArtFail (V1-ART-03)', () => {
  it('chỉ có tác dụng khi debug=1', () => {
    expect(parseArtFail('?artfail=all')).toEqual(new Set());
    expect(parseArtFail('?debug=1&artfail=all')).toBe('all');
    expect(parseArtFail('?debug=1&artfail=enemy-rat, menu-bg')).toEqual(new Set(['enemy-rat', 'menu-bg']));
    expect(parseArtFail('?debug=1')).toEqual(new Set());
  });
});
