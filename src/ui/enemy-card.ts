import type { ArtService } from '../art/art-service';
import { EnemyCardKey, isEnemyCardKey } from '../core/save';
import { ENEMY_INTROS } from '../data/enemy-intros';
import { mountArtImage } from './art-image';
import { h } from './dom';

/** Thẻ tự tắt sau ngần này giây (V1-ENM-04). */
export const CARD_SECONDS = 5;

/** Id ảnh chân dung trong manifest của một loại quái. */
export const enemyArtId = (kind: string): string => `enemy-${kind}`;

/**
 * Các loại quái cần hiện thẻ lần này: có nội dung giới thiệu, chưa xem, không trùng, giữ thứ tự xuất hiện.
 * Hàm thuần để thử không cần DOM.
 */
export function unseenIntroKinds(kinds: readonly string[], isSeen: (k: EnemyCardKey) => boolean): EnemyCardKey[] {
  const out: EnemyCardKey[] = [];
  for (const k of kinds) {
    if (isEnemyCardKey(k) && !isSeen(k) && !out.includes(k)) out.push(k);
  }
  return out;
}

export interface EnemyCardDeps {
  art: ArtService;
  /** biểu tượng dự phòng vẽ bằng code (data URL) khi thiếu ảnh/lỗi/cờ tắt */
  fallbackIcon(kind: EnemyCardKey): string;
  isSeen(kind: EnemyCardKey): boolean;
  markSeen(kind: EnemyCardKey): void;
  /** false khi đang hiện hướng dẫn Màn 1 → thẻ chờ tới khi hướng dẫn đóng */
  canShow(): boolean;
}

/**
 * Thẻ giới thiệu quái lần đầu: hiện lần lượt, nằm cạnh nút đợt, tự tắt sau 5 s hoặc khi chạm,
 * không tạm dừng game (V1-ENM-04). Chỉ làm việc với DOM của chính nó (`el`) — GameScreen đặt nó vào bàn chơi.
 */
export class EnemyIntroCards {
  readonly el: HTMLElement;
  private queue: EnemyCardKey[] = [];
  private current: EnemyCardKey | null = null;
  private remaining = 0;
  /** tăng mỗi lần reset để bỏ kết quả tải ảnh của lượt cũ */
  private epoch = 0;

  constructor(private deps: EnemyCardDeps) {
    this.el = h('div', { class: 'enemy-card-layer' });
  }

  /** Báo các loại quái sắp xuất hiện (đầu đợt); loại chưa xem được xếp hàng. */
  offer(kinds: readonly string[]): void {
    for (const k of unseenIntroKinds(kinds, (x) => this.deps.isSeen(x))) {
      if (k !== this.current && !this.queue.includes(k)) this.queue.push(k);
    }
    this.pump();
  }

  /** Tải sẵn chân dung các loại quái của màn (V1-ART-02: chỉ loại có trong đợt của màn). */
  prepare(kinds: readonly string[]): void {
    for (const k of new Set(kinds)) void this.deps.art.request(enemyArtId(k));
  }

  /** Gọi mỗi khung hình với thời gian thật (giây). */
  tick(dt: number): void {
    if (this.current) {
      this.remaining -= dt;
      if (this.remaining <= 0) this.dismiss();
    } else {
      this.pump();
    }
  }

  /** Bỏ thẻ đang hiện và hàng đợi (vào/rời màn). */
  reset(): void {
    this.epoch++;
    this.queue = [];
    this.current = null;
    this.el.replaceChildren();
  }

  private dismiss(): void {
    this.current = null;
    this.el.replaceChildren();
    this.pump();
  }

  private pump(): void {
    if (this.current || !this.queue.length || !this.deps.canShow()) return;
    const kind = this.queue.shift()!;
    if (this.deps.isSeen(kind)) {
      this.pump();
      return;
    }
    this.current = kind;
    this.remaining = CARD_SECONDS;
    this.deps.markSeen(kind);
    void this.render(kind, this.epoch);
  }

  private async render(kind: EnemyCardKey, epoch: number): Promise<void> {
    const intro = ENEMY_INTROS[kind];
    const portrait = h('div', { class: 'enemy-portrait' });
    const shown = await mountArtImage(this.deps.art, enemyArtId(kind), portrait, 'enemy-portrait-img');
    if (epoch !== this.epoch || this.current !== kind) return;
    if (!shown) portrait.append(h('img', { class: 'enemy-portrait-img icon', src: this.deps.fallbackIcon(kind), alt: intro.name }));
    const card = h('div', { class: 'enemy-card panel', role: 'status' },
      portrait,
      h('div', { class: 'enemy-card-text' },
        h('b', { class: 'enemy-card-name' }, intro.name),
        h('p', { class: 'enemy-card-story' }, intro.story),
        h('p', { class: 'enemy-card-tip' }, h('span', {}, 'Mẹo: '), intro.tip)));
    card.addEventListener('pointerdown', () => this.dismiss());
    this.el.replaceChildren(card);
  }
}
