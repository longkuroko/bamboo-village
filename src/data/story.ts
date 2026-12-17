/**
 * Cốt truyện Vùng 1 "Đồng bằng", tranh Đông Hồ, thoại nhân vật và "Lời làng" (V1-STORY-01..12).
 *
 * MỌI tên riêng (làng, nhân vật, trâu, vùng kế tiếp) chỉ khai báo một chỗ trong `NAMES`.
 * Thoại và lời đề dùng mã giữ chỗ `{moc}`, `{cuTu}`, `{sen}`, `{mong}`, `{thach}`, `{diep}`, `{lang}`, `{vung2}`
 * để đổi tên ở đây sẽ đổi ở mọi nơi hiển thị mà không phải sửa file nào khác.
 */

export const NAMES = {
  lang: 'Trúc Nguyệt',
  moc: 'Mộc',
  cuTu: 'Cụ Từ',
  sen: 'Bé Sen',
  mong: 'Mộng',
  thach: 'Bác Thạch',
  nhan: 'Bà Nhàn',
  baLoc: 'Bá Lộc',
  diep: 'Cô Điệp',
  vung2: 'Núi rừng',
  vung3: 'Sông nước',
  vung4: 'Đình làng cổ',
} as const;

export type NameKey = keyof typeof NAMES;
export type SpeakerId = 'moc' | 'cuTu' | 'sen' | 'thach' | 'nhan';

export interface DialogueLine {
  speaker: SpeakerId;
  text: string;
}

export interface PaintingDef {
  id: 'intro' | 'painting3' | 'ending';
  /** id trong manifest `src/data/art.ts` */
  artId: string;
  title: string;
  /** lời đề 2 câu lục bát dưới tranh */
  couplet: [string, string];
  /** đoạn chữ tóm tắt dùng khi tắt cờ `storyPaintings` (điểm cắt C2) hoặc lỗi ảnh */
  fallbackCaption: string;
  fallbackSpeaker: SpeakerId;
}

/** Thay mọi mã giữ chỗ `{id}` bằng tên hiển thị trong `NAMES`. */
export function resolveStoryText(raw: string, names: Readonly<Record<string, string>> = NAMES): string {
  return raw.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, k: string) => (k in names ? names[k] : m));
}

export function speakerName(id: SpeakerId, names: Readonly<Record<string, string>> = NAMES): string {
  return names[id] ?? id;
}

export const PAINTINGS: Record<PaintingDef['id'], PaintingDef> = {
  intro: {
    id: 'intro',
    artId: 'story-01-mo-dau',
    title: 'Đêm trăng đầu mùa khô',
    couplet: [
      'Làng tre trăng sáng đầu đình,',
      'Mùa khô ai nổ vực xanh, hoạ về?',
    ],
    fallbackCaption: 'Giữa mùa khô, dân làng {lang} bầu {moc} làm trưởng làng. Đêm rằm đầu tiên, đàn chuột đồng to như mèo kéo xuống sân đình.',
    fallbackSpeaker: 'cuTu',
  },
  painting3: {
    id: 'painting3',
    artId: 'story-03-sen-trau-mong',
    title: '{sen} và trâu {mong}',
    couplet: [
      'Đồng khô nứt nẻ trăng lên,',
      'Huýt sáo một tiếng, trâu hiền hoá giông.',
    ],
    fallbackCaption: 'Trên cánh đồng nứt nẻ lúc chạng vạng, {sen} huýt sáo dắt trâu {mong} buộc khăn đỏ ra đồng, xa xa muông thú chạy từ núi xuống.',
    fallbackSpeaker: 'sen',
  },
  ending: {
    id: 'ending',
    artId: 'story-02-ket-vung-1',
    title: 'Bình minh bến sông',
    couplet: [
      'Trăng tàn sóng lắng bến sông,',
      'Núi cao ai phá đầu nguồn nước ơi?',
    ],
    fallbackCaption: 'Thuồng luồng con trườn về sông. {thach} từ núi xuống báo tin: có kẻ nổ đá trên rừng đầu nguồn khiến suối cạn, muông thú hoảng loạn.',
    fallbackSpeaker: 'thach',
  },
};

