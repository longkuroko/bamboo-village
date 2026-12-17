import { GAME, RICE, SKILL_MO, SKILL_RAIN, SKILL_TRAU } from './config';
import { DIFFICULTIES, DIFFICULTY_ORDER, NIGHTMARE_LOCK_HINT } from './difficulty';
import { ENEMIES, EnemyKind } from './enemies';
import { ENEMY_INTROS } from './enemy-intros';
import { FEATURES } from './features';
import { FLOOD, NET, PIT, SPIKE, TOWERS, WALL, activeBuildOrder, isBuildEnabled } from './towers';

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

/** Thứ tự các loại quái trong mục "Các loại quái": quái thường trước, sau đó đến Boss theo 3 bậc Yếu → Vừa → Mạnh. */
export const HOWTO_ENEMY_ORDER: EnemyKind[] = [
  'rat', 'wisp', 'tiger', 'lizard', 'venom', 'boar', 'snake', 'bear', 'wasp', 'shrimp', 'crab',
  'boss-rat-king', 'boss-water-snake', 'boss-rock-lizard', 'boss-wasp-scout',
  'boss-silver-boar', 'boss-great-wisp', 'boss-wasp-queen', 'boss-stone-bear',
  'boss', 'boss-iron-tiger', 'boss-python', 'boss-alpha-bear', 'boss-tiger', 'boss-catfish', 'boss-dragon',
  'boss-ancient-tree', 'boss-mask-white', 'boss-mask-red', 'boss-nine-tail',
];

/** Mẹo cho loại quái không có thẻ giới thiệu. */
const EXTRA_ENEMY_TIPS: Partial<Record<EnemyKind, string>> = {
  snake: 'Boss đẻ ra đàn rắn con — để tháp lan (Máy bắn đá) dọn.',
  boss: 'Trùm Đồng bằng (2 pha): dai máu, đẻ rắn con nhanh ở pha 2 — dùng Gọi trâu làm chậm và dồn tháp lan.',
  'boss-tiger': 'Trùm Núi rừng (2 pha): vồ vượt luỹ đơn và gầm choáng dân quân — đặt luỹ 2 lớp và nâng tháp cấp 3.',
  'boss-catfish': 'Trùm Sông nước (2 pha): Pha 1 da trơn giảm sát thương tên/cọc, Pha 2 quẫy bùn tạm tắt tháp 3 giây — ưu tiên Pháo đá hộc và Lò rèn.',
  'boss-dragon': 'Trùm cuối Đình làng cổ (3 pha): gọi Tôm binh, làm lũ dâng đổi nhịp tiến và gầm choáng dân quân ở Pha 3 — giữ Mưa rào và dồn Pháo đá hộc.',
  'boss-rat-king': 'Tiểu trùm: tăng tốc đàn Chuột quanh mình và không chết ngay khi sập hố — dọn bằng Lò rèn hoặc Máy bắn đá.',
  'boss-water-snake': 'Tiểu trùm: luồn thẳng qua luỹ tre và đẻ rắn con — bố trí tháp dọc hành lang luỹ.',
  'boss-rock-lizard': 'Tiểu trùm: giáp dày 7 và miễn nhiễm cháy — ưu tiên Máy bắn đá và Hố chông xuyên giáp.',
  'boss-wasp-scout': 'Tiểu trùm bay: né bẫy và luỹ, gọi thêm Ong vò vẽ — cần Chòi cung nỏ + Trống đồng.',
  'boss-silver-boar': 'Trung trùm: chạy thẳng 4 ô húc vỡ ngay luỹ tre — uốn đường ngoằn ngoèo để nó tự choáng 1.2 giây.',
  'boss-great-wisp': 'Trung trùm bay: khi bị hạ tách thành 3 Ma trơi — dồn Nỏ liên châu dọc lối ra.',
  'boss-wasp-queen': 'Trung trùm bay (2 pha): thả đàn Ong liên tục và tăng tốc khi dưới nửa máu — nâng Nỏ liên châu.',
  'boss-stone-bear': 'Trung trùm: giáp 8, miễn nhiễm cháy và đập đất choáng dân quân — dưới 40% máu nứt giáp nhưng phá luỹ mạnh.',
  'boss-iron-tiger': 'Trùm cuối: vồ qua luỹ đơn và cào luỹ mạnh — xây luỹ 2 lớp và dùng Gọi trâu làm chậm.',
  'boss-python': 'Trùm cuối: thân dài luồn qua luỹ tre và gọi Rắn độc — rải hỏa lực đều dọc đường đi.',
  'boss-alpha-bear': 'Trùm cuối: tăng tốc quái đất xung quanh và gầm choáng dân quân — dồn Máy bắn đá cấp 3 + Gõ mõ.',
  'boss-ancient-tree': 'Boss Đợt 5 (2 pha): bùn tắt tháp và pha 2 rung chấn phá luỹ tre gần mình — kích Kỳ Lân sớm.',
  'boss-mask-white': 'Boss Đợt 10 Ngọ Môn Bắc (2 pha): gọi Ma Trơi và làm choáng dân quân — bố trí pháo lan gần đồn.',
  'boss-mask-red': 'Boss Đợt 10 Ngọ Môn Nam (2 pha): tăng tốc đồng minh và pha 2 địa chấn — dùng Kim Quy vá luỹ khi cần.',
  'boss-nine-tail': 'Trùm Đợt 15 (3 pha): hiệu triệu tăng tốc & giảm sát thương đồng minh, tắt tháp, gọi Ma Trơi — giữ Rồng Thần & Ấn Sơn Hà.',
};

