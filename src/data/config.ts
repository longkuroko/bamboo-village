/** Hằng số chung của trận đấu (chỉnh cân bằng ở đây, không cần sửa logic). */
export const GAME = {
  cols: 20,
  rows: 12,
  tile: 64,
  shrineHp: 20,
  waveBonus: 25,
  waveCountdown: 15,
  sellRefund: 0.6,
  tickRate: 60,
  stars: { three: 18, two: 10, one: 1 },
  dayToNightSec: 1.5,
  dawnSec: 2.6,
  loseDelaySec: 0.6,
  bossSpawnIntervalSec: 6,
} as const;

export const SKILL_MO = {
  name: 'Gõ mõ báo động',
  attackSpeedBonus: 0.5,
  durationSec: 10,
  cooldownSec: 45,
} as const;

/** Kỹ năng Gọi trâu (V1-SKL-10, Bảng K). Màn có kỹ năng: cờ `skills.trau` trong dữ liệu màn. */
export const SKILL_TRAU = {
  name: 'Gọi trâu',
  key: 'w',
  /** bán kính vùng tác dụng (ô) */
  radius: 2.0,
  /** dame mỗi quái đất (trừ giáp như đòn thường) */
  damage: 20,
  /** đẩy lùi tối đa (ô) theo đoạn đường quái đã đi */
  pushTiles: 3,
  /** tốc độ trượt lùi (ô/giây) — ≤ 0.5 s cho 3 ô */
  slideSpeed: 6,
  /** choáng sau khi bị đẩy (giây) */
  stunSec: 1.0,
  /** boss: không đẩy/choáng, chỉ chậm */
  bossSlowMul: 0.5,
  bossSlowSec: 3,
  cooldownSec: 40,
} as const;

/** Khoảng cách giữa hai con quái cùng nhóm khi xuất hiện (giây). */
export const SPAWN_GAP: Record<string, number> = {
  rat: 0.5,
  wisp: 1.0,
  tiger: 1.5,
  lizard: 1.5,
  boss: 2.0,
  snake: 0.5,
  venom: 1.0,
};
