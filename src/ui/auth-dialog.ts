import { audio } from '../core/audio';
import { ApiError } from '../core/account-api';
import type { EnterOutcome, ForeignProgressChoice } from '../core/account-session';
import { AUTH_LIMITS } from '../data/account-config';
import {
  AUTH_MESSAGES, AuthField, AuthMode, authErrorMessage, fieldForError, isValidUsername, validateAuthForm,
} from './auth-logic';
import { button, h } from './dom';
import { openModal } from './modal';

export interface AuthDialogDeps {
  /** gọi đăng nhập/đăng ký; ném ApiError khi thất bại. `identifier`: email hoặc tên đăng nhập (đăng nhập), email (đăng ký); `username` chỉ khi đăng ký, có thể rỗng. */
  submit(mode: AuthMode, identifier: string, password: string, username: string): Promise<EnterOutcome>;
  /** hộp thoại đã đóng sau khi gọi xong (`cancelled`: người chơi từ chối ở câu hỏi dữ liệu của tài khoản khác) */
  done(mode: AuthMode, outcome: EnterOutcome): void;
}

const TAB_LABEL: Record<AuthMode, string> = { login: 'Đăng nhập', register: 'Đăng ký' };
const SUBMIT_LABEL: Record<AuthMode, string> = { login: 'Đăng nhập', register: 'Tạo tài khoản' };
const SUBMIT_PENDING = 'Đang gửi…';
const IDENTIFIER_LABEL: Record<AuthMode, string> = { login: 'Email hoặc tên đăng nhập', register: 'Email' };

