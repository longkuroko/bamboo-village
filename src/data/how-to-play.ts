import { GAME, SKILL_MO, SKILL_TRAU } from './config';
import { DIFFICULTIES, DIFFICULTY_ORDER, NIGHTMARE_LOCK_HINT } from './difficulty';
import { ENEMIES, EnemyKind } from './enemies';
import { ENEMY_INTROS } from './enemy-intros';
import { FEATURES } from './features';
import { BUILD_ORDER, PIT, SPIKE, TOWERS, WALL } from './towers';

/**
 * Nội dung màn "Cách chơi". Chữ nằm ở đây (sửa chữ không đụng code giao diện); số liệu tháp/quái/kỹ năng/độ khó
 * lấy từ file dữ liệu tương ứng nên không lệch khi cân bằng lại. Chỉ là chữ thuần — giao diện hiển thị bằng textContent.
 */
export interface HowToEntry {
  /** tên mục con (tháp, quái, phím…); bỏ trống = chỉ có đoạn chữ */
  label?: string;
  text: string;
}

export interface HowToSection {
  id: string;
  title: string;
  entries: HowToEntry[];
}

/** Thứ tự các loại quái trong mục "Các loại quái": từ dễ gặp đến khó. */
export const HOWTO_ENEMY_ORDER: EnemyKind[] = ['rat', 'wisp', 'tiger', 'lizard', 'venom', 'snake', 'boss'];

/** Mẹo cho loại quái không có thẻ giới thiệu (enemy-intros.ts chỉ có 5 loại). */
const EXTRA_ENEMY_TIPS: Partial<Record<EnemyKind, string>> = {
  snake: 'Boss đẻ ra đàn rắn con — để tháp lan (Máy bắn đá) dọn.',
  boss: 'Rất dai máu, đi chậm — dồn tháp mạnh dọc đường và giữ tre để nâng cấp.',
};

/** Phím tắt trong trận (khớp xử lý ở GameScreen.key). */
export const HOWTO_HOTKEYS: ReadonlyArray<{ key: string; action: string }> = [
  { key: `1–${BUILD_ORDER.length}`, action: 'Chọn tháp, bẫy hoặc luỹ trên thanh xây dựng' },
  { key: 'Q', action: SKILL_MO.name },
  { key: SKILL_TRAU.key.toUpperCase(), action: `${SKILL_TRAU.name} (từ Màn 3)` },
  { key: 'F', action: 'Tua nhanh x2 / về bình thường' },
  { key: 'P', action: 'Tạm dừng / tiếp tục' },
  { key: 'Esc', action: 'Bỏ chọn việc đang làm dở; không còn gì để bỏ thì Tạm dừng' },
];

const TARGET_TEXT = {
  all: 'Bắn được cả quái đi bộ lẫn quái bay.',
  ground: 'Chỉ đánh quái đi bộ, không với tới quái bay.',
  none: 'Không tự đánh, chỉ hỗ trợ.',
} as const;

function towerEntries(): HowToEntry[] {
  const towers = Object.values(TOWERS).map((t): HowToEntry => ({
    label: t.name,
    text: `${t.cost} tre. ${t.desc} ${TARGET_TEXT[t.targets]} Nâng cấp ${t.upgradeCost} tre.`,
  }));
  const others = [SPIKE, PIT, WALL].map((b): HowToEntry => ({ label: b.name, text: `${b.cost} tre. ${b.desc}` }));
  return [...towers, ...others];
}

function enemyEntries(): HowToEntry[] {
  return HOWTO_ENEMY_ORDER.map((k): HowToEntry => {
    const def = ENEMIES[k];
    const tip = (k in ENEMY_INTROS ? ENEMY_INTROS[k as keyof typeof ENEMY_INTROS].tip : EXTRA_ENEMY_TIPS[k]) ?? '';
    return {
      label: def.name,
      text: `${tip} Hạ được +${def.reward} tre; lọt tới đình mất ${def.shrineDamage} máu.`.trim(),
    };
  });
}

