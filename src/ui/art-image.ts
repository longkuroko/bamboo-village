import type { ArtService } from '../art/art-service';
import { h } from './dom';

/**
 * Hiện ảnh minh hoạ ngoài bằng `<img>` trong lớp HTML (không bao giờ vẽ vào canvas trận — V1-ART-02).
 * Chỉ gắn vào `host` khi đã giải mã xong; lỗi/quá hạn/cờ tắt → không gắn gì và trả false để nơi gọi
 * dùng bản dự phòng bằng code (V1-ART-03). Trả true nếu đã hiện ảnh.
 */
export async function mountArtImage(
  art: ArtService, id: string, host: HTMLElement, className: string,
): Promise<boolean> {
  const url = await art.request(id);
  if (!url) return false;
  host.append(h('img', { class: className, src: url, alt: art.alt(id), decoding: 'async', draggable: 'false' }));
  return true;
}
