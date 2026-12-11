import type { EnemyDef, EnemyKind } from '../data/enemies';
import type { BuildKind } from '../data/towers';

export type Phase = 'day' | 'night' | 'dawn' | 'won' | 'lost';

export interface Structure {
  id: number;
  kind: BuildKind;
  i: number;
  x: number;
  y: number;
  level: 1 | 2;
  spent: number;
  cd: number;
  angle: number;
  /** thời gian từ phát bắn gần nhất */
  fireT: number;
  hp: number;
  maxHp: number;
  durability: number;
  /** thời gian từ lần bị đánh gần nhất (luỹ) / bị kích hoạt (cọc) */
  hitT: number;
  /** buff trống đang nhận (0 nếu không) */
  drumBuff: number;
  bornT: number;
  beatT: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  def: EnemyDef;
  hp: number;
  maxHp: number;
  /** tốc độ di chuyển (ô/giây) sau hệ số độ khó */
  speed: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  from: number;
  to: number;
  t: number;
  entered: boolean;
  /** move: đi; break: đứng phá luỹ; pushed: đang bị trâu húc trượt lùi */
  state: 'move' | 'break' | 'pushed';
  wall: number;
  angle: number;
  walk: number;
  flashT: number;
  burnT: number;
  burnDps: number;
  dead: boolean;
  deathT: number;
  spawnT: number;
  broodT: number;
  attackT: number;
  trail: number[];
  gate: number;
  /** các ô đã đi qua theo thứ tự (ô cuối = ô hiện tại `from`) — dùng để đẩy lùi đúng đường cũ */
  hist: number[];
  /** điểm trượt còn lại khi bị đẩy (toạ độ ô, tâm ô) */
  slide: number[];
  /** choáng còn lại (giây): đứng yên, không phá luỹ */
  stunT: number;
  /** chậm còn lại (giây) — boss trúng Gọi trâu */
  slowT: number;
}

export interface Projectile {
  kind: 'arrow' | 'stone';
  x: number;
  y: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  t: number;
  dur: number;
  target: Enemy | null;
  damage: number;
  splash: number;
  angle: number;
  level: number;
  done: boolean;
}

export type GameEvent =
  | { type: 'build'; kind: BuildKind }
  | { type: 'upgrade' }
  | { type: 'sell' }
  | { type: 'arrow' }
  | { type: 'stoneLaunch' }
  | { type: 'boom' }
  | { type: 'forge' }
  | { type: 'hit' }
  | { type: 'kill'; kind: EnemyKind }
  | { type: 'shrineHit'; kind: EnemyKind; damage: number }
  | { type: 'waveStart'; wave: number }
  | { type: 'waveClear'; bonus: number }
  | { type: 'earlyBonus'; bonus: number }
  | { type: 'mo' }
  | { type: 'trau'; x: number; y: number; hits: number }
  | { type: 'boss' }
  | { type: 'wallBreak' }
  | { type: 'trap' }
  | { type: 'dawn' }
  | { type: 'win'; stars: number }
  | { type: 'lose' }
  | { type: 'wallsChanged' };

export interface PlaceCheck {
  ok: boolean;
  reason?: string;
}
