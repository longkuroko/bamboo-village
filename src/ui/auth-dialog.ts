import { audio } from '../core/audio';
import { ApiError } from '../core/account-api';
import type { EnterOutcome, ForeignProgressChoice } from '../core/account-session';
import { AUTH_LIMITS } from '../data/account-config';
import {
  AuthMode, authErrorMessage, fieldForError, validateAuthForm,
} from './auth-logic';
import { button, h } from './dom';
import { openModal } from './modal';

export interface AuthDialogDeps {
  /** gọi đăng nhập/đăng ký; ném ApiError khi thất bại */
  submit(mode: AuthMode, email: string, password: string): Promise<EnterOutcome>;
  /** hộp thoại đã đóng sau khi gọi xong (`cancelled`: người chơi từ chối ở câu hỏi dữ liệu của tài khoản khác) */
  done(mode: AuthMode, outcome: EnterOutcome): void;
}

const TAB_LABEL: Record<AuthMode, string> = { login: 'Đăng nhập', register: 'Đăng ký' };
const SUBMIT_LABEL: Record<AuthMode, string> = { login: 'Đăng nhập', register: 'Tạo tài khoản' };
const SUBMIT_PENDING = 'Đang gửi…';

/** Hộp thoại Đăng nhập / Đăng ký. Chơi Khách không cần mở hộp thoại này. */
export function showAuthDialog(root: HTMLElement, deps: AuthDialogDeps, initial: AuthMode = 'login'): void {
  audio.play('click');
  openModal(root, {
    label: 'Tài khoản',
    modalClass: 'auth scrollable',
    build: (close) => {
      let mode: AuthMode = initial;
      let pending = false;

      const field = (label: string, input: HTMLInputElement): HTMLElement =>
        h('label', { class: 'auth-field' }, h('span', { class: 'auth-label' }, label), input);

      const email = h('input', {
        type: 'email', name: 'email', class: 'auth-input', autocomplete: 'username', inputmode: 'email',
        maxlength: AUTH_LIMITS.emailMax, autocapitalize: 'none', spellcheck: 'false', required: true,
      });
      const password = h('input', {
        type: 'password', name: 'password', class: 'auth-input', maxlength: AUTH_LIMITS.passwordMax, required: true,
      });
      const hint = h('p', { class: 'auth-hint', id: 'auth-hint' });
      const error = h('p', { class: 'auth-error', role: 'alert' });
      const submit = h('button', { type: 'submit', class: 'btn primary' });
      const cancel = button('<span>Để sau</span>', 'secondary', () => {
        audio.play('click');
        close();
      });
      const tabs = h('div', { class: 'auth-tabs', role: 'tablist', 'aria-label': 'Chọn đăng nhập hoặc đăng ký' });
      const tabButtons = new Map<AuthMode, HTMLButtonElement>();

      const showError = (msg: string, which: 'email' | 'password'): void => {
        error.textContent = msg;
        (which === 'email' ? email : password).setAttribute('aria-invalid', 'true');
      };
      const clearError = (): void => {
        error.textContent = '';
        email.removeAttribute('aria-invalid');
        password.removeAttribute('aria-invalid');
      };
      const setPending = (on: boolean): void => {
        pending = on;
        for (const el of [email, password, submit, cancel]) (el as HTMLButtonElement).disabled = on;
        submit.textContent = on ? SUBMIT_PENDING : SUBMIT_LABEL[mode];
        submit.setAttribute('aria-busy', String(on));
      };
      const applyMode = (next: AuthMode): void => {
        mode = next;
        for (const [m, b] of tabButtons) {
          b.setAttribute('aria-selected', String(m === mode));
          b.tabIndex = m === mode ? 0 : -1;
        }
        password.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
        if (mode === 'register') password.setAttribute('aria-describedby', 'auth-hint');
        else password.removeAttribute('aria-describedby');
        hint.textContent = mode === 'register'
          ? `Mật khẩu từ ${AUTH_LIMITS.passwordMin} ký tự trở lên. Chưa cần xác minh email.`
          : 'Tiến trình các màn đã mở khoá sẽ tự nạp về máy này.';
        submit.textContent = SUBMIT_LABEL[mode];
        clearError();
      };

      for (const m of ['login', 'register'] as const) {
        const b = button(TAB_LABEL[m], 'secondary small auth-tab', () => {
          if (pending) return;
          audio.play('click');
          applyMode(m);
        }, { role: 'tab' });
        tabButtons.set(m, b);
        tabs.append(b);
      }
      tabs.addEventListener('keydown', (ev) => {
        if (pending || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
        const next: AuthMode = mode === 'login' ? 'register' : 'login';
        applyMode(next);
        tabButtons.get(next)?.focus();
        ev.preventDefault();
      });

      const form = h('form', { class: 'auth-form', novalidate: true },
        field('Email', email), field('Mật khẩu', password), hint, error,
        h('div', { class: 'modal-actions' }, cancel, submit));
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (pending) return;
        clearError();
        const problems = validateAuthForm(mode, email.value, password.value);
        if (problems.email || problems.password) {
          const which = problems.email ? 'email' : 'password';
          showError((problems.email ?? problems.password) as string, which);
          (which === 'email' ? email : password).focus();
          return;
        }
        setPending(true);
        void deps.submit(mode, email.value.trim(), password.value).then(
          (outcome) => {
            close();
            deps.done(mode, outcome);
          },
          (err: unknown) => {
            setPending(false);
            const code = err instanceof ApiError ? err.code : 'unknown';
            const which = fieldForError(code);
            showError(authErrorMessage(code, err instanceof ApiError ? err.retryAfterSec : undefined), which);
            (which === 'email' ? email : password).focus();
          },
        );
      });

      applyMode(mode);
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Giữ lại tiến trình'),
          h('p', { class: 'modal-sub' }, 'Chơi Khách vẫn được. Có tài khoản thì các màn đã mở khoá theo bạn sang máy khác.'),
          tabs,
          form,
        ],
        focus: email,
      };
    },
  });
}