/** Thoại trước mỗi màn (2–4 câu, gọn ≤ 2 dòng ở 844×390). */
export const LEVEL_DIALOGUES: Record<number, DialogueLine[]> = {
  1: [
    { speaker: 'cuTu', text: 'Luỹ tre không giết ai cả, {moc} ạ. Nó chỉ bảo lũ quái: lối này không phải của mày.' },
    { speaker: 'moc', text: 'Thế… nó có bảo được ma trơi không, {cuTu}?' },
    { speaker: 'cuTu', text: 'Ma trơi bay qua bẫy — cháu dựng Chòi cung nỏ mà đón nó!' },
  ],
  2: [
    { speaker: 'moc', text: 'Bến sông có tới hai ngả đường vào đình, mà nước sông cạn thấy đáy rồi!' },
    { speaker: 'cuTu', text: 'Cháu cứ giăng luỹ uốn hai ngả về một chỗ, để máy bắn đá quét cả đôi đường.' },
  ],
  3: [
    { speaker: 'sen', text: 'Anh {moc} ơi! Em dắt trâu {mong} tới rồi, huýt một tiếng là cả đàn húc lùi hết!' },
    { speaker: 'moc', text: 'Cẩn thận nhé {sen}, đồng khô nứt nẻ nên rắn độc luồn thẳng qua khe tre đấy!' },
    { speaker: 'sen', text: 'Để em lo đẩy quái lùi lại — anh cứ bẻ đường cho thật dài vào!' },
  ],
  4: [
    { speaker: 'cuTu', text: 'Sông dậy sóng rồi, Thuồng luồng con kéo thẳng lên Gò đình!' },
    { speaker: 'moc', text: 'Giữ vững sân đình đêm nay — còn tre là còn làng {lang}!' },
  ],
  5: [
    { speaker: 'thach', text: 'Lên tới {vung2} rồi! Gấu ngựa mình dày giáp cứng, cháu nâng tháp lên cấp 3 mà đón.' },
    { speaker: 'sen', text: 'Coi chừng đàn ong vò vẽ bay nhanh lắm — nhớ dựng Nỏ liên châu quanh lối mòn!' },
  ],
  6: [
    { speaker: 'thach', text: 'Đây là bản thợ đá. Mấy hôm nay tiếng nổ mìn vang suốt khe núi, thú dữ dồn cả về đây.' },
    { speaker: 'moc', text: 'Hai ngả đường đá có sẵn lối vòng — cháu sẽ dựng luỹ tre gom chúng vào giữa bản!' },
  ],
  7: [
    { speaker: 'sen', text: 'Suối đầu nguồn cạn trơ đáy rồi anh {moc} ơi, chỉ còn hai cây cầu gỗ bắc qua khe!' },
    { speaker: 'moc', text: 'Giữ chặt đầu cầu bằng Pháo đá hộc và Lò ba ống bễ — đừng để chúng tràn qua.' },
  ],
  8: [
    { speaker: 'thach', text: 'Cọp Ba Móng giữ cửa hang nổ đá rồi! Tiếng gầm của nó làm bầy thú hoảng loạn ùa ra theo.' },
    { speaker: 'moc', text: 'Trống hội nổi lên, dốc hết sức giữ đình — ta mở lối tới đầu nguồn!' },
  ],
  9: [
    { speaker: 'nhan', text: 'Xuống tới bãi bồi {vung3} rồi {moc} ơi! Đám tôm binh lội tắt qua vũng nước đấy, chớ có chủ quan.' },
    { speaker: 'nhan', text: 'Giăng Lưới đánh cá trên lối về đình, hễ mây kéo thì gọi Mưa rào dập cánh ong và giữ chân chúng!' },
  ],
  10: [
    { speaker: 'moc', text: 'Bến đò của {nhan} có hai cầu gỗ qua sông, mà nước sông cứ sủi bọt đục ngầu!' },
    { speaker: 'nhan', text: 'Dưới đáy sông bị chấn động nên thuỷ tộc trồi cả lên bờ. Dựng luỹ tre ở đầu cầu mà kìm chúng lại!' },
  ],
  11: [
    { speaker: 'sen', text: 'Bãi sậy rậm rì thế này, tôm binh cứ rẽ nước băng qua đầm nhanh lắm anh {moc} ơi!' },
    { speaker: 'nhan', text: 'Đặt Lưới đánh cá ngay cửa đầm rồi cho Pháo đá hộc giã xuống — một mẻ lưới bắt cả đàn!' },
  ],
  12: [
    { speaker: 'nhan', text: 'Tới Cửa vực rồi! Cá Trê Tinh trăm tuổi giữ vực bị tiếng nổ làm điếc đặc, nó đang quẫy tung cả bờ sông!' },
    { speaker: 'moc', text: 'Da nó trơn trượt tên bắn khó xuyên — ta dồn Pháo đá hộc và Lò ba ống bễ giữ vững sân đình!' },
  ],
  13: [
    { speaker: 'moc', text: 'Nước lũ đang tràn qua đường đê về {vung4} rồi! Đêm nay phải giữ bằng được con đê này.' },
    { speaker: 'nhan', text: 'Tháo bờ mở Ruộng ngập nước trên đường — quái đi qua sẽ chậm chân hẳn, cả lửa ma cũng bị dập!' },
  ],
  14: [
    { speaker: 'sen', text: 'Chợ làng ngập nước hết rồi! Kìa anh {moc}, Cua tướng giơ càng to che giáp cho cả bầy Tôm binh!' },
    { speaker: 'moc', text: 'Đừng để Cua tướng dẫn bầy tràn vào — dồn Pháo đá hộc và Hố chông xuyên giáp hạ nó trước!' },
  ],
  15: [
    { speaker: 'cuTu', text: 'Qua Cổng làng cổ này là tới gò đình thiêng từ thuở lập làng. Dù {baLoc} có trốn sang cũng không được bỏ dân!' },
    { speaker: 'moc', text: 'Trống hội nổi lên, giữ chặt hai cổng cổ — ngày mai ta trả lại yên bình cho làng {lang}!' },
  ],
  16: [
    { speaker: 'cuTu', text: 'Thuồng luồng Chúa Vực Ngân đang kéo nước lên gò đình! Nó không ác — chỉ đang đi tìm viên Ngọc Vực bị mất.' },
    { speaker: 'moc', text: 'Cầm chân Chúa Vực đủ lâu để {sen} tìm lại ngọc từ tay nải của {baLoc} — ta sẽ trả ngọc để cầu mưa hoà giải!' },
  ],
};

