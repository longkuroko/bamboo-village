/** V1-VIS-01: tháp giật lùi 2–4 px trong ≤ 120 ms mỗi phát (chỉ phần vẽ). */
export const RECOIL_PX = 3;
export const RECOIL_SEC = 0.12;

/** Độ lệch (px thế giới) của thân tháp: ngược hướng bắn, tắt dần tuyến tính. */
export function towerRecoilOffset(fireT: number, angle: number): [number, number] {
  if (fireT < 0 || fireT >= RECOIL_SEC) return [0, 0];
  const k = RECOIL_PX * (1 - fireT / RECOIL_SEC);
  return [-Math.cos(angle) * k, -Math.sin(angle) * k];
}
