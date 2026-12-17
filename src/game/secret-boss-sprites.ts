/**
 * Hình vẽ 4 Boss Độc Quyền Màn Ẩn Cuối (Canvas 2D, phong cách tranh Đông Hồ):
 *  - Mộc Tinh Cổ Thụ (`drawBossAncientTree`): thân cây đa xù xì, rễ trồi & mắt hổ phách (Pha 2 nứt vỏ rực lửa)
 *  - Bạch Diện Ma Tuồng (`drawBossMaskWhite`): mặt nạ tuồng trắng chàm u ám, dải lụa trắng bay
 *  - Hồng Diện Ma Tuồng (`drawBossMaskRed`): mặt nạ tuồng đỏ son vàng kim dữ dội, râu lửa
 *  - Cửu Vĩ Yêu Hồ (`drawBossNineTail`): yêu hồ chín đuôi xoè quạt đỏ son–vàng kim, vầng trăng giữa trán (3 pha)
 */
import { PAL } from '../data/palette';
import { getSecretBossImage, SecretBossKind } from './secret-boss-images';
import { ell, fillInk, groundShadow, ink, line, painter } from './sprites';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function drawBossArtSprite(
  ctx: Ctx,
  kind: SecretBossKind,
  x: number,
  y: number,
  size: number,
  yOffset: number,
  flipX: boolean,
  tiltRad: number,
  flash: number,
  auraColor: string | null,
): boolean {
  const img = getSecretBossImage(kind);
  if (!img) return false;

  ctx.save();
  ctx.translate(x, y);

  if (auraColor) {
    const aura = ctx.createRadialGradient(0, yOffset, 6, 0, yOffset, size * 0.62);
    aura.addColorStop(0, auraColor);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, yOffset, size * 0.62, 0, TAU);
    ctx.fill();
  }

  ctx.translate(0, yOffset);
  if (tiltRad !== 0) ctx.rotate(tiltRad);
  if (flipX) ctx.scale(-1, 1);

  const half = size / 2;
  ctx.drawImage(img, -half, -half, size, size);
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(img, -half, -half, size, size);
  }
  ctx.restore();
  return true;
}

export function drawBossAncientTree(
  ctx: Ctx,
  x: number,
  y: number,
  walk: number,
  flash: number,
  phase2: boolean,
): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 17, 32, 12, 0.36);

  if (phase2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 84, 50, 0.68)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(x, y + 2, 42, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  const sway = Math.sin(walk * 0.7) * 0.035;
  if (drawBossArtSprite(
    ctx,
    'boss-ancient-tree',
    x,
    y,
    92,
    -14,
    false,
    sway,
    flash,
    phase2 ? 'rgba(232, 84, 50, 0.42)' : 'rgba(86, 126, 62, 0.25)',
  )) {
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Rễ cây trồi mặt đất
  for (const [rx, ry, ang] of [
    [-16, 13, 0.45],
    [-6, 16, 0.15],
    [8, 16, -0.15],
    [17, 13, -0.45],
  ] as [number, number, number][]) {
    const kick = Math.sin(walk + rx) * 2;
    ell(ctx, rx, ry + kick * 0.4, 8.5, 4.5, ang);
    fillInk(ctx, C('#5D3D24'), 2);
  }

  // Thân cây gỗ sẫm xù xì
  ctx.beginPath();
  ctx.moveTo(-14, 14);
  ctx.quadraticCurveTo(-17, 0, -12, -14);
  ctx.lineTo(12, -14);
  ctx.quadraticCurveTo(17, 0, 14, 14);
  ctx.closePath();
  fillInk(ctx, C('#6F4A2C'), 2.6);

  // Vết nứt vỏ rực sáng ở Pha 2
  if (phase2) {
    line(ctx, -5, -2, -2, 9, 2.2, C('#F3CB6B'));
    line(ctx, 5, -3, 7, 8, 2.2, C('#E85432'));
  } else {
    line(ctx, -4, -3, -3, 8, 1.8, C('#4B301B'));
    line(ctx, 5, -2, 6, 9, 1.8, C('#4B301B'));
  }

  // Tán lá cổ thụ phủ rêu
  for (const [lx, ly, lr, col] of [
    [-15, -16, 13, '#3F6432'],
    [15, -16, 13, '#3F6432'],
    [0, -23, 16, '#567E3E'],
    [-7, -14, 11, '#5D8A44'],
    [8, -14, 11, '#4C7338'],
  ] as [number, number, number, string][]) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, TAU);
    fillInk(ctx, C(col), 2.3);
  }

  // Đôi mắt hổ phách giận dữ trên thân
  for (const sx of [-5.5, 5.5]) {
    ell(ctx, sx, -5, 3.6, 2.5, sx < 0 ? 0.25 : -0.25);
    fillInk(ctx, phase2 ? '#FF5232' : '#F3CB6B', 1.6);
  }
  // Miệng hốc gỗ
  ell(ctx, 0, 3, 6.5, 3.5);
  fillInk(ctx, '#2A1F17', 1.8);

  ctx.restore();
}

