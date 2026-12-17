/**
 * Hệ thống "Cây Phúc Làng" & tài nguyên Hương khói (v1.5 Sông nước — PRD §4.1, story.md §5).
 *  - 3 nhánh (Tre · Lúa · Đình) × 5 nút = 15 nút nâng cấp vĩnh viễn giữa các trận.
 *  - Tiêu Hương khói (nhận từ sao đạt được + thưởng thắng màn); đổi điểm miễn phí 100%.
 *  - Thuần dữ liệu & hàm tính toán, KHÔNG phụ thuộc DOM.
 */

export type BlessingBranchId = 'tre' | 'lua' | 'dinh';

export const BLESSING_IDS = [
  'tre_1', 'tre_2', 'tre_3', 'tre_4', 'tre_5',
  'lua_1', 'lua_2', 'lua_3', 'lua_4', 'lua_5',
  'dinh_1', 'dinh_2', 'dinh_3', 'dinh_4', 'dinh_5',
] as const;

export type BlessingId = (typeof BLESSING_IDS)[number];

export function isBlessingId(v: unknown): v is BlessingId {
  return typeof v === 'string' && (BLESSING_IDS as readonly string[]).includes(v);
}

export interface BlessingNodeDef {
  id: BlessingId;
  branch: BlessingBranchId;
  /** Bậc trong nhánh (1..5); bậc k > 1 yêu cầu đã mở bậc k-1 cùng nhánh */
  tier: 1 | 2 | 3 | 4 | 5;
  name: string;
  desc: string;
  cost: number;
  /** Tiền đề cùng nhánh (null với bậc 1) */
  requires: BlessingId | null;
}

export interface BlessingBranchMeta {
  id: BlessingBranchId;
  name: string;
  patron: string;
  accent: string;
}

export const BLESSING_BRANCHES: readonly BlessingBranchMeta[] = [
  { id: 'tre', name: 'Nhánh Tre', patron: 'Thợ đan — Công trình & Luỹ', accent: '#5E8C3E' },
  { id: 'lua', name: 'Nhánh Lúa', patron: 'Nhà nông — Kinh tế & Dân quân', accent: '#D89B28' },
  { id: 'dinh', name: 'Nhánh Đình', patron: 'Cụ Từ — Sân đình & Kỹ năng', accent: '#B33A2B' },
];

export const BLESSING_NODES: readonly BlessingNodeDef[] = [
  // ── Nhánh Tre ──
  {
    id: 'tre_1', branch: 'tre', tier: 1, cost: 2, requires: null,
    name: 'Tre đầu vụ',
    desc: 'Khởi đầu mỗi trận được cộng thêm +25 Tre.',
  },
  {
    id: 'tre_2', branch: 'tre', tier: 2, cost: 3, requires: 'tre_1',
    name: 'Tre già cật cứng',
    desc: 'Luỹ tre tăng +25% máu tối đa (150 → 188).',
  },
  {
    id: 'tre_3', branch: 'tre', tier: 3, cost: 4, requires: 'tre_2',
    name: 'Bẫy khéo',
    desc: 'Cọc nhọn & Lưới đánh cá +1 lần bền; Hố chông +25 sát thương.',
  },
  {
    id: 'tre_4', branch: 'tre', tier: 4, cost: 5, requires: 'tre_3',
    name: 'Tên sắc đá nặng',
    desc: 'Mọi tháp tấn công gây thêm +10% sát thương.',
  },
  {
    id: 'tre_5', branch: 'tre', tier: 5, cost: 6, requires: 'tre_4',
    name: 'Tay nghề thợ cả',
    desc: 'Giảm 15% chi phí Tre khi nâng công trình lên Cấp 3.',
  },

  // ── Nhánh Lúa ──
  {
    id: 'lua_1', branch: 'lua', tier: 1, cost: 2, requires: null,
    name: 'Thóc thưởng qua canh',
    desc: 'Qua mỗi đợt quái được thưởng thêm +6 Tre.',
  },
  {
    id: 'lua_2', branch: 'lua', tier: 2, cost: 3, requires: 'lua_1',
    name: 'Bội thu mùa tre',
    desc: 'Hạ quái thưởng thêm +10% Tre.',
  },
  {
    id: 'lua_3', branch: 'lua', tier: 3, cost: 4, requires: 'lua_2',
    name: 'Dân đinh bền bỉ',
    desc: 'Dân quân Điếm canh hồi sinh nhanh hơn 20%.',
  },
  {
    id: 'lua_4', branch: 'lua', tier: 4, cost: 5, requires: 'lua_3',
    name: 'Dân đinh khoẻ sức',
    desc: 'Dân quân Điếm canh tăng +20% máu và +20% sát thương.',
  },
  {
    id: 'lua_5', branch: 'lua', tier: 5, cost: 6, requires: 'lua_4',
    name: 'Thu vén khéo',
    desc: 'Bán công trình trong đêm hoàn lại 75% Tre (thay vì 60%).',
  },

  // ── Nhánh Đình ──
  {
    id: 'dinh_1', branch: 'dinh', tier: 1, cost: 2, requires: null,
    name: 'Cột đình gỗ lim',
    desc: 'Đình làng tăng +3 máu tối đa (20 → 23).',
  },
  {
    id: 'dinh_2', branch: 'dinh', tier: 2, cost: 3, requires: 'dinh_1',
    name: 'Tiếng mõ vang xa',
    desc: 'Kỹ năng Gõ mõ kéo dài thêm +2,5 giây.',
  },
  {
    id: 'dinh_3', branch: 'dinh', tier: 3, cost: 4, requires: 'dinh_2',
    name: 'Mưa thuận trâu khoẻ',
    desc: 'Kỹ năng Mưa rào kéo dài thêm +1,5 giây và Gọi trâu gây thêm +25 sát thương.',
  },
  {
    id: 'dinh_4', branch: 'dinh', tier: 4, cost: 5, requires: 'dinh_3',
    name: 'Đồng thanh tương ứng',
    desc: 'Giảm 15% thời gian hồi chiêu của mọi kỹ năng chủ động.',
  },
  {
    id: 'dinh_5', branch: 'dinh', tier: 5, cost: 6, requires: 'dinh_4',
    name: 'Phúc ấm sân đình',
    desc: 'Lần đầu tiên quái lọt vào đình trong trận được giảm một nửa sát thương.',
  },
];

