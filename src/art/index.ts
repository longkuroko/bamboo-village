import { ART, ART_TIMEOUT_MS } from '../data/art';
import { FEATURES } from '../data/features';
import { ArtDecoder, ArtService, parseArtFail } from './art-service';

/** Giải mã bằng `Image.decode()` — chỉ hiện ảnh khi đã giải mã xong, không nháy nửa ảnh. */
class BrowserDecoder implements ArtDecoder {
  async decode(url: string): Promise<void> {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
  }
}

/** Dịch vụ ảnh dùng chung của game (cờ, debug, địa chỉ lấy từ môi trường trình duyệt). */
export const art = new ArtService(ART, new BrowserDecoder(), {
  enabled: FEATURES.externalArt,
  forcedFail: parseArtFail(location.search),
  timeoutMs: ART_TIMEOUT_MS,
  resolveUrl: (path) => `${import.meta.env.BASE_URL}${path}`,
});