function drawTuongMaskBase(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  phase2: boolean,
  isRed: boolean,
): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 14, 24, 10, 0.3);

  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(walk * 1.6) * 2.5;
  ctx.translate(0, bob);

  const ribbonCol = isRed ? '#C83E2B' : '#EAE6D8';
  const accentCol = isRed ? '#F3CB6B' : '#2F4B6E';

  // Dải lụa tuồng tung bay 2 bên
  const dir = Math.cos(angle) >= 0 ? -1 : 1;
  for (const ry of [-6, 4]) {
    const wave = Math.sin(walk * 2 + ry) * 6;
    ctx.beginPath();
    ctx.moveTo(dir * 10, ry);
    ctx.quadraticCurveTo(dir * 26, ry + wave, dir * 38, ry - 4 + wave * 1.2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = PAL.ink;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = C(ribbonCol);
    ctx.stroke();
  }

  // Mão tuồng / lông trĩ
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, -18);
    ctx.quadraticCurveTo(side * 20, -34, side * 30, -24);
    ctx.lineWidth = 4;
    ctx.strokeStyle = C(isRed ? '#E3A72F' : '#8CE8D8');
    ctx.stroke();
  }
  ell(ctx, 0, -17, 13, 6);
  fillInk(ctx, C(accentCol), 2.2);

  // Khuôn mặt nạ tuồng chính
  ell(ctx, 0, -1, 17, 19);
  fillInk(ctx, C(isRed ? '#C83E2B' : '#F4EFE0'), 2.6);

  // Hoạ tiết vẽ mặt tuồng Đông Hồ
  ctx.strokeStyle = C(isRed ? '#F3CB6B' : '#1E3350');
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(-6, -14, -2, -7);
  ctx.moveTo(12, -8);
  ctx.quadraticCurveTo(6, -14, 2, -7);
  ctx.stroke();

  // Mắt sắc nét
  for (const sx of [-6.5, 6.5]) {
    ell(ctx, sx, -4, 4.2, 2.6, sx < 0 ? 0.25 : -0.25);
    fillInk(ctx, phase2 ? '#FFF260' : '#1E2A3D', 1.6);
  }

  // Râu tuồng (Hồng Diện có râu lửa) hoặc ấn trán (Bạch Diện)
  if (isRed) {
    ctx.beginPath();
    ctx.moveTo(-9, 10);
    ctx.lineTo(-4, 23);
    ctx.lineTo(0, 17);
    ctx.lineTo(4, 23);
    ctx.lineTo(9, 10);
    ctx.closePath();
    fillInk(ctx, C('#2A1F17'), 1.8);
  } else {
    ell(ctx, 0, -12, 3.2, 3.2);
    fillInk(ctx, '#4CD4C0', 1.5);
    ell(ctx, 0, 7, 7, 3.5);
    fillInk(ctx, '#2F4B6E', 1.8);
  }

  if (phase2) {
    ctx.strokeStyle = isRed ? 'rgba(243,203,107,0.8)' : 'rgba(140,232,216,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -1, 23, 0, TAU);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBossMaskWhite(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  phase2: boolean,
): void {
  groundShadow(ctx, x, y + 15, 26, 10, 0.32);
  const bob = Math.sin(walk * 1.5) * 3;
  if (phase2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(140, 232, 216, 0.75)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y - 6 + bob, 36, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (drawBossArtSprite(
    ctx,
    'boss-mask-white',
    x,
    y + bob,
    88,
    -15,
    Math.cos(angle) < -0.15,
    Math.sin(walk * 1.1) * 0.03,
    flash,
    phase2 ? 'rgba(140, 232, 216, 0.4)' : 'rgba(76, 212, 192, 0.22)',
  )) {
    return;
  }
  drawTuongMaskBase(ctx, x, y, angle, walk, flash, phase2, false);
}

export function drawBossMaskRed(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  phase2: boolean,
): void {
  groundShadow(ctx, x, y + 15, 28, 11, 0.34);
  const bob = Math.abs(Math.sin(walk * 1.4)) * 2.5;
  if (phase2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(243, 203, 107, 0.8)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(x, y - 6 + bob, 37, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  if (drawBossArtSprite(
    ctx,
    'boss-mask-red',
    x,
    y - bob,
    90,
    -15,
    Math.cos(angle) < -0.15,
    Math.sin(walk * 1.4) * 0.035,
    flash,
    phase2 ? 'rgba(232, 84, 50, 0.45)' : 'rgba(227, 167, 47, 0.24)',
  )) {
    return;
  }
  drawTuongMaskBase(ctx, x, y, angle, walk, flash, phase2, true);
}

export function drawBossNineTail(
  ctx: Ctx,
  x: number,
  y: number,
  angle: number,
  walk: number,
  flash: number,
  bossPhase: 1 | 2 | 3,
): void {
  const C = painter(flash);
  groundShadow(ctx, x, y + 17, 32, 12, 0.36);

  // Vầng hào quang Huyết Nguyệt ở Pha 2 & Pha 3
  if (bossPhase >= 2) {
    ctx.save();
    ctx.strokeStyle = bossPhase >= 3 ? 'rgba(243,203,107,0.9)' : 'rgba(220,66,46,0.78)';
    ctx.lineWidth = bossPhase >= 3 ? 3.4 : 2.6;
    ctx.setLineDash(bossPhase >= 3 ? [10, 5] : []);
    ctx.beginPath();
    ctx.arc(x, y - 8, 44, walk * 0.4, walk * 0.4 + TAU);
    ctx.stroke();
    ctx.restore();
  }

  const faceRight = Math.cos(angle) >= 0;
  const bob = Math.sin(walk * 2) * 2.2;
  if (drawBossArtSprite(
    ctx,
    'boss-nine-tail',
    x,
    y + bob,
    98,
    -16,
    !faceRight,
    Math.sin(walk * 1.5) * 0.03,
    flash,
    bossPhase >= 3 ? 'rgba(243, 203, 107, 0.48)' : bossPhase === 2 ? 'rgba(220, 66, 46, 0.4)' : 'rgba(232, 106, 48, 0.24)',
  )) {
    return;
  }

  ctx.save();
  ctx.translate(x, y);

  ctx.scale(faceRight ? 1 : -1, 1);

  // 9 Đuôi Hồ Ly xoè quạt rực lửa phía sau (-x)
  for (let i = 0; i < 9; i++) {
    const tNorm = (i - 4) / 4; // -1..1
    const baseAng = Math.PI + tNorm * 1.05 + Math.sin(walk * 1.8 + i * 0.7) * 0.08;
    const tx = Math.cos(baseAng) * 32;
    const ty = Math.sin(baseAng) * 26 - 4;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.quadraticCurveTo(tx * 0.55, ty - 7, tx, ty);
    ctx.quadraticCurveTo(tx * 0.55, ty + 7, -6, 4);
    ctx.closePath();
    fillInk(ctx, C(i % 2 === 0 ? '#C83E2B' : '#E86A30'), 1.8);
    // Chóp đuôi trắng kem / vàng kim
    ell(ctx, tx * 0.9, ty * 0.9, 5, 3.2, baseAng);
    fillInk(ctx, C(bossPhase >= 3 ? '#F3CB6B' : '#FFF4DC'), 1.3);
    ctx.restore();
  }

  // Thân cáo uy nghi
  ell(ctx, -1, 5 + bob, 14, 9.5);
  fillInk(ctx, C('#D84B2E'), 2.4);
  // Bờm ngực trắng kem
  ell(ctx, 8, 2 + bob, 8.5, 9);
  fillInk(ctx, C('#F5EBD4'), 2);

  // Đầu yêu hồ + tai nhọn
  ell(ctx, 11, -7 + bob, 10.5, 8.5);
  fillInk(ctx, C('#E85A34'), 2.3);
  for (const ey of [-14, -10]) {
    ctx.beginPath();
    ctx.moveTo(6 + (ey === -10 ? 5 : 0), ey + 2 + bob);
    ctx.lineTo(10 + (ey === -10 ? 5 : 0), ey - 11 + bob);
    ctx.lineTo(14 + (ey === -10 ? 5 : 0), ey + 2 + bob);
    ctx.closePath();
    fillInk(ctx, C('#C83E2B'), 2);
  }
  // Ấn trăng vàng trên trán
  ell(ctx, 12, -10 + bob, 2.8, 2.8);
  fillInk(ctx, '#F3CB6B', 1.4);
  // Mắt hồ yêu phát sáng
  ell(ctx, 16, -7 + bob, 3, 2, -0.2);
  fillInk(ctx, bossPhase >= 2 ? '#FFF260' : '#8CE8D8', 1.4);
  void ink;
  ctx.restore();
}