/** Phím tắt trong trận (khớp xử lý ở GameScreen.key). */
export const HOWTO_HOTKEYS: ReadonlyArray<{ key: string; action: string }> = [
  { key: `1–${activeBuildOrder().length}`, action: 'Chọn tháp, bẫy hoặc luỹ trên thanh xây dựng' },
  { key: 'Q', action: SKILL_MO.name },
  { key: SKILL_TRAU.key.toUpperCase(), action: `${SKILL_TRAU.name} (từ Màn 3)` },
  { key: SKILL_RAIN.key.toUpperCase(), action: `${SKILL_RAIN.name} (từ Vùng 3 · Sông nước)` },
  ...(FEATURES.riceRepair
    ? [{ key: RICE.repairKey.toUpperCase(), action: `Sửa đình (+${RICE.repairHeal} máu · ${RICE.repairCost} lúa, từ Vùng 2)` }]
    : []),
  { key: 'P', action: 'Tạm dừng / tiếp tục' },
  { key: 'Esc', action: 'Bỏ chọn việc đang làm dở; không còn gì để bỏ thì Tạm dừng' },
];

const TARGET_TEXT = {
  all: 'Bắn được cả quái đi bộ lẫn quái bay.',
  ground: 'Chỉ đánh quái đi bộ, không với tới quái bay.',
  none: 'Không tự đánh, chỉ hỗ trợ.',
} as const;

function towerEntries(): HowToEntry[] {
  const towers = Object.values(TOWERS).filter((t) => isBuildEnabled(t.kind)).map((t): HowToEntry => ({
    label: t.name,
    text: `${t.cost} tre. ${t.desc} ${TARGET_TEXT[t.targets]} Nâng cấp ${t.upgradeCost} tre.`,
  }));
  const others = [SPIKE, PIT, NET, FLOOD, WALL].map((b): HowToEntry => ({ label: b.name, text: `${b.cost} tre. ${b.desc}` }));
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
      id: 'bamboo', title: FEATURES.riceRepair ? 'Tre · Lúa · Hương khói (Cây Phúc Làng)' : 'Tre · Hương khói (Cây Phúc Làng)',
      entries: [
        { text: 'Hạ quái được tre, tre dùng để xây và nâng cấp (cả cấp 3). Bắt đầu sớm một đợt còn được thưởng thêm tre.' },
        ...(FEATURES.riceRepair
          ? [{ text: `Từ Vùng 2 (Núi rừng): xây Ruộng lúa để thu hoạch Lúa cuối mỗi đợt, dùng ${RICE.repairCost} lúa (phím ${RICE.repairKey.toUpperCase()}) sửa lại +${RICE.repairHeal} máu đình.` }]
          : [{ text: 'Đình làng không tự hồi máu — mỗi con quái lọt vào đều là mất máu vĩnh viễn trong trận.' }]),
        { text: 'Cây Phúc Làng có sẵn 20 điểm Hương khói cố định (không cày kiếm thêm qua màn). Bạn có thể tự do phân bổ và đổi điểm miễn phí 100% trước mỗi màn để phù hợp địa hình.' },
      ],
    },
    {
      id: 'build', title: 'Cách xây',
      entries: [
        { text: `Chọn tháp ở thanh bên (hoặc bấm phím 1–${activeBuildOrder().length}), rồi đặt lên ô Đất xây. Viền xanh là đặt được, viền đỏ là không.` },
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
        {
          label: SKILL_RAIN.name,
          text: `Mở từ Vùng 3 (Sông nước), phím ${SKILL_RAIN.key.toUpperCase()}. Trút mưa toàn bản đồ trong ${SKILL_RAIN.durationSec} giây: làm chậm quái mặt đất ${Math.round((1 - SKILL_RAIN.groundSlowMul) * 100)}%, gây ${SKILL_RAIN.airDps} sát thương/giây lên mọi quái bay (Ma trơi, Ong) và dập hiệu ứng Bỏng. Hồi chiêu ${SKILL_RAIN.cooldownSec} giây.`,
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
