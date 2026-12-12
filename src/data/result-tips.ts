import type { EnemyKind } from './enemies';

/**
 * Mẹo hiện ở màn Thua theo loại quái đã trừ máu đình nhiều nhất (V1-GPL-05). Mỗi mẹo ≤ 15 từ.
 * Sửa chữ ở đây, không đụng code giao diện. Chủ nhân duyệt chữ cùng file truyện.
 */
export const LOSS_TIPS: Record<EnemyKind, string> = {
  rat: 'Chuột đi nhanh mà mỏng máu — đặt hố chông ở khúc đường dài.',
  wisp: 'Ma trơi bay qua bẫy — cần thêm Chòi cung nỏ dọc đường.',
  tiger: 'Cọp dai máu và cào luỹ nhanh — dồn nhiều tháp vào một khúc đường.',
  lizard: 'Thằn lằn giáp dày — Máy bắn đá hợp hơn Lò rèn.',
  snake: 'Rắn con nhỏ và đông — đặt hố chông hoặc Máy bắn đá vùng lan.',
  venom: 'Rắn độc luồn qua luỹ — hạ nó bằng tháp dọc đường.',
  boss: 'Thuồng luồng khoẻ nhưng chậm — dùng Gọi trâu làm chậm và dồn mọi tháp.',
};
