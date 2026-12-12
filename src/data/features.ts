/**
 * Cờ dữ liệu (Bảng F trong requirement v1.0). Tắt một cờ = bỏ hạng mục/điểm cắt tương ứng
 * mà không sửa logic. Chỉ khai báo cờ của hạng mục đã có trong code.
 */
export const FEATURES = {
  /** C1 — tắt: đợt Màn 3, 4 dùng cột C1, không còn Rắn độc (V1-SNK-05) */
  venomSnakeEnabled: true,
  /** C3 — tắt: ẩn hẳn Ác mộng; save có sao Ác mộng vẫn đọc được (V1-DIFF-07) */
  nightmareEnabled: true,
  /** AD2 — tắt: như chưa có ảnh ngoài, 0 request `/art/` (V1-ART-04) */
  externalArt: true,
  /** H10 — tắt: menu như MVP (V1-VIS-07) */
  menuScene: true,
  /** H11 — tắt: màn Thắng/Thua như MVP, không số liệu (V1-GPL-05) */
  resultStats: true,
  /** H5 — tắt: cảnh đứng yên như H1, không vật động (V1-SCN-09) */
  sceneAmbient: true,
  /** H16 — tắt: không gợi ý "Chơi ở Dễ" sau khi thua (V1-GPL-06) */
  easySuggest: true,
  /** Tài khoản + đồng bộ tiến trình (cần dịch vụ api cùng origin). Tắt = chỉ chơi Khách, menu không có nút Đăng nhập (vd bản đưa lên hosting tĩnh không kèm api). */
  accounts: true,
};

export type FeatureFlag = keyof typeof FEATURES;