function starEntries(): HowToEntry[] {
  const { three, two, one } = GAME.stars;
  const diffs = DIFFICULTY_ORDER
    .filter((d) => d !== 'nightmare' || FEATURES.nightmareEnabled)
    .map((d): HowToEntry => ({ label: DIFFICULTIES[d].label, text: DIFFICULTIES[d].desc }));
  const entries: HowToEntry[] = [
    { text: `Thắng khi hết đợt mà đình còn máu. Đình còn từ ${three} máu: 3 sao; từ ${two} máu: 2 sao; từ ${one} máu: 1 sao.` },
    ...diffs,
    { text: 'Chọn độ khó ở màn Chọn màn; không đổi được giữa trận. Sao tính riêng từng độ khó.' },
  ];
  if (FEATURES.nightmareEnabled) entries.push({ label: 'Mở Ác mộng', text: NIGHTMARE_LOCK_HINT });
  return entries;
}

/** Dựng toàn bộ các mục hướng dẫn theo thứ tự hiển thị. */
export function buildHowToPlay(): HowToSection[] {
  return [
    {
      id: 'goal', title: 'Mục tiêu',
      entries: [{ text: `Giữ đình làng. Đình có ${GAME.shrineHp} máu, quái lọt tới đình sẽ làm mất máu. Hết máu là thua; sống sót qua hết các đợt quái là thắng.` }],
    },
    {
      id: 'bamboo', title: 'Tre là tiền',
      entries: [{ text: 'Hạ quái được tre, tre dùng để xây và nâng cấp. Bắt đầu sớm một đợt còn được thưởng thêm tre.' }],
    },
    {
      id: 'build', title: 'Cách xây',
      entries: [
        { text: `Chọn tháp ở thanh bên (hoặc bấm phím 1–${BUILD_ORDER.length}), rồi đặt lên ô Đất xây. Viền xanh là đặt được, viền đỏ là không.` },
        { text: 'Trên điện thoại: chạm chọn tháp, rồi chạm ô để đặt. Với Luỹ tre, chạm lần 1 để xem trước đường đi, chạm lần 2 vào đúng ô đó để đặt.' },
        { text: 'Chạm vào công trình đã xây để nâng cấp hoặc bán lại.' },
      ],
    },
    {
      id: 'wall', title: 'Luỹ tre bẻ đường',
      entries: [
        { text: 'Đặt luỹ để quái phải đi vòng, đường dài hơn thì tháp bắn được lâu hơn.' },
        { text: 'Sau khi đặt, nhãn +N ô cho biết đường quái dài thêm N ô; nhãn −N ô là đường ngắn đi — thế là bạn vừa mở đường tắt cho quái.' },
        { text: 'Không thể chặn kín hẳn lối đi: quái luôn còn một đường tới đình. Quái bị chặn trước luỹ có thể dừng lại phá luỹ.' },
      ],
    },
    { id: 'towers', title: 'Các loại tháp và bẫy', entries: towerEntries() },
    { id: 'enemies', title: 'Các loại quái và mẹo', entries: enemyEntries() },
    {
      id: 'skills', title: 'Kỹ năng',
      entries: [
        {
          label: SKILL_MO.name,
          text: `Phím Q. Mọi tháp đánh nhanh hơn ${Math.round(SKILL_MO.attackSpeedBonus * 100)}% trong ${SKILL_MO.durationSec} giây, hồi chiêu ${SKILL_MO.cooldownSec} giây.`,
        },
        {
          label: SKILL_TRAU.name,
          text: `Mở từ Màn 3, phím ${SKILL_TRAU.key.toUpperCase()}. Chọn một vùng trên đường: quái mặt đất trong vùng bị đẩy lùi và choáng ${SKILL_TRAU.stunSec} giây, hồi chiêu ${SKILL_TRAU.cooldownSec} giây. Boss chỉ bị chậm.`,
        },
      ],
    },
    { id: 'stars', title: 'Sao và độ khó', entries: starEntries() },
    {
      id: 'keys', title: 'Phím tắt',
      entries: HOWTO_HOTKEYS.map((k): HowToEntry => ({ label: k.key, text: k.action })),
    },
  ];
}
