/**
 * Mức hiệu ứng trận (V1-VIS-04, V1-VIS-05, Bảng E): "Bình thường" và "Giảm hiệu ứng".
 * Không phụ thuộc DOM: thiết lập người chơi, tuỳ chọn trình duyệt và đồng hồ FPS được truyền vào.
 */

export interface EffectsProfile {
  readonly reduced: boolean;
  /** trần số hạt cùng lúc (Bảng E: 450 → 200) */
  readonly maxParticles: number;
  /** hệ số số hạt mỗi lần phát (1 = như MVP; hạ 1 quái thường ≤ 5 hạt khi giảm) */
  readonly particleScale: number;
  /** rung khung trận khi đình mất máu */
  readonly screenShake: boolean;
  /** tháp giật khi bắn */
  readonly towerRecoil: boolean;
  /** viền đỏ nháy (giảm → hiện tĩnh) */
  readonly borderBlink: boolean;
}

export const NORMAL_EFFECTS: EffectsProfile = {
  reduced: false, maxParticles: 450, particleScale: 1, screenShake: true, towerRecoil: true, borderBlink: true,
};

export const REDUCED_EFFECTS: EffectsProfile = {
  reduced: true, maxParticles: 200, particleScale: 0.3, screenShake: false, towerRecoil: false, borderBlink: false,
};

/** Cài đặt đã lưu: bật / tắt / chưa đặt (V1-SAVE-01). */
export type ReducedSetting = 'on' | 'off' | 'unset';

/** V1-VIS-05 **[GĐ]**: FPS trung bình trong cửa sổ này dưới ngưỡng → tự giảm tới hết trận. */
export const AUTO_REDUCE_WINDOW_SEC = 3;
export const AUTO_REDUCE_FPS = 40;

export interface EffectsInputs {
  setting(): ReducedSetting;
  prefersReducedMotion(): boolean;
}

/** Chọn profile theo cài đặt, `prefers-reduced-motion` (khi chưa đặt) và trạng thái tự giảm khi máy yếu. */
export class EffectsGovernor {
  autoEnabled = true;
  private autoReduced = false;
  private elapsed = 0;
  private frames = 0;

  constructor(private readonly inputs: EffectsInputs) {}

  /** Giảm do người chơi (hoặc trình duyệt) — chưa tính tự giảm. */
  get userReduced(): boolean {
    const s = this.inputs.setting();
    return s === 'on' || (s === 'unset' && this.inputs.prefersReducedMotion());
  }

  /** Đang tự giảm vì máy yếu (hiện ở debug). */
  get autoDegraded(): boolean {
    return this.autoReduced;
  }

  get profile(): EffectsProfile {
    return this.userReduced || this.autoReduced ? REDUCED_EFFECTS : NORMAL_EFFECTS;
  }

  /** Bắt đầu trận mới: bỏ trạng thái tự giảm, đo lại từ đầu. */
  resetAuto(): void {
    this.autoReduced = false;
    this.elapsed = 0;
    this.frames = 0;
  }

  /** Gọi mỗi khung hình khi đang trong trận (không tạm dừng) với dt thực (giây). */
  trackFrame(dt: number): void {
    if (!this.autoEnabled || this.autoReduced || dt <= 0) return;
    this.elapsed += dt;
    this.frames++;
    if (this.elapsed < AUTO_REDUCE_WINDOW_SEC) return;
    if (this.frames / this.elapsed < AUTO_REDUCE_FPS) this.autoReduced = true;
    this.elapsed = 0;
    this.frames = 0;
  }
}
