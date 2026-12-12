import { checkPassword, normalizeEmail, normalizeLoginIdentifier, normalizeUsername } from './credentials';
import type { PasswordHasher } from './password-hasher';
import { EmailTakenError, SessionRecord, SessionRepository, UserRecord, UserRepository, UsernameTakenError } from './repositories';
import type { TokenService } from './token-service';

export type AuthErrorCode =
  | 'invalid_email' | 'invalid_username' | 'password_too_short' | 'password_too_long' | 'invalid_password'
  | 'email_taken' | 'username_taken' | 'invalid_credentials';

/** Lỗi nghiệp vụ xác thực; `code` là mã ổn định cho client (client dịch ra tiếng Việt). */
export class AuthError extends Error {
  constructor(readonly code: AuthErrorCode) {
    super(code);
  }
}

export interface AuthSettings {
  sessionTtlMs: number;
  maxSessionsPerUser: number;
}

export interface IssuedSession {
  token: string;
  expiresAt: Date;
  user: { id: string; email: string; username: string | null };
}

const DAY_MS = 86_400_000;
export const daysToMs = (days: number): number => days * DAY_MS;

function optionalUsername(raw: unknown): string | null {
  if (raw === undefined || raw === null || raw === '') return null;
  const username = normalizeUsername(raw);
  if (!username) throw new AuthError('invalid_username');
  return username;
}

export class AuthService {
  /** băm giả để đăng nhập email không tồn tại tốn thời gian như email có thật (chống dò email qua thời gian) */
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly settings: AuthSettings,
    private readonly now: () => Date = () => new Date(),
  ) {}

  /** `rawUsername` tuỳ chọn: undefined/null/chuỗi rỗng = không đặt. */
  async register(rawEmail: unknown, rawPassword: unknown, rawUsername?: unknown): Promise<IssuedSession> {
    const email = normalizeEmail(rawEmail);
    if (!email) throw new AuthError('invalid_email');
    const username = optionalUsername(rawUsername);
    const problem = checkPassword(rawPassword);
    if (problem === 'too_short') throw new AuthError('password_too_short');
    if (problem === 'too_long') throw new AuthError('password_too_long');
    if (problem) throw new AuthError('invalid_password');
    const hash = await this.hasher.hash(rawPassword as string);
    try {
      return await this.issue(await this.users.create(email, username, hash));
    } catch (err) {
      if (err instanceof EmailTakenError) throw new AuthError('email_taken');
      if (err instanceof UsernameTakenError) throw new AuthError('username_taken');
      throw err;
    }
  }

  /** Đăng nhập bằng email HOẶC tên đăng nhập (có `@` là email). Phản hồi lỗi và thời gian không phân biệt "không tồn tại" với "sai mật khẩu". */
  async login(rawIdentifier: unknown, rawPassword: unknown): Promise<IssuedSession> {
    const id = normalizeLoginIdentifier(rawIdentifier);
    const password = typeof rawPassword === 'string' && rawPassword.length <= 1024 ? rawPassword : null;
    const user = id ? await (id.kind === 'email' ? this.users.findByEmail(id.value) : this.users.findByUsername(id.value)) : null;
    // Luôn băm một lần dù định danh có tồn tại hay không; phản hồi lỗi đồng nhất.
    const stored = user?.passwordHash ?? (await this.getDummyHash());
    const ok = password !== null && (await this.hasher.verify(password, stored));
    if (!user || !ok) throw new AuthError('invalid_credentials');
    return this.issue(user);
  }

  /** Đặt/đổi tên đăng nhập của người đang đăng nhập (cho tài khoản cũ chưa có tên). Trả tên đã chuẩn hoá. */
  async setUsername(userId: string, rawUsername: unknown): Promise<string> {
    const username = normalizeUsername(rawUsername);
    if (!username) throw new AuthError('invalid_username');
    try {
      await this.users.setUsername(userId, username);
    } catch (err) {
      if (err instanceof UsernameTakenError) throw new AuthError('username_taken');
      throw err;
    }
    return username;
  }

  async logout(token: string): Promise<void> {
    await this.sessions.deleteByTokenHash(this.tokens.hash(token));
  }

  async authenticate(token: string): Promise<SessionRecord | null> {
    return this.sessions.findValid(this.tokens.hash(token), this.now());
  }

  private async issue(user: Pick<UserRecord, 'id' | 'email' | 'username'>): Promise<IssuedSession> {
    const token = this.tokens.generate();
    const expiresAt = new Date(this.now().getTime() + this.settings.sessionTtlMs);
    await this.sessions.create(user.id, this.tokens.hash(token), expiresAt, this.settings.maxSessionsPerUser);
    return { token, expiresAt, user: { id: user.id, email: user.email, username: user.username } };
  }

  private getDummyHash(): Promise<string> {
    if (this.dummyHash === null) {
      const job = this.hasher.hash('mat-khau-gia-khong-ai-dung-duoc');
      this.dummyHash = job;
      // Băm lỗi (vd hàng đợi đầy lúc đầu tiên) không được bị nhớ lại: lần sau thử băm lại.
      job.catch(() => {
        if (this.dummyHash === job) this.dummyHash = null;
      });
    }
    return this.dummyHash;
  }
}
