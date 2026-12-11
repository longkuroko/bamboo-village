import type { ArtManifest } from '../data/art';

/** Giải mã ảnh; từ chối (reject) khi 404 hoặc lỗi giải mã. Tách ra để thử logic không cần trình duyệt. */
export interface ArtDecoder {
  decode(url: string): Promise<void>;
}

export interface ArtServiceOptions {
  /** cờ `externalArt` (V1-ART-04): false → không có ảnh nào, 0 request */
  enabled: boolean;
  /** `?debug=1&artfail=` (V1-ART-03): giả lập lỗi tải */
  forcedFail?: ReadonlySet<string> | 'all';
  timeoutMs: number;
  resolveUrl(path: string): string;
}

type LoadState = 'loading' | 'ready' | 'failed';

interface Loading {
  state: LoadState;
  url: string;
  done: Promise<void>;
}

/**
 * Tải lười + dự phòng cho ảnh minh hoạ ngoài (V1-ART-02/03/04).
 * Kết quả `null` = hãy dùng bản dự phòng bằng code. Ảnh tới muộn sau hạn không đổi kết quả đã trả;
 * chỉ lần `request` sau mới dùng được (ảnh không đổi giữa chừng màn đang hiện).
 */
export class ArtService {
  private loads = new Map<string, Loading>();

  constructor(
    private manifest: ArtManifest,
    private decoder: ArtDecoder,
    private opts: ArtServiceOptions,
  ) {}

  /** Có thể thử tải ảnh này không (có trong manifest, cờ bật, không bị giả lập lỗi). */
  has(id: string): boolean {
    if (!this.opts.enabled || !(id in this.manifest)) return false;
    const f = this.opts.forcedFail;
    return !(f === 'all' || f?.has(id));
  }

  alt(id: string): string {
    return this.manifest[id]?.alt ?? '';
  }

  /** Địa chỉ ảnh nếu đã giải mã xong, ngược lại null (không bắt đầu tải). */
  readyUrl(id: string): string | null {
    const l = this.loads.get(id);
    return l?.state === 'ready' ? l.url : null;
  }

  /** Bắt đầu tải (nếu chưa) và trả địa chỉ ảnh khi sẵn sàng, hoặc null nếu lỗi/quá hạn/không có. */
  request(id: string): Promise<string | null> {
    if (!this.has(id)) return Promise.resolve(null);
    const load = this.start(id);
    if (load.state === 'ready') return Promise.resolve(load.url);
    if (load.state === 'failed') return Promise.resolve(null);
    return new Promise<string | null>((resolve) => {
      const timer = setTimeout(() => resolve(null), this.opts.timeoutMs);
      void load.done.then(() => {
        clearTimeout(timer);
        resolve(load.state === 'ready' ? load.url : null);
      });
    });
  }

  private start(id: string): Loading {
    const existing = this.loads.get(id);
    if (existing) return existing;
    const load: Loading = { state: 'loading', url: this.opts.resolveUrl(this.manifest[id].path), done: Promise.resolve() };
    load.done = this.decoder.decode(load.url).then(
      () => { load.state = 'ready'; },
      () => { load.state = 'failed'; },
    );
    this.loads.set(id, load);
    return load;
  }
}

/** `?debug=1&artfail=all` hoặc `artfail=id,id` → tập id bị giả lập lỗi; không có `debug=1` thì bỏ qua. */
export function parseArtFail(search: string): ReadonlySet<string> | 'all' {
  const q = new URLSearchParams(search);
  if (q.get('debug') !== '1') return new Set();
  const raw = (q.get('artfail') ?? '').trim();
  if (raw === 'all') return 'all';
  return new Set(raw.split(',').map((s) => s.trim()).filter(Boolean));
}
