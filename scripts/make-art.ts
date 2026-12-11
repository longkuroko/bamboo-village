/**
 * Chuyển ảnh PNG nguồn (bộ Gemini do chủ nhân giao) → WebP/JPG đúng kích thước, dưới trần Bảng G,
 * đặt vào public/art/<nhóm>/ và public/og/ theo manifest `src/data/art.ts` (V1-ART-05/06/08).
 *
 *   ART_SRC=<thư mục chứa ảnh PNG gốc> npm run make-art
 *   npm run make-art -- --src <thư mục> [--only enemy-rat,menu-bg]
 *
 * Không sửa ảnh gốc. Ảnh vượt trần ở chất lượng sàn → báo lỗi để chủ nhân xuất lại, không tự đổi nội dung.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp, { type Sharp } from 'sharp';
import { ART, ART_GROUPS } from '../src/data/art';
import {
  Raw, encodeUnder, innerArea, paperColor, readRaw, removeSparkle, toSharp,
} from './lib/art-process';

type Kind = 'scene' | 'portrait';

interface Job {
  id: string;
  /** tên tệp gốc trong thư mục nguồn */
  file: string;
  kind: Kind;
  /** chân dung: tỉ lệ chủ thể trong khung (chừa giấy kem để cắt tròn không mất chi tiết) */
  fill?: number;
  /** cảnh: vị trí cắt dọc 0 (sát trên) … 1 (sát dưới) khi đổi tỉ lệ khung */
  focusY?: number;
}

const P = 'Gemini_Generated_Image_';
const JOBS: Job[] = [
  { id: 'menu-bg', file: `${P}9u96ti9u96ti9u96.png`, kind: 'scene', focusY: 0.5 },
  { id: 'story-01-mo-dau', file: `${P}tjukw4tjukw4tjuk (13).png`, kind: 'scene' },
  { id: 'story-02-ket-vung-1', file: `${P}tjukw4tjukw4tjuk (12).png`, kind: 'scene' },
  { id: 'enemy-rat', file: `${P}tjukw4tjukw4tjuk (14).png`, kind: 'portrait', fill: 0.84 },
  { id: 'enemy-wisp', file: `${P}tjukw4tjukw4tjuk (10).png`, kind: 'portrait', fill: 0.84 },
  { id: 'enemy-tiger', file: `${P}tjukw4tjukw4tjuk (9).png`, kind: 'portrait', fill: 0.8 },
  { id: 'enemy-lizard', file: `${P}tjukw4tjukw4tjuk (8).png`, kind: 'portrait', fill: 0.8 },
  { id: 'enemy-venom', file: `${P}tjukw4tjukw4tjuk (6).png`, kind: 'portrait', fill: 0.84 },
  { id: 'enemy-boss', file: `${P}tjukw4tjukw4tjuk (4).png`, kind: 'portrait', fill: 1 },
  { id: 'og-share', file: `${P}tjukw4tjukw4tjuk (2).png`, kind: 'scene', focusY: 0.4 },
];

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function build(job: Job, src: string): Promise<{ buf: Buffer; quality: number } | null> {
  const entry = ART[job.id];
  const raw: Raw = await readRaw(join(src, job.file));
  removeSparkle(raw);

  let img: Sharp;
  if (job.kind === 'scene') {
    const area = innerArea(raw);
    // khớp tỉ lệ khung đích bằng cắt (cover), vị trí dọc theo focusY
    const target = entry.w / entry.h;
    let { width, height } = area;
    let { left, top } = area;
    if (width / height > target) {
      const nw = Math.round(height * target);
      left += Math.round((width - nw) / 2);
      width = nw;
    } else {
      const nh = Math.round(width / target);
      top += Math.round((height - nh) * (job.focusY ?? 0.5));
      height = nh;
    }
    img = toSharp(raw).extract({ left, top, width, height }).resize(entry.w, entry.h, { kernel: 'lanczos3' });
  } else {
    const fill = job.fill ?? 1;
    const inner = Math.round(entry.w * fill);
    const pad = entry.w - inner;
    const bg = paperColor(raw);
    const resized = await toSharp(raw).resize(inner, inner, { kernel: 'lanczos3' }).raw().toBuffer();
    img = sharp(resized, { raw: { width: inner, height: inner, channels: 3 } })
      .extend({
        top: Math.floor(pad / 2), bottom: Math.ceil(pad / 2), left: Math.floor(pad / 2), right: Math.ceil(pad / 2),
        background: { ...bg, alpha: 1 },
      });
  }
  const max = entry.maxBytes ?? ART_GROUPS[entry.group].maxBytes;
  return encodeUnder(img, entry.path.endsWith('.jpg') ? 'jpg' : 'webp', max);
}

async function main(): Promise<void> {
  const src = arg('src') ?? process.env.ART_SRC;
  if (!src) {
    console.error('Thiếu thư mục ảnh gốc: đặt ART_SRC=<thư mục> hoặc --src <thư mục>.');
    process.exit(2);
  }
  const only = arg('only')?.split(',');
  let failed = 0;
  for (const job of JOBS) {
    if (only && !only.includes(job.id)) continue;
    const entry = ART[job.id];
    if (!entry) { console.error(`Không có mục manifest cho ${job.id}`); failed++; continue; }
    const res = await build(job, resolve(src));
    if (!res) {
      console.error(`✗ ${job.id}: vượt trần ở chất lượng sàn — báo Kuroko để chủ nhân xuất lại ảnh.`);
      failed++;
      continue;
    }
    const out = resolve('public', entry.path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, res.buf);
    console.log(`✓ ${entry.path}  ${entry.w}×${entry.h}  q${res.quality}  ${(res.buf.length / 1024).toFixed(1)} KB`);
  }
  if (failed) process.exit(1);
}

void main();
