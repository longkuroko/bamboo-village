import { describe, expect, it } from 'vitest';
import { EscState, escapeAction } from '../src/ui/keys';
import { Box, placeBubble } from '../src/ui/tutorial';

const base: EscState = { resultShown: false, building: false, targeting: false, infoOpen: false, repeat: false };

describe('Esc (V1-FIX-04)', () => {
  it('đang chọn mục xây → chỉ huỷ chọn, không mở Tạm dừng', () => {
    expect(escapeAction({ ...base, building: true })).toBe('cancelBuild');
    expect(escapeAction({ ...base, building: true, infoOpen: true })).toBe('cancelBuild');
  });
  it('đang chọn vùng kỹ năng → chỉ huỷ chọn vùng', () => {
    expect(escapeAction({ ...base, targeting: true })).toBe('cancelTarget');
  });
  it('đang mở bảng thông tin → chỉ đóng bảng', () => {
    expect(escapeAction({ ...base, infoOpen: true })).toBe('closeInfo');
  });
  it('không chọn gì → Tạm dừng', () => {
    expect(escapeAction(base)).toBe('togglePause');
  });
  it('phím giữ lặp lại / màn kết quả → không làm gì', () => {
    expect(escapeAction({ ...base, repeat: true })).toBe('none');
    expect(escapeAction({ ...base, resultShown: true })).toBe('none');
  });
});

const inter = (a: Box, b: Box): boolean =>
  Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);

describe('Vị trí hộp hướng dẫn (V1-FIX-02)', () => {
  const sizes: [number, number][] = [[1280, 720], [1024, 768], [800, 600], [844, 390]];
  for (const [vw, vh] of sizes) {
    const hud: Box = { left: 0, top: 0, right: vw, bottom: vh < 500 ? 52 : 64 };
    const bw = vh <= 600 ? 260 : 300;
    const bh = vh <= 600 ? 150 : 170;
    // mục tiêu: nút trong HUD (Gõ mõ), thẻ thanh xây dựng, ô bản đồ
    const targets: [string, Box][] = [
      ['nút trong HUD', { left: vw - 330, top: 8, right: vw - 280, bottom: hud.bottom - 8 }],
      ['thẻ thanh xây dựng', { left: 6, top: hud.bottom + 10, right: 150, bottom: hud.bottom + 70 }],
      ['ô bản đồ', { left: vw * 0.55, top: vh * 0.6, right: vw * 0.55 + 40, bottom: vh * 0.6 + 40 }],
    ];
    for (const [name, t] of targets) {
      it(`${vw}×${vh} · ${name}: không chồng HUD, không che mục tiêu, nằm trong khung`, () => {
        const p = placeBubble(t, bw, bh, vw, vh, [hud]);
        const b: Box = { left: p.x, top: p.y, right: p.x + bw, bottom: p.y + bh };
        expect(inter(b, hud)).toBe(false);
        expect(inter(b, t)).toBe(false);
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.right).toBeLessThanOrEqual(vw);
        expect(b.bottom).toBeLessThanOrEqual(vh);
      });
    }
  }
});