/** Thoại kết vùng sau khi thắng Màn 4 lần đầu (hiện trước Tranh 2). */
export const ENDING_DIALOGUE: DialogueLine[] = [
  { speaker: 'moc', text: 'Thuồng luồng con rút về sông rồi… hình như chúng đang chạy trốn thứ gì đó.' },
  { speaker: 'thach', text: 'Trên {vung2} có kẻ nổ đá, suối đầu nguồn cạn cả rồi! Cháu lên xem ngay đi.' },
];

/** Thoại kết Vùng 2 sau khi thắng Màn 8 lần đầu. */
export const ENDING_DIALOGUE_R2: DialogueLine[] = [
  { speaker: 'thach', text: 'Cọp Ba Móng rút vào rừng sâu rồi… hoá ra có kẻ chặn đập ở mạn {vung3} dưới kia!' },
  { speaker: 'moc', text: 'Nước suối bắt đầu rỉ lại rồi. Ta xuống {vung3} tìm tận gốc cùng dân làng!' },
];

/** Màn "Còn tiếp" sau Tranh 2 (V1-STORY-05). */
export const ENDING_CONTINUE = {
  title: 'Còn tiếp: {vung2}',
  body: 'Làng {lang} tạm yên qua đêm trăng vùng Đồng bằng. Chặng kế tiếp đưa {moc}, {sen} và trâu {mong} tiến lên rừng đầu nguồn tìm kẻ nổ đá.',
  channelUrl: '',
  channelLabel: 'Theo dõi cập nhật làng Tre',
} as const;

export const ENDING_CONTINUE_R2 = {
  seal: 'Hết Vùng 2 · Núi rừng',
  title: 'Còn tiếp: {vung3}',
  body: 'Khe núi đã mở, Cọp Ba Móng rút lui. Chặng kế tiếp sẽ đưa {moc}, {sen} và {thach} xuôi về miền {vung3}.',
} as const;

/** Thoại kết Vùng 3 sau khi thắng Màn 12 lần đầu. */
export const ENDING_DIALOGUE_R3: DialogueLine[] = [
  { speaker: 'nhan', text: 'Cá Trê Tinh lặn xuống rồi… Nhìn kìa {moc}, đáy Vực Ngân bị ai nổ toang, bệ đá giữ Ngọc Vực trống rỗng!' },
  { speaker: 'moc', text: 'Mảnh bao tải thêu chữ "{baLoc}" còn vướng ở vách đá! Nước sông đang dâng ngược về {vung4} rồi — mau quay về cứu làng!' },
];

export const ENDING_CONTINUE_R3 = {
  seal: 'Hết Vùng 3 · Sông nước',
  title: 'Còn tiếp: {vung4}',
  body: 'Sự thật đã rõ: phú hộ {baLoc} nổ Vực Ngân đánh cắp Ngọc Vực. Nước lũ bắt đầu dâng ngược về gò {vung4}.',
} as const;

/** Thoại kết thúc chiến dịch chính sau khi thắng Màn 16 lần đầu (hoà giải trả Ngọc Vực). */
export const ENDING_DIALOGUE_R4: DialogueLine[] = [
  { speaker: 'sen', text: 'Anh {moc} ơi! Em tìm thấy Ngọc Vực trong tay nải lão {baLoc} rồi! Mưa rào đổ xuống khắp sân đình rồi kìa!' },
  { speaker: 'nhan', text: 'Thuồng luồng nhận lại ngọc rồi cúi đầu theo dòng nước trở về Vực Ngân — hạn hán chấm dứt thật rồi!' },
  { speaker: 'cuTu', text: 'Theo hương ước, lão {baLoc} phải trồng một nghìn gốc tre trên núi và nộp thóc cứu đói. Rằm tháng Tám này làng mình mở hội rước đèn!' },
];

