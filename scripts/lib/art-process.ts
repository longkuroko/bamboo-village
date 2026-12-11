/**
 * Hậu kỳ ảnh minh hoạ (V1-ART): xoá dấu sao ✦ của công cụ tạo ảnh, cắt viền giấy/khung mực,
 * đổi cỡ và nén xuống dưới trần dung lượng. Chỉ dùng ở máy dev (cần `sharp`), không vào bản build.
 */
import sharp, { type Sharp } from 'sharp';

export interface Raw {
  data: Buffer;
  w: number;
  h: number;
}

const CH = 3;
const SPARKLE_RADIUS = 36;
const SPARKLE_FEATHER = 12;
/** Tâm dấu sao cách mép phải/dưới cố định (px, ảnh gốc) — đo trên các ảnh nền giấy trơn của bộ Gemini. */
const SPARKLE_FROM_RIGHT = 121;
const SPARKLE_FROM_BOTTOM = 120;
const SPARKLE_DONOR_SHIFT = 96;
const INK_LUMA = 110;
const FRAME_ROW_RATIO = 0.6;
const FRAME_INSET = 10;

export async function readRaw(file: string): Promise<Raw> {
  const { data, info } = await sharp(file)
    .flatten({ background: '#f2e6cc' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

export function toSharp(r: Raw): Sharp {
  return sharp(r.data, { raw: { width: r.w, height: r.h, channels: CH } });
}

const luma = (r: Raw, x: number, y: number): number => {
  const i = (y * r.w + x) * CH;
  return 0.299 * r.data[i] + 0.587 * r.data[i + 1] + 0.114 * r.data[i + 2];
};

/** Vá vùng quanh dấu sao bằng mảnh lấy bên trái, hoà mép mềm. */
export function removeSparkle(r: Raw): void {
  const s = { x: r.w - SPARKLE_FROM_RIGHT, y: r.h - SPARKLE_FROM_BOTTOM };
  const R = SPARKLE_RADIUS;
  const donorX = s.x - SPARKLE_DONOR_SHIFT;
  for (let dy = -R; dy <= R; dy++) {
    for (let dx = -R; dx <= R; dx++) {
      const edge = R - Math.max(Math.abs(dx), Math.abs(dy));
      const wgt = Math.min(1, edge / SPARKLE_FEATHER);
      if (wgt <= 0) continue;
      const di = ((s.y + dy) * r.w + (s.x + dx)) * CH;
      const si = ((s.y + dy) * r.w + (donorX + dx)) * CH;
      for (let c = 0; c < CH; c++) r.data[di + c] = Math.round(r.data[di + c] * (1 - wgt) + r.data[si + c] * wgt);
    }
  }
}

/** Vùng bên trong khung mực (bỏ viền giấy kem và nét khung), cách thêm FRAME_INSET px. */
export function innerArea(r: Raw): { left: number; top: number; width: number; height: number } {
  const rowDark = (y: number): number => {
    let n = 0;
    for (let x = 0; x < r.w; x++) if (luma(r, x, y) < INK_LUMA) n++;
    return n / r.w;
  };
  const colDark = (x: number): number => {
    let n = 0;
    for (let y = 0; y < r.h; y++) if (luma(r, x, y) < INK_LUMA) n++;
    return n / r.h;
  };
  const scan = (from: number, to: number, step: number, dark: (i: number) => number): number => {
    for (let i = from; i !== to; i += step) if (dark(i) >= FRAME_ROW_RATIO) return i;
    return from;
  };
  const top = scan(0, Math.floor(r.h / 4), 1, rowDark);
  const bottom = scan(r.h - 1, Math.ceil((r.h * 3) / 4), -1, rowDark);
  const left = scan(0, Math.floor(r.w / 4), 1, colDark);
  const right = scan(r.w - 1, Math.ceil((r.w * 3) / 4), -1, colDark);
  const l = left + FRAME_INSET;
  const t = top + FRAME_INSET;
  return { left: l, top: t, width: right - FRAME_INSET - l + 1, height: bottom - FRAME_INSET - t + 1 };
}

/** Màu giấy kem lấy từ góc trên trái (khối 8×8). */
export function paperColor(r: Raw): { r: number; g: number; b: number } {
  let sr = 0, sg = 0, sb = 0, n = 0;
  for (let y = 4; y < 12; y++) {
    for (let x = 4; x < 12; x++) {
      const i = (y * r.w + x) * CH;
      sr += r.data[i]; sg += r.data[i + 1]; sb += r.data[i + 2]; n++;
    }
  }
  return { r: Math.round(sr / n), g: Math.round(sg / n), b: Math.round(sb / n) };
}

/** Mã hoá WebP giảm dần chất lượng tới khi ≤ trần; null nếu ở chất lượng sàn vẫn vượt (báo, không sửa ảnh). */
export async function encodeUnder(
  img: Sharp, format: 'webp' | 'jpg', maxBytes: number,
): Promise<{ buf: Buffer; quality: number } | null> {
  for (let q = format === 'webp' ? 82 : 86; q >= 40; q -= 3) {
    const buf = await (format === 'webp'
      ? img.clone().webp({ quality: q, effort: 6, smartSubsample: true })
      : img.clone().jpeg({ quality: q, mozjpeg: true, progressive: true })).toBuffer();
    if (buf.length <= maxBytes) return { buf, quality: q };
  }
  return null;
}
