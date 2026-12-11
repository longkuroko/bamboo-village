import type { BuildKind } from '../data/towers';
import type { TutorialStep } from './tutorial';

/** Các điểm neo giao diện mà hướng dẫn Màn 1 cần làm nổi — GameScreen cung cấp, hướng dẫn không biết lớp đó. */
export interface TutorialAnchors {
  tileRect(x: number, y: number): () => DOMRect | null;
  element(e: HTMLElement): () => DOMRect;
  buildItem(kind: BuildKind): HTMLElement;
  waveBtn: HTMLElement;
  moBtn: HTMLElement;
  speedBtn: HTMLElement;
}

export interface TutorialTiles {
  towerTile: [number, number];
  wallTile: [number, number];
}

/** Các bước hướng dẫn Màn 1 (GP-17, GP-18): dựng chòi → luỹ → đêm → Gõ mõ → tua nhanh. Chữ nằm ở đây. */
export function buildLevel1Steps(tt: TutorialTiles, a: TutorialAnchors): TutorialStep[] {
  return [
    {
      title: 'Dựng chòi canh',
      text: 'Chọn <b>Chòi cung nỏ</b> trên thanh xây dựng. Chòi bắn được cả quái đi bộ lẫn ma trơi bay.',
      target: a.element(a.buildItem('archer')), advanceOn: 'select:archer',
    },
    {
      title: 'Đặt chòi',
      text: 'Đặt chòi lên ô <b>Đất xây</b> được tô sáng (ô vàng là gợi ý). Viền xanh = đặt được, viền đỏ = không.',
      target: a.tileRect(tt.towerTile[0], tt.towerTile[1]), tile: { x: tt.towerTile[0], y: tt.towerTile[1] },
      advanceOn: 'place:archer', backOn: 'deselect',
    },
    {
      title: 'Giăng luỹ tre',
      text: 'Chọn <b>Luỹ tre</b>. Luỹ chắn ngang đường, buộc quái phải đi vòng hoặc dừng lại phá.',
      target: a.element(a.buildItem('wall')), advanceOn: 'select:wall',
    },
    {
      title: 'Đổi đường quái',
      text: 'Đặt luỹ lên ô đường tô sáng rồi xem <b>đường đi dự kiến</b> (chuỗi chấm có mũi tên) rẽ sang nhánh vòng qua bờ ruộng.',
      target: a.tileRect(tt.wallTile[0], tt.wallTile[1]), tile: { x: tt.wallTile[0], y: tt.wallTile[1] },
      advanceOn: 'place:wall', backOn: 'deselect',
    },
    {
      title: 'Đêm xuống',
      text: 'Sẵn sàng rồi! Bấm <b>Bắt đầu đợt</b> — trăng lên và quái từ cửa rừng kéo tới.',
      target: a.element(a.waveBtn), advanceOn: 'wave',
    },
    {
      title: 'Gõ mõ báo động',
      text: 'Khi nguy cấp, bấm <b>Gõ mõ</b> (phím Q): mọi tháp đánh nhanh hơn 50% trong 10 giây, hồi chiêu 45 giây.',
      target: a.element(a.moBtn), freeze: true,
    },
    {
      title: 'Tua nhanh',
      text: 'Bấm <b>Tua nhanh</b> (phím F) để trận chạy gấp đôi, bấm lại để về bình thường. Chúc trưởng làng giữ vững đình!',
      target: a.element(a.speedBtn), freeze: true, nextLabel: 'Vào trận',
    },
  ];
}
