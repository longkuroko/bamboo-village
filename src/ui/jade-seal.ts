/**
 * Giao diện & hiệu ứng "Ấn Ngọc Vực" 16 vết nứt (đạt 3 sao từ độ khó Thường trở lên).
 *  - Màn Kết trận: hiện nút "Nhận Ngọc Vực" khi mở mảnh mới.
 *  - Khi bấm "Nhận Ngọc Vực": mở lớp phủ hiệu ứng 2 nhịp:
 *      (1) Mảnh ngọc hiện ở bệ dưới → mở khoá bừng sáng ngọc bích + vòng sáng
 *      (2) Mảnh ngọc bay vút lên ghép khớp đúng khe nứt trên Ấn Ngọc Vực lớn + tiếng khánh ngọc + thông điệp.
 *  - Màn Chọn màn: hộp thoại xem cận cảnh Ấn Ngọc Vực 16 mảnh.
 */
import { audio } from '../core/audio';
import {
  JADE_MINI_ICON_SVG, JADE_SEAL_TOTAL, JADE_SHARD_PIECES, jadeMessageForCount,
} from '../data/jade-seal';
import { LEVELS, REGIONS } from '../data/levels';
import { button, h } from './dom';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export interface JadeSealSvgOptions {
  collected: readonly number[];
  /** Mảnh vừa nhận đang chạy hoạt ảnh bay vào khớp (1..16) */
  animatingShard?: number | null;
  /** Chế độ 2 nhịp: mở khoá sáng lên ở bệ dưới (y=226) rồi bay khớp vào đĩa lớn */
  stageReveal?: boolean;
  /** Chiều rộng CSS (px) */
  size?: number;
  /** Bật "Giảm hiệu ứng" → tắt hoạt ảnh bay & hạt sáng */
  reduced?: boolean;
}

