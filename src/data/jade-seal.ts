import type { Difficulty } from './difficulty';

/** Tổng số mảnh của Ấn Ngọc Vực (4 vùng × 4 màn = 16 mảnh). */
export const JADE_SEAL_TOTAL = 16;

/** Chỉ độ khó Thường trở lên mới nhận được Mảnh Ngọc Vực khi đạt 3 sao. */
export function isJadeEligibleDifficulty(d: Difficulty): boolean {
  return d === 'normal' || d === 'nightmare';
}

export const JADE_EMPTY_MESSAGE =
  'Ấn Ngọc Vực vỡ làm 16 mảnh. Hãy đạt 3 sao từ độ khó Thường trở lên để tìm lại từng mảnh.';

/** 16 thông điệp tăng dần kịch tính mỗi khi ghép thêm 1 mảnh vào Ấn Ngọc Vực. */
export const JADE_MESSAGES: readonly string[] = [
  'Một mảnh ngọc lạnh toát dưới ánh trăng... Nó chắc hẳn có thể làm gì đó.',
  'Hai mảnh vừa chạm nhau liền hút chặt. Vết nứt này không phải tự nhiên mà có.',
  'Trong lòng viên ngọc dường như có ánh đom đóm khẽ chuyển động.',
  'Một góc hoa văn cổ đã hiện ra — giống hệt nét khắc trên bia đá sau đình.',
  'Cụ Từ nhìn hồi lâu rồi khẽ thở dài: “Chuyện xưa làng mình sắp quay lại rồi...”',
  'Những vết hàn ánh vàng bắt đầu ấm lên mỗi khi đêm trăng tròn tới.',
  'Gần nửa ấn ngọc đã liền. Dưới đáy vực sâu như có tiếng gọi vọng về.',
  'Một nửa Ấn Ngọc Vực đã sáng! Ánh ngọc lam rọi xuyên cả nền trời đêm.',
  'Lũ quái ngoài luỹ tre dường như cũng cảm thấy khí tức từ cổ ấn này.',
  'Bốn góc ấn ngọc lờ mờ hiện bóng Tứ Linh chầu về trung tâm...',
  'Mỗi mảnh ghép vào lại làm tiếng chuông đình ngân thêm một nhịp dài.',
  'Chỉ còn bốn khe nứt nữa thôi. Đêm nay trăng trên sân đình sáng lạ thường.',
  'Hào quang ngọc bích phủ gần kín mặt ấn — cánh cổng bí mật đang rung chuyển.',
  'Còn hai mảnh nữa... Gió ngoài bìa rừng bỗng lặng đi một cách kỳ lạ.',
  'Gần được rồi, gần tới đích rồi! Chỉ còn đúng một mảnh cuối cùng!',
  'Ấn Ngọc Vực đã trọn vẹn! Cánh cổng Đêm Hội Ngọc Vực chính thức mở ra!',
];

export function jadeMessageForCount(count: number): string {
  if (count <= 0) return JADE_EMPTY_MESSAGE;
  const idx = Math.min(JADE_MESSAGES.length, Math.max(1, Math.floor(count))) - 1;
  return JADE_MESSAGES[idx];
}

export interface JadeShardPiece {
  /** Số thứ tự màn tương ứng (1..16) */
  readonly id: number;
  readonly region: 1 | 2 | 3 | 4;
  /** Đường dẫn SVG khép kín trong viewBox 0 0 200 200 */
  readonly d: string;
  /** Tâm gần đúng của mảnh (dùng để đặt đốm sáng/tâm xoay) */
  readonly cx: number;
  readonly cy: number;
  /** Độ lệch bắt đầu khi mảnh bay vào khớp */
  readonly flyX: number;
  readonly flyY: number;
}

type Pt = readonly [number, number];

const CX = 100;
const CY = 100;
const R_MID = 44;
const R_OUT = 82;
const BASE_DEG = -108;

const round1 = (n: number): number => Math.round(n * 10) / 10;

function polar(r: number, deg: number): Pt {
  const rad = (deg * Math.PI) / 180;
  return [round1(CX + r * Math.cos(rad)), round1(CY + r * Math.sin(rad))];
}

/** Tạo một điểm gãy khúc tự nhiên ở giữa đoạn AB, lệch vuông góc bởi `offset`. */
function jagMid(a: Pt, b: Pt, t: number, offset: number): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return [round1(a[0] + dx * t + nx * offset), round1(a[1] + dy * t + ny * offset)];
}

function segPoints(a: Pt, b: Pt, seed: number): readonly Pt[] {
  const s1 = ((seed * 37) % 11) - 5;
  const s2 = ((seed * 53) % 9) - 4;
  return [a, jagMid(a, b, 0.36, s1 * 0.85), jagMid(a, b, 0.68, -s2 * 0.85), b];
}

function rev(pts: readonly Pt[]): readonly Pt[] {
  return [...pts].reverse();
}

function lineCmds(pts: readonly Pt[], skipFirst = true): string {
  const list = skipFirst ? pts.slice(1) : pts;
  return list.map(([x, y]) => `L${x},${y}`).join(' ');
}

