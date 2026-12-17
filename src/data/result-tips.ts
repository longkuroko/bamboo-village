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
  boar: 'Lợn lòi lao nhanh trên đường thẳng — bẻ đường ngoằn ngoèo để nó khựng lại.',
  bear: 'Gấu ngựa trâu máu và phá luỹ mạnh — nâng tháp lên cấp 3 để dồn sát thương.',
  wasp: 'Ong vò vẽ bay nhanh theo đàn — cần nhiều Chòi cung nỏ hoặc Nỏ liên châu.',
  boss: 'Thuồng luồng khoẻ nhưng chậm — dùng Gọi trâu làm chậm và dồn mọi tháp.',
  'boss-tiger': 'Cọp Ba Móng vồ qua luỹ đơn — đặt luỹ 2 lớp và nâng tháp cấp 3.',
  'boss-rat-king': 'Chuột Chúa tăng tốc cả đàn — hạ sớm bằng Lò rèn hoặc Máy bắn đá.',
  'boss-water-snake': 'Rắn Nước luồn qua luỹ — đặt tháp bắn dọc sát đường đi.',
  'boss-rock-lizard': 'Thằn Lằn Đá Già giáp dày và không sợ lửa — dùng Máy bắn đá.',
  'boss-wasp-scout': 'Ong Thợ Chúa bay qua bẫy — nâng cấp Chòi cung nỏ + Trống đồng.',
  'boss-silver-boar': 'Heo Nanh Bạc húc vỡ luỹ khi chạy thẳng — bẻ đường ngoằn ngoèo.',
  'boss-great-wisp': 'Ma Trơi Lớn tách 3 con khi chết — đặt Nỏ liên châu dọc đường.',
  'boss-wasp-queen': 'Chúa Ong thả đàn bay nhanh — dồn Chòi cung nỏ cấp cao.',
  'boss-stone-bear': 'Gấu Đá Tảng choáng dân quân và giáp dày — dùng Pháo đá hộc.',
  'boss-iron-tiger': 'Cọp Rừng Chúa vồ qua luỹ đơn — dùng Gọi trâu và luỹ dày.',
  'boss-python': 'Mãng Xà luồn qua luỹ tre — rải tháp mạnh dọc toàn tuyến đường.',
  'boss-alpha-bear': 'Hắc Hùng tăng tốc cả bầy — kích Gõ mõ dồn sát thương sớm.',
  shrimp: 'Tôm binh lội tắt qua vũng nước — rải Lưới đánh cá và tháp đón bờ.',
  'boss-catfish': 'Cá Trê Tinh da trơn kháng tên và quẫy bùn tắt tháp — dùng Pháo đá hộc và Lò rèn.',
  crab: 'Cua tướng tăng giáp cho Tôm binh quanh mình — hạ Cua tướng trước bằng Pháo đá hộc hoặc Hố chông.',
  'boss-dragon': 'Thuồng luồng 3 pha gọi lũ dâng — giữ Mưa rào, Ruộng ngập nước và dồn Pháo đá hộc + Trống hội.',
  'boss-ancient-tree': 'Mộc Tinh pha 2 chấn động phá luỹ — đặt Lò rèn bảo vệ luỹ tre và dồn sát thương sớm.',
  'boss-mask-white': 'Bạch Diện Ma Tuồng triệu hồi Ma Trơi & làm choáng dân — kẹp pháo lan cạnh Đồn dân quân.',
  'boss-mask-red': 'Hồng Diện Ma Tuồng tăng tốc bầy & đập vỡ luỹ — kích Gõ mõ giữ nhịp phòng tuyến.',
  'boss-nine-tail': 'Cửu Vĩ Yêu Hồ 3 pha hiệu triệu yêu quái — tích Tứ Linh và dồn sát thương vào Pha 2–3.',
};
