/**
 * Manifest ảnh minh hoạ ngoài (V1-ART-01) và số liệu Bảng G. Thiếu mục = không có ảnh đó.
 * Thêm/đổi ảnh: chạy `npm run make-art` (xem README) rồi sửa/ thêm một dòng ở `ART`;
 * đổi ảnh đã deploy = tăng hậu tố `-vN`, không ghi đè file cùng tên (V1-ART-06).
 */
export type ArtGroup = 'menu' | 'story' | 'enemy' | 'tower' | 'map' | 'og';

export interface ArtGroupSpec {
  /** thư mục trong `public/` */
  dir: string;
  ext: 'webp' | 'jpg';
  w: number;
  h: number;
  /** trần mỗi file (byte) */
  maxBytes: number;
  /** trần cả nhóm (byte) */
  groupMaxBytes: number;
}

const KB = 1024;

export const ART_GROUPS: Record<ArtGroup, ArtGroupSpec> = {
  menu: { dir: 'art/menu', ext: 'webp', w: 1920, h: 1080, maxBytes: 250 * KB, groupMaxBytes: 250 * KB },
  story: { dir: 'art/story', ext: 'webp', w: 1500, h: 1000, maxBytes: 220 * KB, groupMaxBytes: 660 * KB },
  enemy: { dir: 'art/enemies', ext: 'webp', w: 256, h: 256, maxBytes: 30 * KB, groupMaxBytes: 390 * KB },
  tower: { dir: 'art/towers', ext: 'webp', w: 256, h: 256, maxBytes: 30 * KB, groupMaxBytes: 120 * KB },
  map: { dir: 'art/map', ext: 'webp', w: 1920, h: 1080, maxBytes: 250 * KB, groupMaxBytes: 250 * KB },
  og: { dir: 'og', ext: 'jpg', w: 1200, h: 630, maxBytes: 300 * KB, groupMaxBytes: 300 * KB },
};

/** Tổng `public/art/` (không tính ảnh OG) và `dist/` — V1-ART-05. */
export const ART_TOTAL_MAX_BYTES = 1.9 * 1024 * KB;
export const DIST_MAX_BYTES = 3 * 1024 * KB;
/** Phần ảnh tải thêm trước Menu chính (chỉ nền menu) — V1-ART-05. */
export const MENU_PRELOAD_MAX_BYTES = 250 * KB;
/** Ảnh quá hạn này (ms) coi như lỗi → dùng dự phòng (V1-ART-03). */
export const ART_TIMEOUT_MS = 3000;

export interface ArtEntry {
  group: ArtGroup;
  /** đường dẫn tương đối trong `public/` */
  path: string;
  w: number;
  h: number;
  /** mô tả cho người dùng đọc màn hình; không chứa tên riêng nhân vật/làng */
  alt: string;
  /** trần riêng của file này (byte) khi khác trần nhóm — vd chân dung boss 60 KB */
  maxBytes?: number;
}

export type ArtManifest = Readonly<Record<string, ArtEntry>>;

/** Dựng mục manifest từ nhóm: `<nhóm>-<id>-v<N>.<đuôi>`, kích thước theo Bảng G (có thể ghi đè, vd boss 512). */
export function artEntry(
  group: ArtGroup, id: string, version: number, alt: string, override?: { w: number; h: number; maxBytes: number },
): [string, ArtEntry] {
  const spec = ART_GROUPS[group];
  const file = `${group}-${id}-v${version}.${spec.ext}`;
  return [`${group}-${id}`, { group, path: `${spec.dir}/${file}`, w: spec.w, h: spec.h, alt, ...override }];
}

export const ART: ArtManifest = Object.fromEntries([
  artEntry('menu', 'bg', 1, 'Làng quê đêm trăng, nhà tranh, luỹ tre và đom đóm'),
  artEntry('story', '01-mo-dau', 1, 'Lễ làng giao gậy trưởng làng, đàn chuột kéo tới ngoài sân đình'),
  artEntry('story', '02-ket-vung-1', 1, 'Thuồng luồng nổi lên giữa sông, dân làng đứng trên bờ'),
  artEntry('story', '03-sen-trau-mong', 1, 'Cô bé chăn trâu dẫn trâu xám buộc khăn đỏ qua cánh đồng khô nứt nẻ lúc trăng lên'),
  artEntry('enemy', 'rat', 1, 'Chuột đồng khổng lồ'),
  artEntry('enemy', 'wisp', 1, 'Ma trơi'),
  artEntry('enemy', 'tiger', 1, 'Cọp rừng'),
  artEntry('enemy', 'lizard', 1, 'Thằn lằn đá'),
  artEntry('enemy', 'snake', 1, 'Rắn con xanh lá uốn chữ S'),
  artEntry('enemy', 'venom', 1, 'Rắn độc'),
  artEntry('enemy', 'boar', 1, 'Lợn lòi đang lao về trước, bụi cuộn sau chân'),
  artEntry('enemy', 'boss', 1, 'Thuồng luồng con', { w: 512, h: 512, maxBytes: 60 * KB }),
  artEntry('enemy', 'bear', 1, 'Gấu ngựa ngực có vầng trăng trắng giơ tay vả'),
  artEntry('enemy', 'wasp', 1, 'Ong vò vẽ sọc vàng đen đang bay'),
  artEntry('enemy', 'boss-tiger', 1, 'Cọp lớn ba móng giơ vuốt với vòng bẫy đứt', { w: 512, h: 512, maxBytes: 60 * KB }),
  artEntry('enemy', 'shrimp', 1, 'Tôm binh cầm giáo sậy đi đều'),
  artEntry('tower', 'archer', 1, 'Chòi tre bốn cột mái tranh đặt nỏ lớn'),
  artEntry('tower', 'catapult', 1, 'Máy bắn đá khung gỗ cần tre có giỏ đựng đá'),
  artEntry('tower', 'drum', 1, 'Chòi mái tranh che trống đồng cổ cùng đôi dùi gỗ'),
  artEntry('tower', 'forge', 1, 'Lò rèn đất có ống bễ tre, lửa phẳng, đe và kìm'),
  artEntry('map', 'dong-bang', 1, 'Tranh bản đồ vùng đồng bằng gồm cổng làng, bến sông, đồng khô và gò đình'),
  artEntry('og', 'share', 1, 'Ba người dân sau luỹ tre đón cọp và chuột kéo tới'),
]);
