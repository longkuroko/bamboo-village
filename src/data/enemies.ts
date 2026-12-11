export type EnemyKind = 'rat' | 'wisp' | 'tiger' | 'lizard' | 'boss' | 'snake' | 'venom';

export interface EnemyDef {
  kind: EnemyKind;
  name: string;
  shortName: string;
  hp: number;
  armor: number;
  /** ô/giây */
  speed: number;
  reward: number;
  shrineDamage: number;
  /** máu luỹ phá được mỗi giây; 0 = không phá luỹ */
  breakRate: number;
  flying: boolean;
  /** quái nhỏ: hố chông giết ngay */
  small: boolean;
  burnImmune: boolean;
  /** áp dụng hệ số máu của màn */
  scaleHp: boolean;
  /** bán kính hình vẽ (ô) — dùng cho trúng đạn / vẽ */
  radius: number;
  /**
   * Luồn qua luỹ (Rắn độc, V1-SNK-02): chi phí tìm đường của ô luỹ còn máu; không bao giờ phá luỹ,
   * trong ô luỹ đi chậm theo wallSpeedMul. Không đặt = quái thường (phá luỹ theo breakRate).
   */
  wallCost?: number;
  wallSpeedMul?: number;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  rat: {
    kind: 'rat', name: 'Chuột đồng khổng lồ', shortName: 'Chuột',
    hp: 30, armor: 0, speed: 1.6, reward: 3, shrineDamage: 1, breakRate: 5,
    flying: false, small: true, burnImmune: false, scaleHp: true, radius: 0.26,
  },
  wisp: {
    kind: 'wisp', name: 'Ma trơi', shortName: 'Ma trơi',
    hp: 45, armor: 0, speed: 1.1, reward: 5, shrineDamage: 1, breakRate: 0,
    flying: true, small: false, burnImmune: false, scaleHp: true, radius: 0.26,
  },
  tiger: {
    kind: 'tiger', name: 'Cọp rừng', shortName: 'Cọp',
    hp: 220, armor: 0, speed: 0.9, reward: 12, shrineDamage: 3, breakRate: 40,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.36,
  },
  lizard: {
    kind: 'lizard', name: 'Thằn lằn đá', shortName: 'Thằn lằn',
    hp: 160, armor: 6, speed: 0.7, reward: 10, shrineDamage: 2, breakRate: 10,
    flying: false, small: false, burnImmune: true, scaleHp: true, radius: 0.34,
  },
  boss: {
    kind: 'boss', name: 'Thuồng luồng con', shortName: 'Boss',
    hp: 2500, armor: 3, speed: 0.45, reward: 150, shrineDamage: 10, breakRate: 60,
    flying: false, small: false, burnImmune: false, scaleHp: false, radius: 0.5,
  },
  snake: {
    kind: 'snake', name: 'Rắn con', shortName: 'Rắn',
    hp: 20, armor: 0, speed: 1.4, reward: 1, shrineDamage: 1, breakRate: 5,
    flying: false, small: true, burnImmune: false, scaleHp: false, radius: 0.22,
  },
  // Bảng R (requirement v1.0). Hình vẽ riêng: V1-SNK-01 (chưa làm — đang dùng hình Rắn con dài, khác màu).
  venom: {
    kind: 'venom', name: 'Rắn độc', shortName: 'Rắn độc',
    hp: 70, armor: 0, speed: 1.0, reward: 6, shrineDamage: 2, breakRate: 0,
    flying: false, small: false, burnImmune: false, scaleHp: true, radius: 0.26,
    wallCost: 2, wallSpeedMul: 0.5,
  },
};

/** Boss đẻ rắn */
export const BOSS_BROOD = { periodic: 2, onDeath: 4 } as const;