export interface LogoutDialogDeps {
  /** keepLocal=true: giữ bản trên máy này (mặc định); false: xoá bản trên máy này (server không bị xoá) */
  choose(keepLocal: boolean): void;
}

/** Hỏi khi đăng xuất: giữ hay xoá bản tiến trình trên máy này. Tiến trình trên máy chủ luôn được giữ. */
export function showLogoutDialog(root: HTMLElement, deps: LogoutDialogDeps): void {
  audio.play('click');
  openModal(root, {
    label: 'Đăng xuất',
    build: (close) => {
      const pick = (keep: boolean) => (): void => {
        audio.play('click');
        close();
        deps.choose(keep);
      };
      const keep = button('<span>Giữ trên máy này</span>', 'primary', pick(true));
      const wipe = button('<span>Xoá khỏi máy này</span>', 'danger', pick(false));
      const cancel = button('<span>Huỷ</span>', 'secondary', () => {
        audio.play('click');
        close();
      });
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Đăng xuất?'),
          h('p', { class: 'modal-sub' }, 'Tiến trình của bạn vẫn được giữ trên máy chủ, đăng nhập lại là có ngay. Còn bản trên máy này thì sao?'),
          h('p', { class: 'modal-sub' }, 'Nếu giữ lại, người khác đăng nhập trên máy này sẽ được hỏi có gộp bản đó vào tài khoản của họ không.'),
          h('div', { class: 'modal-actions col' }, keep, wipe, cancel),
        ],
        focus: keep,
      };
    },
  });
}

export interface ForeignProgressDialogDeps {
  /** email đã che của tài khoản đang sở hữu dữ liệu trên máy */
  previousOwnerLabel: string;
  choose(choice: ForeignProgressChoice): void;
}

/** Máy còn dữ liệu của tài khoản khác: gộp vào tài khoản đang đăng nhập, bỏ đi, hay không đăng nhập. Esc = huỷ đăng nhập. */
export function showForeignProgressDialog(root: HTMLElement, deps: ForeignProgressDialogDeps): void {
  audio.play('click');
  let chosen = false;
  const decide = (choice: ForeignProgressChoice): void => {
    if (chosen) return;
    chosen = true;
    deps.choose(choice);
  };
  openModal(root, {
    label: 'Dữ liệu của tài khoản khác',
    modalClass: 'scrollable',
    onEscape: () => decide('cancel'),
    build: (close) => {
      const pick = (choice: ForeignProgressChoice) => (): void => {
        audio.play('click');
        close();
        decide(choice);
      };
      const discard = button('<span>Bỏ dữ liệu cũ, dùng của tài khoản này</span>', 'primary', pick('discard'));
      const merge = button('<span>Gộp vào tài khoản này</span>', 'secondary', pick('merge'));
      const cancel = button('<span>Không đăng nhập</span>', 'secondary', pick('cancel'));
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Máy này còn dữ liệu của người khác'),
          h('p', { class: 'modal-sub' }, `Trên máy này đang có tiến trình của tài khoản ${deps.previousOwnerLabel}. Bạn muốn làm gì với nó?`),
          h('p', { class: 'modal-sub' }, 'Gộp nghĩa là các màn và sao đó sẽ được cộng vào tài khoản bạn vừa đăng nhập. Bỏ đi thì máy này dùng đúng bản đã lưu của tài khoản bạn.'),
          h('div', { class: 'modal-actions col' }, discard, merge, cancel),
        ],
        focus: discard,
      };
    },
  });
}