/** Dựng SVG Ấn Ngọc Vực 16 vết nứt. */
export function renderJadeSealSvg(opts: JadeSealSvgOptions): HTMLElement {
  const { collected, animatingShard = null, stageReveal = false, size = 160, reduced = false } = opts;
  const set = new Set<number>(collected);
  const count = set.size;
  const snapTarget = animatingShard && !reduced
    ? JADE_SHARD_PIECES.find((p) => p.id === animatingShard) ?? null
    : null;
  const useStage = stageReveal && snapTarget !== null;

  const wrap = h('div', {
    class: `jade-seal-wrap${count >= JADE_SEAL_TOTAL ? ' is-complete' : ''}${reduced ? ' is-reduced' : ''}${useStage ? ' is-staged' : ''}`,
  });
  wrap.style.setProperty('--jade-w', `${size}px`);
  wrap.style.setProperty('--jade-h', `${useStage ? Math.round(size * 1.34) : size}px`);

  const svg = svgEl('svg', {
    viewBox: useStage ? '0 0 200 268' : '0 0 200 200',
    class: 'jade-seal-svg',
    role: 'img',
    'aria-label': `Ấn Ngọc Vực ${count}/${JADE_SEAL_TOTAL} mảnh`,
  });
  const defs = svgEl('defs', {});

  const jadeGrad = svgEl('radialGradient', { id: 'jadeLitGrad', cx: '38%', cy: '32%', r: '72%' });
  jadeGrad.append(
    svgEl('stop', { offset: '0%', 'stop-color': '#9CF2E4' }),
    svgEl('stop', { offset: '55%', 'stop-color': '#2EA89A' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#186B63' }),
  );

  const darkGrad = svgEl('radialGradient', { id: 'jadeDarkGrad', cx: '50%', cy: '45%', r: '65%' });
  darkGrad.append(
    svgEl('stop', { offset: '0%', 'stop-color': '#253752' }),
    svgEl('stop', { offset: '100%', 'stop-color': '#162338' }),
  );

  const auraGrad = svgEl('radialGradient', { id: 'jadeAuraGrad', cx: '50%', cy: '50%', r: '50%' });
  auraGrad.append(
    svgEl('stop', { offset: '0%', 'stop-color': 'rgba(140, 232, 216, 0.58)' }),
    svgEl('stop', { offset: '62%', 'stop-color': 'rgba(227, 167, 47, 0.28)' }),
    svgEl('stop', { offset: '100%', 'stop-color': 'rgba(46, 168, 154, 0)' }),
  );
  defs.append(jadeGrad, darkGrad, auraGrad);
  svg.append(defs);

  // Hào quang phía sau đĩa lớn
  if (count > 0) {
    svg.append(svgEl('circle', {
      cx: 100, cy: 100, r: 84 + Math.round((count / JADE_SEAL_TOTAL) * 14),
      fill: 'url(#jadeAuraGrad)',
      opacity: (0.28 + (count / JADE_SEAL_TOTAL) * 0.65).toFixed(2),
      class: 'jade-aura',
    }));
  }

  // Viền đồng vàng cổ bên ngoài
  svg.append(svgEl('circle', {
    cx: 100, cy: 100, r: 86,
    fill: count >= JADE_SEAL_TOTAL ? '#E3A72F' : '#8A6728',
    stroke: '#2A1F17',
    'stroke-width': 3,
  }));
  svg.append(svgEl('circle', {
    cx: 100, cy: 100, r: 82,
    fill: '#131E30',
    stroke: '#2A1F17',
    'stroke-width': 1.5,
  }));

  // 16 mảnh ghép trên đĩa lớn
  const piecesGroup = svgEl('g', { class: 'jade-pieces' });
  for (const p of JADE_SHARD_PIECES) {
    const isSnap = snapTarget?.id === p.id;
    // Khi chạy hiệu ứng 2 nhịp: ô trên đĩa để trống (tối) chờ mảnh ở dưới bay lên khớp vào
    const isLit = set.has(p.id) && !(useStage && isSnap);
    const isSimpleSnap = !useStage && isSnap;
    const path = svgEl('path', {
      d: p.d,
      class: `jade-piece${isLit ? ' is-lit' : ' is-dark'}${isSimpleSnap ? ' is-snapping' : ''}`,
      fill: isLit ? 'url(#jadeLitGrad)' : 'url(#jadeDarkGrad)',
      stroke: isLit ? '#E3A72F' : '#0E1726',
      'stroke-width': isLit ? 2 : 1.8,
      'stroke-linejoin': 'round',
    });
    if (isSimpleSnap) {
      path.style.setProperty('--fly-x', `${p.flyX}px`);
      path.style.setProperty('--fly-y', `${p.flyY}px`);
    }
    const title = svgEl('title', {});
    title.textContent = `Màn ${p.id}${set.has(p.id) ? ' (Đã ghép)' : ' (Chưa mở)'}`;
    path.append(title);
    piecesGroup.append(path);
  }
  svg.append(piecesGroup);

  // Vòng chạm khắc Tứ Linh mờ hiện dần khi đủ >= 10 mảnh
  if (count >= 10) {
    const motifOpacity = count >= JADE_SEAL_TOTAL ? 0.55 : 0.25;
    svg.append(svgEl('circle', {
      cx: 100, cy: 100, r: 44,
      fill: 'none',
      stroke: '#FFF8EA',
      'stroke-width': 1,
      'stroke-dasharray': '4 4',
      opacity: motifOpacity,
    }));
  }

  // Chế độ 2 nhịp: bệ mở khoá ở dưới (100, 226) → mảnh ngọc sáng lên → bay lên khớp khe nứt trên đĩa lớn
  if (useStage && snapTarget) {
    const pedestal = svgEl('g', { class: 'jade-pedestal' });
    pedestal.append(
      svgEl('circle', {
        cx: 100, cy: 226, r: 30,
        fill: 'url(#jadeAuraGrad)',
        class: 'jade-pedestal-aura',
      }),
      svgEl('circle', {
        cx: 100, cy: 226, r: 22,
        fill: 'none',
        stroke: '#E3A72F',
        'stroke-width': 1.5,
        'stroke-dasharray': '3 3',
        class: 'jade-pedestal-ring',
      }),
    );
    svg.append(pedestal);

    const revealPath = svgEl('path', {
      d: snapTarget.d,
      class: 'jade-piece is-revealing',
      fill: 'url(#jadeLitGrad)',
      stroke: '#F3CB6B',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    });
    revealPath.style.setProperty('--start-x', `${Math.round((100 - snapTarget.cx) * 10) / 10}px`);
    revealPath.style.setProperty('--start-y', `${Math.round((226 - snapTarget.cy) * 10) / 10}px`);
    svg.append(revealPath);
  }

  // Hiệu ứng loé sáng & vòng sóng ngay tại khe vừa khớp (sau khi mảnh bay vào đĩa)
  if (snapTarget) {
    const burst = svgEl('g', { class: `jade-snap-burst${useStage ? ' is-staged' : ''}` });
    burst.append(
      svgEl('circle', {
        cx: snapTarget.cx, cy: snapTarget.cy, r: 10,
        fill: 'none', stroke: '#F3CB6B', 'stroke-width': 3, class: 'jade-snap-ring',
      }),
      svgEl('circle', {
        cx: snapTarget.cx, cy: snapTarget.cy, r: 5,
        fill: '#FFF8EA', class: 'jade-snap-flash',
      }),
    );
    svg.append(burst);
  }

  wrap.append(svg);

  // Đom đóm vàng quanh điểm khớp trên viên ngọc lớn
  if (snapTarget) {
    const sparks = h('div', { class: `jade-sparks${useStage ? ' is-staged' : ''}`, 'aria-hidden': 'true' });
    for (let i = 0; i < 6; i++) {
      const sp = h('span', { class: 'jade-spark' });
      sp.style.setProperty('--sp-angle', `${i * 60 + 18}deg`);
      sp.style.setProperty('--sp-delay', `${(useStage ? 1.55 : 0.68) + i * 0.04}s`);
      sparks.append(sp);
    }
    wrap.append(sparks);
  }

  return wrap;
}

export interface JadeClaimOverlayOptions {
  shardId: number;
  collected: readonly number[];
  reduced?: boolean;
  onDone?(): void;
}

/**
 * Lớp phủ nhận Mảnh Ngọc Vực (hiệu ứng 2 nhịp):
 *  - Mảnh ngọc hiện tối ở bệ dưới → bừng sáng mở khoá → bay vút lên ghép vào Ấn Ngọc Vực lớn.
 *  - Kèm tiếng mở khoá + tiếng khánh ngọc ngũ cung + thông điệp theo mốc 1..16.
 */
export function showJadeClaimOverlay(root: HTMLElement, opts: JadeClaimOverlayOptions): void {
  const { shardId, collected, reduced = false, onDone } = opts;
  const count = collected.length;

  const seal = renderJadeSealSvg({
    collected,
    animatingShard: shardId,
    stageReveal: true,
    size: 210,
    reduced,
  });

  const statusLine = h('div', { class: `jade-claim-status${reduced ? '' : ' is-animated'}` },
    h('span', { class: 'jade-mini-icon lit', html: JADE_MINI_ICON_SVG }),
    h('span', {}, `Mở khoá Mảnh Ngọc Vực #${shardId} · `),
    h('b', {}, `${count} / ${JADE_SEAL_TOTAL}`),
  );
  const msgEl = h('p', { class: `jade-claim-msg${reduced ? '' : ' is-delayed'}` }, `“${jadeMessageForCount(count)}”`);
  const doneBtn = button('<span>Tiếp tục</span>', 'primary', () => close());

  const modal = h('div', {
    class: 'modal panel jade-claim-modal',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': `Nhận Mảnh Ngọc Vực #${shardId}`,
  },
    h('div', { class: 'jade-claim-kicker' }, 'Báu vật Đêm Trăng'),
    h('h2', { class: 'modal-title jade-claim-title' }, 'Ghép Ấn Ngọc Vực'),
    seal,
    statusLine,
    msgEl,
    h('div', { class: 'modal-actions' }, doneBtn),
  );

  const overlay = h('div', { class: 'overlay dialog-overlay jade-claim-overlay' }, modal);
  let closed = false;
  const timers: number[] = [];

  if (reduced) {
    timers.push(window.setTimeout(() => {
      if (!closed) audio.playJadeChime(count);
    }, 60));
  } else {
    // Nhịp 1 (~0.45s): mảnh ngọc bừng sáng mở khoá ở bệ dưới
    timers.push(window.setTimeout(() => {
      if (!closed) audio.play('upgrade');
    }, 450));
    // Nhịp 2 (~1.55s): mảnh ngọc bay lên khớp vào khe nứt trên viên ngọc lớn
    timers.push(window.setTimeout(() => {
      if (!closed) audio.playJadeChime(count);
    }, 1520));
  }

  const onKey = (ev: KeyboardEvent): void => {
    if (ev.key === 'Escape' || ev.key === 'Enter') {
      ev.preventDefault();
      close();
    }
  };
  const close = (): void => {
    if (closed) return;
    closed = true;
    for (const t of timers) window.clearTimeout(t);
    audio.play('click');
    window.removeEventListener('keydown', onKey);
    overlay.remove();
    onDone?.();
  };
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  window.addEventListener('keydown', onKey);
  root.append(overlay);
}

export interface ResultJadeInfo {
  shardGained: number | null;
  alreadyOwned: boolean;
  eligibleDiff: boolean;
  stars: number;
  collected: readonly number[];
  reduced: boolean;
}

/** Khối Ấn Ngọc Vực hiển thị trong Màn Kết Trận (sau hàng sao). */
export function buildResultJadeCard(info: ResultJadeInfo, onClaim?: (shardId: number) => void): HTMLElement {
  const count = info.collected.length;

  // Vừa mở khoá mảnh mới → hiện hộp mời kèm nút "Nhận Ngọc Vực" để kích hoạt hiệu ứng ghép
  if (info.shardGained !== null) {
    const shardId = info.shardGained;
    const box = h('div', { class: 'result-jade-claim-box' });
    const renderClaimed = (): void => {
      box.className = 'result-jade-pill';
      box.replaceChildren(
        h('span', { class: 'jade-mini-icon lit', html: JADE_MINI_ICON_SVG }),
        h('span', {}, `Đã ghép Mảnh Ngọc Vực #${shardId} · ${count}/${JADE_SEAL_TOTAL}`),
      );
    };
    const claimBtn = button(
      `${JADE_MINI_ICON_SVG}<span>Nhận Ngọc Vực</span>`,
      'primary btn-jade-claim',
      () => {
        if (onClaim) {
          renderClaimed();
          onClaim(shardId);
        } else {
          const hostRoot = box.closest('.screen-game') as HTMLElement | null ?? document.body;
          showJadeClaimOverlay(hostRoot, {
            shardId,
            collected: info.collected,
            reduced: info.reduced,
            onDone: renderClaimed,
          });
        }
      },
    );
    box.append(
      h('div', { class: 'result-jade-claim-head' },
        h('span', { class: 'jade-mini-icon lit', html: JADE_MINI_ICON_SVG }),
        h('span', {}, `Mở khoá Mảnh Ngọc Vực #${shardId} (${count}/${JADE_SEAL_TOTAL})!`),
      ),
      claimBtn,
      h('div', { class: 'result-jade-claim-hint' }, 'Nếu bỏ qua, mảnh ngọc vẫn tự động lưu vào kho Ấn Ngọc Vực.'),
    );
    return box;
  }

  if (info.alreadyOwned) {
    return h('div', { class: 'result-jade-pill' },
      h('span', { class: 'jade-mini-icon lit', html: JADE_MINI_ICON_SVG }),
      h('span', {}, `Mảnh Ngọc Vực màn này đã ghép · ${count}/${JADE_SEAL_TOTAL}`),
    );
  }

  const hint = !info.eligibleDiff
    ? 'Đạt 3 sao ở độ khó Thường trở lên để nhận Mảnh Ngọc Vực.'
    : `Đạt 3 sao màn này để ghép thêm Mảnh Ngọc Vực (${count}/${JADE_SEAL_TOTAL}).`;
  return h('div', { class: 'result-jade-pill muted' },
    h('span', { class: 'jade-mini-icon', html: JADE_MINI_ICON_SVG }),
    h('span', {}, hint),
  );
}

export interface JadeSealModalOptions {
  collected: readonly number[];
  /** Các mảnh đã tự động vào kho nhưng người chơi chưa bấm ghép hiệu ứng */
  pending?: readonly number[];
  animatingShard?: number | null;
  reduced?: boolean;
  secretUnlocked?: boolean;
  onClaimPending?(shardId: number): void;
  onEnterSecret?(): void;
}

/** Hộp thoại xem cận cảnh Ấn Ngọc Vực 16 vết nứt (từ màn Chọn màn). */
export function showJadeSealModal(root: HTMLElement, opts: JadeSealModalOptions): void {
  const {
    collected,
    pending = [],
    animatingShard = null,
    reduced = false,
    secretUnlocked = false,
    onClaimPending,
    onEnterSecret,
  } = opts;
  const set = new Set<number>(collected);
  const count = set.size;

  const seal = renderJadeSealSvg({ collected, animatingShard, size: 176, reduced });
  const msgEl = h('p', { class: 'jade-modal-msg' }, `“${jadeMessageForCount(count)}”`);
  const mysteryNote = h('div', { class: 'jade-mystery-note' },
    h('span', { class: 'jade-mystery-tag' }, 'Bí ẩn cổ ấn'),
    h('span', { class: 'jade-mystery-text' }, count >= JADE_SEAL_TOTAL
      ? 'Mười sáu vết nứt đã khép lại trọn vẹn. Cổng Đêm Hội Ngọc Vực đã mở ra — Tứ Linh đang chờ lệnh!'
      : 'Các cụ trong làng truyền nhau rằng: khi cả mười sáu vết nứt liền lại làm một, cổ ấn này sẽ đánh thức một điều gì đó đã ngủ yên từ thuở lập làng... Rốt cuộc là gì? Hãy tự mình ghép đủ để khám phá.'),
  );
  const secretBox = count >= JADE_SEAL_TOTAL && onEnterSecret
    ? h('div', { class: `jade-secret-box${reduced ? ' is-reduced' : ''}` },
      h('div', { class: 'jade-secret-head' },
        h('span', { class: 'jade-mini-icon lit', html: JADE_MINI_ICON_SVG }),
        h('span', {}, secretUnlocked ? 'Cổng Đêm Hội Ngọc Vực đã mở' : 'Ấn Ngọc Vực đã viên mãn 16/16'),
      ),
      h('p', { class: 'jade-secret-desc' }, 'Triệu hồi Tứ Linh giáng hạ nhập Tứ Trụ trước Điện Thái Hoà trong Kinh Thành.'),
      button(
        `${JADE_MINI_ICON_SVG}<span>${secretUnlocked ? 'Vào Đêm Hội Ngọc Vực' : 'Mở cổng Đêm Hội Ngọc Vực'}</span>`,
        'primary btn-jade-secret',
        () => {
          close();
          onEnterSecret();
        },
      ),
    )
    : null;
  const pendingBar = pending.length > 0 && onClaimPending
    ? h('div', { class: 'jade-pending-bar' },
      h('span', { class: 'jade-pending-text' }, `Kho đang giữ ${pending.length} mảnh mới (Màn ${pending.join(', ')})`),
      button('<span>Ghép mảnh ngay</span>', 'primary small btn-jade-claim', () => {
        const nextId = pending[0];
        close();
        onClaimPending(nextId);
      }),
    )
    : null;

  const regionsBox = h('div', { class: 'jade-regions-list' });
  const allRegionIds: ReadonlyArray<1 | 2 | 3 | 4> = [1, 2, 3, 4];
  for (const rId of allRegionIds) {
    const rMeta = REGIONS.find((r) => r.id === rId);
    const title = rMeta ? rMeta.name : 'Đình làng cổ (Vùng 4)';
    const ids = [1, 2, 3, 4].map((k) => (rId - 1) * 4 + k);
    const chips = ids.map((id) => {
      const lv = LEVELS.find((l) => l.id === id);
      const got = set.has(id);
      const cls = `jade-slot-chip${got ? ' is-got' : ''}${!lv ? ' is-soon' : ''}`;
      return h('span', {
        class: cls,
        title: lv ? `Màn ${id}: ${lv.name}` : `Màn ${id} (Vùng 4 · sắp ra mắt)`,
      },
        h('span', { class: `jade-mini-icon${got ? ' lit' : ''}`, html: JADE_MINI_ICON_SVG }),
        h('span', {}, lv ? `Màn ${id}` : `M${id} (V4)`),
      );
    });
    regionsBox.append(
      h('div', { class: 'jade-region-row' },
        h('span', { class: 'jade-region-label' }, title),
        h('div', { class: 'jade-region-chips' }, ...chips),
      ),
    );
  }

  const modal = h('div', { class: 'modal panel jade-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ấn Ngọc Vực' },
    h('div', { class: 'jade-modal-head' },
      h('h2', { class: 'modal-title' }, 'Ấn Ngọc Vực'),
      h('span', { class: 'jade-modal-count' }, `${count} / ${JADE_SEAL_TOTAL} mảnh`),
    ),
    h('p', { class: 'jade-modal-sub' }, 'Đạt 3 sao từ độ khó Thường trở lên ở mỗi màn để ghép lại cổ ấn.'),
    h('div', { class: 'jade-modal-body' },
      h('div', { class: 'jade-modal-seal' }, seal),
      pendingBar,
      msgEl,
      mysteryNote,
      secretBox,
      regionsBox,
    ),
    h('div', { class: 'modal-actions' },
      button('<span>Đóng</span>', 'primary', () => close()),
    ),
  );

  const overlay = h('div', { class: 'overlay dialog-overlay jade-overlay' }, modal);
  let closed = false;
  const onKey = (ev: KeyboardEvent): void => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      close();
    }
  };
  const close = (): void => {
    if (closed) return;
    closed = true;
    audio.play('click');
    window.removeEventListener('keydown', onKey);
    overlay.remove();
  };
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  window.addEventListener('keydown', onKey);
  root.append(overlay);

  if (animatingShard !== null) {
    window.setTimeout(() => {
      if (modal.isConnected) audio.playJadeChime(count);
    }, reduced ? 50 : 620);
  }
}
