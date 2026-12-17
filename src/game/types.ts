import type { EnemyDef, EnemyKind } from '../data/enemies';
import type { GuardianId } from '../data/level-secret';
import type { BuildKind } from '../data/towers';

export type Phase = 'day' | 'night' | 'dawn' | 'won' | 'lost';

export interface Structure {
  id: number;
  kind: BuildKind;
  i: number;
  x: number;
  y: number;
  level: 1 | 2 | 3;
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
  /** thời gian bị bùn lấp ngưng bắn (giây — Cá Trê Tinh Pha 2) */
  disabledT?: number;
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
  /** pha của boss (1 = bình thường, 2 = nổi giận, 3 = cao trào) */
  bossPhase: 1 | 2 | 3;
  /** hồi chiêu còn lại của từng kỹ năng trong def.boss.abilities */
  abilityCds: number[];
  /** hướng ô hiện tại (dx, dy ∈ {-1,0,1}) và số ô đi thẳng liên tiếp (Lợn lòi, V1-ENM-09) */
  dirX: number;
  dirY: number;
  straightCount: number;
  /** Lợn lòi đang lao (tốc ×1.8, húc luỹ −60) */
  charging: boolean;
  /** thời gian khựng lại ở khúc cua (giây) */
  stumbleT: number;
  /** hiệu ứng Hồ Yêu Hiệu Triệu còn lại (giây): +20% tốc chạy & -20% sát thương nhận */
  rallyT: number;
  /** id Dân quân đang chặn đánh cận chiến (null = không bị chặn) */
  engagedBy: number | null;
}

/** Dân quân cận chiến do Điếm canh gọi ra giữ đường (Vùng 2). */
export interface MilitiaUnit {
  id: number;
  barracksId: number;
  slot: 0 | 1 | 2;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  dead: boolean;
  respawnT: number;
  targetId: number | null;
  attackCd: number;
  swingT: number;
  flashT: number;
  facing: number;
  /** thời gian bị choáng bởi kỹ năng boss (giây) */
  stunT: number;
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
  | { type: 'boss'; kind: EnemyKind }
  | { type: 'bossPhase2'; kind: EnemyKind }
  | { type: 'bossPhase3'; kind: EnemyKind }
  | { type: 'bossClimax'; kind: EnemyKind }
  | { type: 'floodSurge'; count: number }
  | { type: 'wallBreak' }
  | { type: 'trap' }
  | { type: 'dawn' }
  | { type: 'win'; stars: number }
  | { type: 'lose' }
  | { type: 'wallsChanged' }
  | { type: 'harvest'; rice: number }
  | { type: 'repair'; heal: number }
  | { type: 'militiaHit' }
  | { type: 'rain' }
  | { type: 'mudTower'; x: number; y: number }
  | { type: 'tulinhUnlock'; id: GuardianId; paid?: boolean }
  | { type: 'tulinhSummon'; id: GuardianId | 'sonHa' }
  | { type: 'tulinhConvergence' }
  | { type: 'bossRally'; kind: EnemyKind; count: number };

export interface PlaceCheck {
  ok: boolean;
  reason?: string;
}
