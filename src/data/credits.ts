/** Nội dung màn "Thông tin" (V1-REL-07). Sửa ở đây, không cần đụng code giao diện. */
export const CREDITS = {
  /** Email liên hệ — chủ nhân cung cấp (requirement v1.0, Câu hỏi mở 3). Để trống → hiện "đang cập nhật". */
  contactEmail: '',
  /** Đường dẫn trang chính sách quyền riêng tư (tương đối, mở tab mới). */
  privacyPath: 'privacy/',
  /** Người chơi thử (ghi tên/biệt danh khi được đồng ý). */
  playtesters: [] as string[],
  fonts: [
    { name: 'Alfa Slab One', license: 'SIL Open Font License 1.1', file: 'licenses/Alfa-Slab-One-OFL.txt' },
    { name: 'Sarabun', license: 'SIL Open Font License 1.1', file: 'licenses/Sarabun-OFL.txt' },
  ],
  madeWith: 'Hình trong trận vẽ bằng code (Canvas/SVG), âm thanh tổng hợp bằng Web Audio.',
  /** Ghi công/khai báo AI cho ảnh minh hoạ ngoài (V1-ART-07) — chủ nhân duyệt chữ; ẩn khi chưa có ảnh nào. */
  artCredit: 'Tranh minh hoạ: tạo với hỗ trợ của công cụ AI, hậu kỳ bởi nhóm phát triển.',
};
