/** Một dòng app.player_progress (mỗi người một dòng). */
export interface ProgressRow {
  epoch: number;
  rev: number;
  progress: unknown;
  settings: unknown;
  updatedAt: Date;
}

export interface ProgressWrite {
  epoch: number;
  progress: unknown;
  settings: unknown;
  /** true: ghi lại settings_updated_at */
  settingsChanged: boolean;
  /** có giá trị: lưu làm prev_progress (bản trước khi xoá) */
  prevProgress?: unknown;
}

export interface ProgressMutation<T> {
  /** null = không ghi gì */
  write: ProgressWrite | null;
  result: T;
}

export interface ProgressRepository {
  find(userId: string): Promise<ProgressRow | null>;
  /**
   * Trong MỘT giao dịch: tạo dòng rỗng nếu chưa có, khoá dòng của người này, gọi `mutate` (hàm thuần, đồng bộ),
   * ghi kết quả (tăng rev). Hai lần gọi song song cùng người được xếp tuần tự bởi khoá hàng.
   */
  update<T>(userId: string, mutate: (current: ProgressRow) => ProgressMutation<T>): Promise<T>;
}