/** Hộp thoại Đăng nhập / Đăng ký. Chơi Khách không cần mở hộp thoại này. */
export function showAuthDialog(root: HTMLElement, deps: AuthDialogDeps, initial: AuthMode = 'login'): void {
  audio.play('click');
  openModal(root, {
    label: 'Tài khoản',
    modalClass: 'auth scrollable',
    build: (close) => {
      let mode: AuthMode = initial;
      let pending = false;

      const labelText = (label: string): HTMLElement => h('span', { class: 'auth-label' }, label);
      const field = (label: HTMLElement, input: HTMLInputElement): HTMLElement => h('label', { class: 'auth-field' }, label, input);

      // Ô đầu: ở "Đăng nhập" là email HOẶC tên đăng nhập (type=text), ở "Đăng ký" là email (type=email).
      const email = h('input', {
        type: 'text', name: 'email', class: 'auth-input', autocomplete: 'username',
        maxlength: AUTH_LIMITS.emailMax, autocapitalize: 'none', spellcheck: 'false', required: true,
      });
      const emailLabel = labelText(IDENTIFIER_LABEL[initial]);
      const username = h('input', {
        type: 'text', name: 'username', class: 'auth-input', autocomplete: 'off',
        maxlength: AUTH_LIMITS.usernameMax, autocapitalize: 'none', spellcheck: 'false',
      });
      const usernameField = field(h('span', { class: 'auth-label' }, 'Tên đăng nhập ', h('small', {}, '(không bắt buộc)')), username);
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

      const inputOf = (which: AuthField): HTMLInputElement => (which === 'email' ? email : which === 'username' ? username : password);
      const showError = (msg: string, which: AuthField): void => {
        error.textContent = msg;
        inputOf(which).setAttribute('aria-invalid', 'true');
      };
      const clearError = (): void => {
        error.textContent = '';
        for (const el of [email, username, password]) el.removeAttribute('aria-invalid');
      };
      const setPending = (on: boolean): void => {
        pending = on;
        for (const el of [email, username, password, submit, cancel]) (el as HTMLButtonElement).disabled = on;
        submit.textContent = on ? SUBMIT_PENDING : SUBMIT_LABEL[mode];
        submit.setAttribute('aria-busy', String(on));
      };
      const applyMode = (next: AuthMode): void => {
        mode = next;
        for (const [m, b] of tabButtons) {
          b.setAttribute('aria-selected', String(m === mode));
          b.tabIndex = m === mode ? 0 : -1;
        }
        emailLabel.textContent = IDENTIFIER_LABEL[mode];
        email.type = mode === 'login' ? 'text' : 'email';
        email.inputMode = mode === 'login' ? 'text' : 'email';
        email.autocomplete = mode === 'login' ? 'username' : 'email';
        usernameField.hidden = mode === 'login';
        password.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
        if (mode === 'register') password.setAttribute('aria-describedby', 'auth-hint');
        else password.removeAttribute('aria-describedby');
        hint.textContent = mode === 'register'
          ? `Mật khẩu từ ${AUTH_LIMITS.passwordMin} ký tự trở lên. Tên đăng nhập (nếu đặt) dùng để đăng nhập thay email. Chưa cần xác minh email.`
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
        field(emailLabel, email), usernameField, field(labelText('Mật khẩu'), password), hint, error,
        h('div', { class: 'modal-actions' }, cancel, submit));
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (pending) return;
        clearError();
        const problems = validateAuthForm(mode, email.value, password.value, username.value);
        const firstProblem = (['email', 'username', 'password'] as const).find((f) => problems[f]);
        if (firstProblem) {
          showError(problems[firstProblem] as string, firstProblem);
          inputOf(firstProblem).focus();
          return;
        }
        setPending(true);
        void deps.submit(mode, email.value.trim(), password.value, mode === 'register' ? username.value.trim() : '').then(
          (outcome) => {
            close();
            deps.done(mode, outcome);
          },
          (err: unknown) => {
            setPending(false);
            const code = err instanceof ApiError ? err.code : 'unknown';
            const which = fieldForError(code);
            showError(authErrorMessage(code, err instanceof ApiError ? err.retryAfterSec : undefined), which);
            inputOf(which).focus();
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

export interface UsernameDialogDeps {
  /** đặt tên; ném ApiError khi thất bại (trùng/sai dạng) */
  submit(username: string): Promise<void>;
  /** đã đặt xong (hộp thoại đã đóng) */
  done(): void;
}

/** Đặt tên đăng nhập cho tài khoản cũ (chỉ có email): sau đó đăng nhập được bằng tên này. */
export function showUsernameDialog(root: HTMLElement, deps: UsernameDialogDeps): void {
  audio.play('click');
  openModal(root, {
    label: 'Đặt tên đăng nhập',
    modalClass: 'auth scrollable',
    build: (close) => {
      let pending = false;
      const input = h('input', {
        type: 'text', name: 'username', class: 'auth-input', autocomplete: 'off',
        maxlength: AUTH_LIMITS.usernameMax, autocapitalize: 'none', spellcheck: 'false', required: true, 'aria-describedby': 'username-hint',
      });
      const error = h('p', { class: 'auth-error', role: 'alert' });
      const submit = h('button', { type: 'submit', class: 'btn primary' }, 'Lưu tên');
      const cancel = button('<span>Để sau</span>', 'secondary', () => {
        audio.play('click');
        close();
      });
      const form = h('form', { class: 'auth-form', novalidate: true },
        h('label', { class: 'auth-field' }, h('span', { class: 'auth-label' }, 'Tên đăng nhập'), input),
        h('p', { class: 'auth-hint', id: 'username-hint' }, AUTH_MESSAGES.invalid_username),
        error,
        h('div', { class: 'modal-actions' }, cancel, submit));
      const fail = (msg: string): void => {
        error.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        input.focus();
      };
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        if (pending) return;
        error.textContent = '';
        input.removeAttribute('aria-invalid');
        if (!isValidUsername(input.value)) {
          fail(AUTH_MESSAGES.invalid_username);
          return;
        }
        pending = true;
        for (const el of [input, submit, cancel]) (el as HTMLButtonElement).disabled = true;
        void deps.submit(input.value.trim()).then(
          () => {
            close();
            deps.done();
          },
          (err: unknown) => {
            pending = false;
            for (const el of [input, submit, cancel]) (el as HTMLButtonElement).disabled = false;
            fail(authErrorMessage(err instanceof ApiError ? err.code : 'unknown', err instanceof ApiError ? err.retryAfterSec : undefined));
          },
        );
      });
      return {
        body: [
          h('h2', { class: 'modal-title' }, 'Đặt tên đăng nhập'),
          h('p', { class: 'modal-sub' }, 'Có tên này thì lần sau bạn đăng nhập bằng tên hoặc bằng email đều được.'),
          form,
        ],
        focus: input,
      };
    },
  });
}
