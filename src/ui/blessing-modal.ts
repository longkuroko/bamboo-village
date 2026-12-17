/**
 * Hộp thoại "Cây Phúc Làng" (v1.5 Sông nước — PRD §4.1, story.md §5):
 *  - Hiển thị Hương khói khả dụng / tổng Hương khói đã tích luỹ.
 *  - 3 nhánh (Nhánh Tre · Nhánh Lúa · Nhánh Đình) × 5 nút nâng cấp vĩnh viễn.
 *  - Nút "Đổi điểm miễn phí" hoàn trả 100% Hương khói ngay tức thì.
 */
import { audio } from '../core/audio';
import { SaveStore, availableIncense, totalIncenseEarned } from '../core/save';
import { BLESSING_BRANCHES, BLESSING_NODES, BlessingNodeDef, spentIncense } from '../data/blessings';
import { button, h } from './dom';
import { iconUrl } from './icon-url';

export interface BlessingModalOptions {
  save: SaveStore;
  toast(msg: string): void;
  onChange?(): void;
}

export function showBlessingModal(root: HTMLElement, opts: BlessingModalOptions): void {
  const { save, toast, onChange } = opts;

  const budgetText = h('span', { class: 'blessing-budget-val' });
  const subText = h('span', { class: 'blessing-budget-sub' });
  const grid = h('div', { class: 'blessing-grid scrollable' });
  const respecBtn = button('<span>Đổi điểm miễn phí</span>', 'secondary small', () => {
    if (!save.data.blessings.length) {
      toast('Chưa có điểm nào được cộng');
      return;
    }
    save.resetBlessings();
    audio.play('sell');
    toast('Đã hoàn trả 100% Hương khói');
    render();
    onChange?.();
  });

  const renderNode = (node: BlessingNodeDef, avail: number): HTMLElement => {
    const unlocked = save.data.blessings.includes(node.id);
    const reqMet = !node.requires || save.data.blessings.includes(node.requires);
    const canBuy = !unlocked && reqMet && avail >= node.cost;
    const stateCls = unlocked ? 'is-unlocked' : canBuy ? 'is-ready' : !reqMet ? 'is-locked' : 'is-poor';

    const statusBadge = unlocked
      ? h('span', { class: 'blessing-cost done' }, 'Đã mở ✓')
      : h('span', { class: `blessing-cost${avail < node.cost ? ' poor' : ''}` },
        h('img', { src: iconUrl('incense', 24), alt: '' }), `${node.cost}`);

    const item = h('button', {
      type: 'button',
      class: `blessing-node ${stateCls}`,
      'aria-pressed': String(unlocked),
    },
      h('div', { class: 'blessing-node-top' },
        h('span', { class: 'blessing-tier' }, `Bậc ${node.tier}`),
        h('span', { class: 'blessing-name' }, node.name),
        statusBadge,
      ),
      h('div', { class: 'blessing-desc' }, node.desc),
    );

    item.addEventListener('click', () => {
      if (unlocked) return;
      const chk = save.canUnlockBlessing(node.id);
      if (!chk.ok) {
        audio.play('deny');
        if (chk.reason) toast(chk.reason);
        return;
      }
      if (save.unlockBlessing(node.id)) {
        audio.play('upgrade');
        render();
        onChange?.();
      }
    });
    return item;
  };

  const render = (): void => {
    const total = totalIncenseEarned(save.data);
    const avail = availableIncense(save.data);
    const spent = spentIncense(save.data.blessings);
    budgetText.textContent = `${avail} Hương khói`;
    subText.textContent = `(Đã dùng ${spent}/${total} điểm cố định · Đổi miễn phí theo từng màn)`;
    respecBtn.setAttribute('aria-disabled', String(spent === 0));

    grid.innerHTML = '';
    for (const branch of BLESSING_BRANCHES) {
      const nodes = BLESSING_NODES.filter((n) => n.branch === branch.id);
      const unlockedCount = nodes.filter((n) => save.data.blessings.includes(n.id)).length;
      const col = h('section', { class: `blessing-branch branch-${branch.id}` },
        h('header', { class: 'blessing-branch-head', style: `--branch-accent:${branch.accent}` },
          h('div', { class: 'blessing-branch-title' }, branch.name, h('span', { class: 'blessing-branch-count' }, `${unlockedCount}/5`)),
          h('div', { class: 'blessing-branch-patron' }, branch.patron),
        ),
        h('div', { class: 'blessing-node-list' }, ...nodes.map((n) => renderNode(n, avail))),
      );
      grid.append(col);
    }
  };

  const modal = h('div', { class: 'modal panel blessing-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Cây Phúc Làng' },
    h('div', { class: 'blessing-head' },
      h('div', { class: 'blessing-title-wrap' },
        h('img', { class: 'blessing-head-icon', src: iconUrl('incense', 48), alt: '' }),
        h('div', {},
          h('h2', { class: 'modal-title blessing-title' }, 'Cây Phúc Làng'),
          h('p', { class: 'blessing-lore' }, 'Lòng biết ơn và sự đồng lòng của dân làng tiếp sức giữ đình qua mọi đêm trăng.'),
        ),
      ),
      h('div', { class: 'blessing-budget-bar' },
        h('div', { class: 'blessing-budget-pill' },
          h('img', { src: iconUrl('incense', 28), alt: '' }),
          budgetText,
          subText,
        ),
        respecBtn,
        button('<span>Đóng</span>', 'primary small', () => close()),
      ),
    ),
    grid,
  );

  const overlay = h('div', { class: 'overlay dialog-overlay blessing-overlay' }, modal);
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
  render();
  root.append(overlay);
}
