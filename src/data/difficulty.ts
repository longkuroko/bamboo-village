/** Độ khó (V1-DIFF-01, Bảng D). Hệ số toàn cục, áp lúc vào trận; chỉnh cân bằng ở đây. */
export type Difficulty = 'easy' | 'normal' | 'nightmare';

export const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'normal', 'nightmare'];

export interface DifficultyDef {
  id: Difficulty;
  label: string;
  /** mô tả 1 câu trên bộ chọn độ khó */
  desc: string;
  /** nhân máu mọi quái (gồm boss, Rắn con) */
  hpMul: number;
  /** nhân tốc quái */
  speedMul: number;
  /** nhân tre đầu màn (làm tròn xuống bội 5) */
  bambooMul: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyDef> = {
  easy: {
    id: 'easy', label: 'Dễ', desc: 'Quái yếu hơn, nhiều tre hơn — cho người mới.',
    hpMul: 0.75, speedMul: 1.0, bambooMul: 1.25,
  },
  normal: {
    id: 'normal', label: 'Thường', desc: 'Đúng ý đồ thiết kế.',
    hpMul: 1.0, speedMul: 1.0, bambooMul: 1.0,
  },
  nightmare: {
    id: 'nightmare', label: 'Ác mộng', desc: 'Quái lì và nhanh hơn, ít tre — cho tay lão luyện.',
    hpMul: 1.4, speedMul: 1.1, bambooMul: 0.85,
  },
};

/** Chữ hiện trên nút Ác mộng khi còn khoá (V1-DIFF-05). */
export const NIGHTMARE_LOCK_HINT = 'Thắng Màn 4 ở Thường để mở';

/** Tre đầu màn theo độ khó: floor(tre màn × hệ số / 5) × 5. */
export function startBambooFor(levelBamboo: number, d: Difficulty): number {
  return Math.floor((levelBamboo * DIFFICULTIES[d].bambooMul) / 5) * 5;
}

export function isDifficulty(v: unknown): v is Difficulty {
  return v === 'easy' || v === 'normal' || v === 'nightmare';
}
