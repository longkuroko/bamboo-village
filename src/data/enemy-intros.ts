import type { EnemyCardKey } from '../core/save';

/**
 * Nội dung thẻ giới thiệu quái lần đầu (V1-ENM-04): tên + 1 câu chuyện (≤ 20 từ, lore trong file truyện)
 * + 1 mẹo đối phó (≤ 15 từ). Sửa chữ ở đây, không đụng code giao diện. Chủ nhân duyệt chữ (19–20/12).
 */
export interface EnemyIntro {
  name: string;
  story: string;
  tip: string;
}

export const ENEMY_INTROS: Record<EnemyCardKey, EnemyIntro> = {
  rat: {
    name: 'Chuột đồng khổng lồ',
    story: 'Năm hạn, chuột to như mèo kéo nhau xuống làng tìm thóc.',
    tip: 'Nhanh nhưng mỏng máu — hố chông giết ngay cả đàn.',
  },
  wisp: {
    name: 'Ma trơi',
    story: 'Đốm lửa xanh lạc đường, lơ lửng theo lối mòn về đình; trúng tên thì tan thành đom đóm.',
    tip: 'Bay qua bẫy, đi theo đường — chỉ Chòi cung nỏ bắn trúng được.',
  },
  tiger: {
    name: 'Cọp rừng',
    story: 'Mất suối uống thì xuống đồng. Gặp luỹ, cọp không vòng — cọp cào.',
    tip: 'Rất dai máu và cào luỹ nhanh — dồn nhiều tháp vào một khúc đường.',
  },
  lizard: {
    name: 'Thằn lằn đá',
    story: 'Da sần như đá ong; lửa lò rèn chỉ làm nó ấm lưng.',
    tip: 'Giáp dày, không sợ lửa — Máy bắn đá hợp hơn Lò rèn.',
  },
  venom: {
    name: 'Rắn độc',
    story: 'Không phá luỹ, không đi vòng — luồn qua khe tre.',
    tip: 'Luỹ không cản được — hạ nó bằng tháp dọc đường trước khi tới đình.',
  },
};