export const ENDING_CONTINUE_R4 = {
  seal: 'Hoàn thành Chính truyện · Làng Trúc Nguyệt',
  title: 'Hội làng Rằm tháng Tám',
  body: 'Vùng 4 Đình làng cổ đã bình yên, cô {diep} in xong bộ tranh Thủ Thành Làng Tre. Những đêm trăng tròn sau vẫn còn thử thách Ác mộng và bí mật Ấn Ngọc Vực chờ bạn khám phá!',
} as const;

/** Thoại ngắn trong trận (V1-STORY-06, V1-SKL-08): tự tắt, không tạm dừng game. */
export const BATTLE_CALLOUTS = {
  trauIntro: {
    speaker: 'sen' as SpeakerId,
    text: 'Bấm Gọi trâu (phím W) rồi chọn một khúc đường — trâu {mong} sẽ húc quái lùi lại!',
    durationSec: 6,
  },
  bossPhase2: {
    speaker: 'cuTu' as SpeakerId,
    text: 'Cẩn thận {moc}! Nó nổi giận rồi, đẻ rắn nhanh gấp đôi đấy!',
    durationSec: 3.5,
  },
  bossTigerPhase2: {
    speaker: 'thach' as SpeakerId,
    text: 'Cọp Ba Móng nổi điên rồi {moc}! Nó vồ luỹ đơn và gầm choáng dân quân!',
    durationSec: 3.5,
  },
  rainIntro: {
    speaker: 'nhan' as SpeakerId,
    text: 'Bấm Mưa rào (phím R) khi đông quái — mưa làm chậm quái đất và quét sạch ong, ma trơi trên trời!',
    durationSec: 6,
  },
  bossCatfishPhase2: {
    speaker: 'nhan' as SpeakerId,
    text: 'Coi chừng {moc}! Cá Trê Tinh quẫy bùn lấp tháp quanh nó đấy!',
    durationSec: 3.8,
  },
  bossDragonPhase2: {
    speaker: 'nhan' as SpeakerId,
    text: 'Thuồng luồng quẫy nước làm lũ dâng ngập lối đi rồi {moc}!',
    durationSec: 3.8,
  },
  bossDragonPhase3: {
    speaker: 'cuTu' as SpeakerId,
    text: 'Chúa Vực nổi giận cuộn quanh gò đình! Dồn toàn lực giữ luỹ tre!',
    durationSec: 4,
  },
  bossDragonClimax: {
    speaker: 'sen' as SpeakerId,
    text: 'Em lấy được Ngọc Vực từ tay nải {baLoc} rồi! Ráng giữ đình thêm chút nữa thôi!',
    durationSec: 4.5,
  },
  bossGenericPhase2: {
    speaker: 'cuTu' as SpeakerId,
    text: 'Con trùm đang dốc toàn lực rồi {moc}!',
    durationSec: 3.2,
  },
} as const;

/** "Lời làng" — 10 câu ca dao/tục ngữ dân gian về tre, trâu, mùa màng (V1-STORY-11, H9). */
export const LOI_LANG: readonly string[] = [
  'Tre già măng mọc, còn tre là còn làng.',
  'Con trâu là đầu cơ nghiệp.',
  'Đất lành chim đậu, luỹ dày làng yên.',
  'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.',
  'Trâu ơi ta bảo trâu này, trâu ra ngoài ruộng trâu cày với ta.',
  'Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.',
  'Nước chảy đá mòn, đường vòng giữ được sân đình.',
  'Ăn quả nhớ kẻ trồng cây, giữ làng nhớ buổi chung tay dựng rào.',
  'Đêm rằm trăng tỏ bờ mương, khéo uốn luỹ tre vững bước đường.',
  'Có công mài sắt, có ngày nên kim.',
];

/** Chọn 1 câu "Lời làng" ngẫu nhiên, không trùng câu vừa hiện liền trước (V1-STORY-11). */
export class LoiLangPicker {
  private last = -1;

  next(rng: () => number = Math.random): string {
    const n = LOI_LANG.length;
    if (n <= 1) return LOI_LANG[0] ?? '';
    let idx = Math.floor(rng() * n) % n;
    if (idx === this.last) idx = (idx + 1) % n;
    this.last = idx;
    return LOI_LANG[idx];
  }
}