function buildSealPieces(): JadeShardPiece[] {
  const pieces: JadeShardPiece[] = [];
  const center: Pt = [CX, CY];

  // 12 điểm trên vòng giữa (4 vùng × 3 đoạn = 12 cung 30°), có độ lệch bán kính nhẹ cho tự nhiên
  const ringPts: Pt[] = [];
  const outerPts: Pt[] = [];
  for (let i = 0; i < 12; i++) {
    const deg = BASE_DEG + i * 30;
    const rJitter = i % 3 === 0 ? 0 : (i % 2 === 0 ? 3.5 : -3.5);
    ringPts.push(polar(R_MID + rJitter, deg));
    outerPts.push(polar(R_OUT, deg));
  }

  // Các đoạn nứt từ tâm ra 4 đỉnh ranh vùng (0, 3, 6, 9)
  const innerSpokes: readonly (readonly Pt[])[] = [0, 1, 2, 3].map((r) =>
    segPoints(center, ringPts[r * 3], r * 11 + 3),
  );

  // 12 đoạn nứt nhỏ trên vòng giữa (mỗi vùng gồm 3 đoạn nhỏ)
  const midEdges: readonly (readonly Pt[])[] = Array.from({ length: 12 }, (_, i) =>
    segPoints(ringPts[i], ringPts[(i + 1) % 12], i * 7 + 5),
  );

  // 12 đoạn nứt từ vòng giữa ra viền ngoài
  const outerSpokes: readonly (readonly Pt[])[] = Array.from({ length: 12 }, (_, i) =>
    segPoints(ringPts[i], outerPts[i], i * 13 + 2),
  );

  for (let r = 0; r < 4; r++) {
    const region = (r + 1) as 1 | 2 | 3 | 4;
    const i0 = r * 3;
    const nextR = (r + 1) % 4;

    // Mảnh vòng trong (màn đầu của mỗi vùng: 1, 5, 9, 13)
    const sStart = innerSpokes[r];
    const m0 = midEdges[i0];
    const m1 = midEdges[i0 + 1];
    const m2 = midEdges[i0 + 2];
    const sEndRev = rev(innerSpokes[nextR]);
    const innerD = [
      `M${center[0]},${center[1]}`,
      lineCmds(sStart),
      lineCmds(m0),
      lineCmds(m1),
      lineCmds(m2),
      lineCmds(sEndRev),
      'Z',
    ].join(' ');
    const midDeg = BASE_DEG + i0 * 30 + 45;
    const [icx, icy] = polar(R_MID * 0.56, midDeg);
    const [ifx, ify] = polar(48, midDeg);
    pieces.push({
      id: r * 4 + 1,
      region,
      d: innerD,
      cx: icx,
      cy: icy,
      flyX: round1(ifx - CX),
      flyY: round1(ify - CY + 24),
    });

    // 3 mảnh vòng ngoài của vùng r (màn 2, 3, 4 của mỗi vùng)
    for (let k = 0; k < 3; k++) {
      const idxA = i0 + k;
      const idxB = (idxA + 1) % 12;
      const startPt = ringPts[idxA];
      const baseSeg = midEdges[idxA];
      const rightSpoke = outerSpokes[idxB];
      const outerStart = outerPts[idxA];
      const leftSpokeRev = rev(outerSpokes[idxA]);

      const d = [
        `M${startPt[0]},${startPt[1]}`,
        lineCmds(baseSeg),
        lineCmds(rightSpoke),
        `A${R_OUT},${R_OUT} 0 0 0 ${outerStart[0]},${outerStart[1]}`,
        lineCmds(leftSpokeRev),
        'Z',
      ].join(' ');

      const sectorDeg = BASE_DEG + idxA * 30 + 15;
      const [ocx, ocy] = polar((R_MID + R_OUT) * 0.5, sectorDeg);
      const [ofx, ofy] = polar(58, sectorDeg);
      pieces.push({
        id: r * 4 + k + 2,
        region,
        d,
        cx: ocx,
        cy: ocy,
        flyX: round1(ofx - CX),
        flyY: round1(ofy - CY + 26),
      });
    }
  }

  return pieces.sort((a, b) => a.id - b.id);
}

/** 16 mảnh ghép khít của Ấn Ngọc Vực theo thứ tự Màn 1..16. */
export const JADE_SHARD_PIECES: readonly JadeShardPiece[] = buildSealPieces();

/** Biểu tượng SVG mảnh ngọc nhỏ (dùng trên thẻ màn & nút Ấn Ngọc Vực). */
export const JADE_MINI_ICON_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true">'
  + '<polygon points="12,2 19,8 17,19 10,22 5,15 6,7" fill="currentColor" stroke="#2A1F17" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<polyline points="12,2 11,11 17,19" fill="none" stroke="#FFF8EA" stroke-width="1.2" stroke-opacity="0.7" stroke-linecap="round"/>'
  + '<polyline points="11,11 5,15" fill="none" stroke="#FFF8EA" stroke-width="1" stroke-opacity="0.55" stroke-linecap="round"/>'
  + '</svg>';
