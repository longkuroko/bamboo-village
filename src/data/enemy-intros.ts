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
  boar: {
    name: 'Lợn lòi',
    story: 'Mùa khô xuống đồng; chạy thẳng như tên bắn, gặp khúc quanh thì loạng choạng.',
    tip: 'Dựng luỹ bẻ đường ngoằn ngoèo để ngắt đà lao và húc luỹ.',
  },
  bear: {
    name: 'Gấu ngựa',
    story: 'Ngực có vầng trăng trắng, tát một cái vỡ nát hàng tre chắn đường.',
    tip: 'Giáp dày và phá luỹ mạnh — nâng cấp Máy bắn đá hoặc Lò rèn.',
  },
  wasp: {
    name: 'Ong vò vẽ',
    story: 'Tổ bị nổ tung trên núi, cả đàn bay vù vù xuống tìm kẻ trả thù.',
    tip: 'Bay nhanh qua bẫy — đặt Chòi cung nỏ cấp cao hoặc Trống đồng.',
  },
  shrimp: {
    name: 'Tôm binh',
    story: 'Tôm sông khoác vỏ giáp lội ngược dòng, cắt ngang ao nước vào sân đình.',
    tip: 'Lội tắt qua nước — đón đầu bằng Lưới đánh cá và Máy bắn đá.',
  },
  crab: {
    name: 'Cua tướng',
    story: 'Càng to như cái cuốc, giơ càng che chở làm tăng giáp cho cả đàn Tôm binh quanh mình.',
    tip: 'Giáp dày — dùng Máy bắn đá, Lò rèn hoặc Hố chông để hạ sớm.',
  },
};
