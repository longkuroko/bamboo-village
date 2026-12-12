import { audio } from '../core/audio';
import { ACCOUNT_ACTION_LABEL, AccountControlView, AccountMenuAction } from './auth-logic';
import { ICON, button, h } from './dom';

export interface AccountControlHandlers {
  /** Khách bấm "Đăng nhập" */
  login(): void;
  /** mục trong menu nhỏ của người đã đăng nhập */
  menuAction(action: AccountMenuAction): void;
}

/**
 * Nút tài khoản ở góc trên bên phải menu chính. Khách: nút vàng "Đăng nhập" mở hộp thoại.
 * Đã đăng nhập: nút hiện tên tài khoản, bấm mở menu nhỏ (Esc hoặc bấm ra ngoài để đóng).
 * Chỉ lo phần DOM; nội dung do `accountControlView` (auth-logic) quyết định.
 */
export class AccountControl {
  readonly el: HTMLElement;
  private readonly toggle: HTMLButtonElement;
  private readonly menu: HTMLElement;
  private view: AccountControlView | null = null;
  private open = false;

  constructor(private readonly handlers: AccountControlHandlers) {
    this.toggle = button('', 'gold account-btn', () => this.onToggle());
    this.menu = h('div', { class: 'account-menu', role: 'menu' });
    this.menu.hidden = true;
    this.el = h('div', { class: 'menu-account' }, this.toggle, this.menu);
    this.el.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape' || !this.open) return;
      ev.stopPropagation();
      this.close();
      this.toggle.focus();
    });
    document.addEventListener('pointerdown', (ev) => {
      if (this.open && !this.el.contains(ev.target as Node)) this.close();
    });
  }

  update(view: AccountControlView): void {
    this.view = view;
    const guest = view.kind === 'guest';
    this.toggle.className = `btn ${guest ? 'gold' : 'secondary'} account-btn`;
    this.toggle.innerHTML = `${ICON.user}<span class="account-name"></span>${guest ? '' : ICON.chevron}`;
    (this.toggle.querySelector('.account-name') as HTMLElement).textContent = view.label;
    this.toggle.setAttribute('aria-label', view.ariaLabel);
    if (guest) this.toggle.removeAttribute('aria-haspopup');
    else this.toggle.setAttribute('aria-haspopup', 'menu');
    this.toggle.removeAttribute('aria-expanded');
    if (!guest) this.toggle.setAttribute('aria-expanded', String(this.open));
    this.menu.replaceChildren(...view.actions.map((action) => this.menuItem(action)));
    if (guest) this.close();
  }

  private menuItem(action: AccountMenuAction): HTMLButtonElement {
    const item = h('button', { type: 'button', class: `account-menu-item${action === 'logout' ? ' danger' : ''}`, role: 'menuitem' }, ACCOUNT_ACTION_LABEL[action]);
    item.addEventListener('click', () => {
      this.close();
      this.handlers.menuAction(action);
    });
    return item;
  }

  private onToggle(): void {
    if (!this.view) return;
    if (this.view.kind === 'guest') {
      this.handlers.login();
      return;
    }
    audio.play('click');
    if (this.open) this.close();
    else this.openMenu();
  }

  private openMenu(): void {
    this.open = true;
    this.menu.hidden = false;
    this.toggle.setAttribute('aria-expanded', 'true');
    (this.menu.firstElementChild as HTMLElement | null)?.focus();
  }

  private close(): void {
    this.open = false;
    this.menu.hidden = true;
    if (this.view?.kind === 'user') this.toggle.setAttribute('aria-expanded', 'false');
  }
}
