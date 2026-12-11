import { checkPassword, normalizeEmail } from './credentials';
import type { PasswordHasher } from './password-hasher';
import { EmailTakenError, SessionRecord, SessionRepository, UserRepository } from './repositories';
import type { TokenService } from './token-service';

/** Lỗi nghiệp vụ xác thực; `code` là mã ổn định cho client (client dịch ra tiếng Việt). */
export class AuthError extends Error {
  constructor(readonly code: 'invalid_email' | 'password_too_short' | 'password_too_long' | 'invalid_password' | 'email_taken' | 'invalid_credentials') {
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
  user: { id: string; email: string };
}

const DAY_MS = 86_400_000;
export const daysToMs = (days: number): number => days * DAY_MS;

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

  async register(rawEmail: unknown, rawPassword: unknown): Promise<IssuedSession> {
    const email = normalizeEmail(rawEmail);
    if (!email) throw new AuthError('invalid_email');
    const problem = checkPassword(rawPassword);
    if (problem === 'too_short') throw new AuthError('password_too_short');
    if (problem === 'too_long') throw new AuthError('password_too_long');
    if (problem) throw new AuthError('invalid_password');

    const hash = await this.hasher.hash(rawPassword as string);
    try {
      const user = await this.users.create(email, hash);
      return await this.issue(user.id, user.email);
    } catch (err) {
      if (err instanceof EmailTakenError) throw new AuthError('email_taken');
      throw err;
    }
  }

  async login(rawEmail: unknown, rawPassword: unknown): Promise<IssuedSession> {
    const email = normalizeEmail(rawEmail);
    const password = typeof rawPassword === 'string' && rawPassword.length <= 1024 ? rawPassword : null;
    const user = email ? await this.users.findByEmail(email) : null;
    // Luôn băm một lần dù email có tồn tại hay không; phản hồi lỗi đồng nhất.
    const stored = user?.passwordHash ?? (await this.getDummyHash());
    const ok = password !== null && (await this.hasher.verify(password, stored));
    if (!user || !ok) throw new AuthError('invalid_credentials');
    return this.issue(user.id, user.email);
  }

  async logout(token: string): Promise<void> {
    await this.sessions.deleteByTokenHash(this.tokens.hash(token));
  }

  async authenticate(token: string): Promise<SessionRecord | null> {
    return this.sessions.findValid(this.tokens.hash(token), this.now());
  }

  private async issue(userId: string, email: string): Promise<IssuedSession> {
    const token = this.tokens.generate();
    const expiresAt = new Date(this.now().getTime() + this.settings.sessionTtlMs);
    await this.sessions.create(userId, this.tokens.hash(token), expiresAt, this.settings.maxSessionsPerUser);
    return { token, expiresAt, user: { id: userId, email } };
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
