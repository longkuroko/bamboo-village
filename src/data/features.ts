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
  /** H7 — tắt: boss Thuồng luồng con 1 pha như MVP (V1-ENM-06, 07) */
  bossPhase2: true,
  /** H8 — tắt: đợt Màn 3, 4 không có Lợn lòi (V1-ENM-10) */
  boarEnabled: true,
  /** Hệ thống phân bổ Boss đều qua các vòng & không lặp lại (Yếu → Vừa → Mạnh) */
  bossScheduleEnabled: true,
  /** C2 — tắt: thay tranh Đông Hồ bằng màn chữ trên nền giấy + lục bát (V1-STORY-09) */
  storyPaintings: true,
  /** H15 — tắt: bỏ Tranh 3 trước Màn 3 (V1-STORY-12) */
  painting3: true,
  /** H9 — tắt: ẩn câu ca dao "Lời làng" ở màn Thua và Tạm dừng (V1-STORY-11) */
  loiLang: true,
  /** H14 — tắt mặc định theo góp ý người dùng: giữ màn Chọn màn dạng thẻ lưới dễ dùng hơn */
  mapSelectPainting: false,
  /**
   * Ruộng lúa + tài nguyên Lúa + Sửa đình (Vùng 2+). Tắt cho v1.0 theo góp ý cân bằng: hồi máu đình làm trận quá dễ.
   * Tắt = ẩn Ruộng lúa khỏi thanh xây, ẩn ô Lúa & nút Sửa đình, Lúa = 0. Điếm canh (Dân quân) không bị ảnh hưởng.
   */
  riceRepair: false,
  /** Tài khoản + đồng bộ tiến trình (cần dịch vụ api cùng origin). Tắt mặc định cho v1.0 web tĩnh (Cloudflare Pages); bật lại khi có VPS + Postgres. */
  accounts: false,
};

export type FeatureFlag = keyof typeof FEATURES;