export const BLESSING_BY_ID: Readonly<Record<BlessingId, BlessingNodeDef>> = Object.fromEntries(
  BLESSING_NODES.map((n) => [n.id, n]),
) as Record<BlessingId, BlessingNodeDef>;

/** Ngân sách điểm cố định của Cây Phúc Làng (20 điểm = vừa đủ mở trọn 1 nhánh 2+3+4+5+6, đổi miễn phí theo từng màn). */
export const FIXED_BLESSING_BUDGET = 20;

/** Trần Hương khói thưởng thêm từ chơi lại màn (giữ để tương thích save cũ). */
export const BONUS_INCENSE_CAP = 500;

/** Tổng Hương khói đã tiêu cho danh sách nút đã mở. */
export function spentIncense(unlocked: readonly BlessingId[]): number {
  let sum = 0;
  for (const id of unlocked) sum += BLESSING_BY_ID[id]?.cost ?? 0;
  return sum;
}

/** Làm sạch & chuẩn hoá danh sách nút Phúc Làng: không trùng, giữ đúng chuỗi tiền đề và không vượt tổng Hương khói. */
export function sanitizeBlessings(raw: readonly BlessingId[], totalBudget: number): BlessingId[] {
  const set = new Set<BlessingId>(raw.filter(isBlessingId));
  const out: BlessingId[] = [];
  let spent = 0;
  // Duyệt theo thứ tự bậc 1 → 5 để tiền đề luôn đứng trước
  for (const node of BLESSING_NODES) {
    if (!set.has(node.id)) continue;
    if (node.requires && !out.includes(node.requires)) continue;
    if (spent + node.cost > totalBudget) continue;
    out.push(node.id);
    spent += node.cost;
  }
  return out;
}

/** Hệ số cộng hưởng đã tổng hợp sẵn để truyền vào `Game` (0 tra cứu chuỗi trong vòng lặp 60 FPS). */
export interface BlessingModifiers {
  readonly bonusStartBamboo: number;
  readonly wallHpMul: number;
  readonly trapBonusDurability: number;
  readonly pitBonusDamage: number;
  readonly towerDamageMul: number;
  readonly tier3CostMul: number;
  readonly bonusWaveBamboo: number;
  readonly killRewardMul: number;
  readonly militiaRespawnMul: number;
  readonly militiaStatMul: number;
  readonly nightSellRefund: number | null;
  readonly bonusShrineHp: number;
  readonly bonusMoDurationSec: number;
  readonly bonusRainDurationSec: number;
  readonly bonusTrauDamage: number;
  readonly skillCooldownMul: number;
  readonly firstShrineHitHalf: boolean;
}

export const EMPTY_BLESSING_MODS: BlessingModifiers = {
  bonusStartBamboo: 0,
  wallHpMul: 1,
  trapBonusDurability: 0,
  pitBonusDamage: 0,
  towerDamageMul: 1,
  tier3CostMul: 1,
  bonusWaveBamboo: 0,
  killRewardMul: 1,
  militiaRespawnMul: 1,
  militiaStatMul: 1,
  nightSellRefund: null,
  bonusShrineHp: 0,
  bonusMoDurationSec: 0,
  bonusRainDurationSec: 0,
  bonusTrauDamage: 0,
  skillCooldownMul: 1,
  firstShrineHitHalf: false,
};

export function compileBlessings(unlocked: readonly BlessingId[] = []): BlessingModifiers {
  if (!unlocked.length) return EMPTY_BLESSING_MODS;
  const has = (id: BlessingId): boolean => unlocked.includes(id);
  return {
    bonusStartBamboo: has('tre_1') ? 25 : 0,
    wallHpMul: has('tre_2') ? 1.25 : 1,
    trapBonusDurability: has('tre_3') ? 1 : 0,
    pitBonusDamage: has('tre_3') ? 25 : 0,
    towerDamageMul: has('tre_4') ? 1.1 : 1,
    tier3CostMul: has('tre_5') ? 0.85 : 1,
    bonusWaveBamboo: has('lua_1') ? 6 : 0,
    killRewardMul: has('lua_2') ? 1.1 : 1,
    militiaRespawnMul: has('lua_3') ? 0.8 : 1,
    militiaStatMul: has('lua_4') ? 1.2 : 1,
    nightSellRefund: has('lua_5') ? 0.75 : null,
    bonusShrineHp: has('dinh_1') ? 3 : 0,
    bonusMoDurationSec: has('dinh_2') ? 2.5 : 0,
    bonusRainDurationSec: has('dinh_3') ? 1.5 : 0,
    bonusTrauDamage: has('dinh_3') ? 25 : 0,
    skillCooldownMul: has('dinh_4') ? 0.85 : 1,
    firstShrineHitHalf: has('dinh_5'),
  };
}
