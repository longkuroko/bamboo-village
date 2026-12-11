/**
 * Kiểm ảnh minh hoạ ngoài (V1-ART-01, V1-ART-05, V1-ART-07): manifest ↔ file thật, tên, kích thước,
 * trần dung lượng theo Bảng G, giấy phép. Chạy không cần mạng/trình duyệt. Dùng bởi `npm run check:art` và Vitest.
 */
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';
import {
  ART, ART_GROUPS, ART_TOTAL_MAX_BYTES, ArtManifest, DIST_MAX_BYTES, MENU_PRELOAD_MAX_BYTES,
} from '../src/data/art';

export interface ArtRow {
  id: string;
  path: string;
  bytes: number;
  maxBytes: number;
  w: number;
  h: number;
}

export interface ArtReport {
  rows: ArtRow[];
  /** tổng `public/art/` (không tính ảnh OG) */
  artBytes: number;
  distBytes: number | null;
  errors: string[];
}

const LICENSE_FILE = 'art/LICENSE-ART.md';

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]);
}

const toPosix = (p: string): string => p.split('\\').join('/');
const kb = (n: number): string => `${(n / 1024).toFixed(1)} KB`;

export interface AuditOptions {
  /** thư mục gốc dự án */
  root: string;
  manifest?: ArtManifest;
  /** kiểm cả `dist/` (chạy sau build) */
  includeDist?: boolean;
}

export async function auditArt(opts: AuditOptions): Promise<ArtReport> {
  const manifest = opts.manifest ?? ART;
  const pub = join(opts.root, 'public');
  const errors: string[] = [];
  const rows: ArtRow[] = [];
  const groupBytes = new Map<string, number>();

  for (const [id, e] of Object.entries(manifest)) {
    const spec = ART_GROUPS[e.group];
    const file = join(pub, e.path);
    const m = e.path.match(/^(.+)\/([a-z0-9-]+)-v(\d+)\.(webp|jpg)$/);
    if (!m || m[1] !== spec.dir || m[4] !== spec.ext || `${e.group}-${id.slice(e.group.length + 1)}` !== m[2] || id !== m[2]) {
      errors.push(`${id}: tên/thư mục không đúng quy cách <nhóm>-<id>-v<N>.${spec.ext} trong ${spec.dir}/ (${e.path})`);
    }
    if (e.maxBytes === undefined && (e.w !== spec.w || e.h !== spec.h)) {
      errors.push(`${id}: kích thước manifest ${e.w}×${e.h} không khớp Bảng G ${spec.w}×${spec.h}`);
    }
    if (!existsSync(file)) {
      errors.push(`${id}: thiếu file ${e.path}`);
      continue;
    }
    const bytes = statSync(file).size;
    const meta = await sharp(file).metadata();
    if (meta.width !== e.w || meta.height !== e.h) {
      errors.push(`${id}: file thật ${meta.width}×${meta.height} không khớp manifest ${e.w}×${e.h}`);
    }
    const max = e.maxBytes ?? spec.maxBytes;
    if (bytes > max) errors.push(`${id}: ${kb(bytes)} vượt trần ${kb(max)} — báo Kuroko để chủ nhân xuất lại ảnh`);
    if (e.group === 'menu' && bytes > MENU_PRELOAD_MAX_BYTES) {
      errors.push(`${id}: ${kb(bytes)} vượt phần tải thêm trước Menu chính ${kb(MENU_PRELOAD_MAX_BYTES)}`);
    }
    groupBytes.set(e.group, (groupBytes.get(e.group) ?? 0) + bytes);
    rows.push({ id, path: e.path, bytes, maxBytes: max, w: meta.width ?? 0, h: meta.height ?? 0 });
  }

  for (const [group, bytes] of groupBytes) {
    const max = ART_GROUPS[group as keyof typeof ART_GROUPS].groupMaxBytes;
    if (bytes > max) errors.push(`nhóm ${group}: ${kb(bytes)} vượt trần nhóm ${kb(max)}`);
  }

  const known = new Set(Object.values(manifest).map((e) => e.path));
  for (const dir of ['art', 'og']) {
    for (const f of walk(join(pub, dir))) {
      const rel = toPosix(relative(pub, f));
      if (rel !== LICENSE_FILE && !known.has(rel)) errors.push(`file ${rel} không có trong manifest`);
    }
  }

  const artBytes = walk(join(pub, 'art')).filter((f) => !f.endsWith('LICENSE-ART.md'))
    .reduce((s, f) => s + statSync(f).size, 0);
  if (artBytes > ART_TOTAL_MAX_BYTES) errors.push(`tổng public/art/ ${kb(artBytes)} vượt ${kb(ART_TOTAL_MAX_BYTES)}`);

  if (rows.length && !existsSync(join(pub, LICENSE_FILE))) errors.push(`thiếu public/${LICENSE_FILE} (V1-ART-07)`);

  let distBytes: number | null = null;
  const dist = join(opts.root, 'dist');
  if (opts.includeDist && existsSync(dist)) {
    distBytes = walk(dist).reduce((s, f) => s + statSync(f).size, 0);
    if (distBytes > DIST_MAX_BYTES) errors.push(`dist/ ${kb(distBytes)} vượt ${kb(DIST_MAX_BYTES)}`);
    if (rows.length && !existsSync(join(dist, LICENSE_FILE))) errors.push(`thiếu dist/${LICENSE_FILE}`);
  }
  return { rows, artBytes, distBytes, errors };
}
