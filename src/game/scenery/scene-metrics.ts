/** Bộ đếm cảnh quan cho `?debug=1` (V1-SCN-08): số lần vẽ lại nền tĩnh và số vật trang trí của màn đang chơi. */
export class SceneMetrics {
  /** số lần nền tĩnh được vẽ lại — chỉ tăng khi vào màn hoặc đổi cỡ cửa sổ */
  backgroundRedraws = 0;
  /** số vật trang trí mới của màn hiện tại */
  decorCount = 0;
  /** số loại trang trí khác nhau của màn hiện tại */
  decorKinds = 0;
  /** số vật động cảnh quan đang vẽ ở khung hình gần nhất (V1-SCN-09) */
  ambientActive = 0;

  noteBackgroundRedraw(decorCount: number, decorKinds: number): void {
    this.backgroundRedraws++;
    this.decorCount = decorCount;
    this.decorKinds = decorKinds;
  }

  summary(): string {
    return `nền vẽ lại ${this.backgroundRedraws} · trang trí ${this.decorCount} vật/${this.decorKinds} loại · động ${this.ambientActive}`;
  }
}

export const sceneMetrics = new SceneMetrics();
