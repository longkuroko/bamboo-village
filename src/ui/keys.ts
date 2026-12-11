/** Xử lý phím Esc trong trận (V1-FIX-04) — hàm thuần để kiểm được bằng Vitest. */
export type EscAction = 'none' | 'cancelBuild' | 'cancelTarget' | 'closeInfo' | 'togglePause';

export interface EscState {
  /** đang hiện màn Thắng/Thua */
  resultShown: boolean;
  /** đang chọn mục xây (chuột, phím 1–7 hoặc chạm) */
  building: boolean;
  /** đang chọn vùng cho kỹ năng (Gọi trâu) */
  targeting: boolean;
  /** đang mở bảng thông tin công trình */
  infoOpen: boolean;
  /** phím đang bị giữ (sự kiện lặp lại của trình duyệt) */
  repeat: boolean;
}

/**
 * Esc chỉ huỷ việc đang làm dở, theo thứ tự: chọn mục xây / chọn vùng kỹ năng → bảng thông tin →
 * (không chọn gì) bật/tắt Tạm dừng. Phím giữ lặp lại bị bỏ qua để một lần nhấn không vừa huỷ vừa mở Tạm dừng.
 */
export function escapeAction(s: EscState): EscAction {
  if (s.resultShown || s.repeat) return 'none';
  if (s.building) return 'cancelBuild';
  if (s.targeting) return 'cancelTarget';
  if (s.infoOpen) return 'closeInfo';
  return 'togglePause';
}
