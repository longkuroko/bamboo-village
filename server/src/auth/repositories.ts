export interface UserRecord {
  id: string;
  email: string;
  /** null = chưa đặt tên đăng nhập (tài khoản cũ chỉ đăng nhập bằng email) */
  username: string | null;
  passwordHash: string;
}

/** Email đã có người dùng (vi phạm UNIQUE). */
export class EmailTakenError extends Error {}

/** Tên đăng nhập đã có người dùng (vi phạm UNIQUE). */
export class UsernameTakenError extends Error {}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  findByUsername(username: string): Promise<UserRecord | null>;
  /** Ném EmailTakenError / UsernameTakenError nếu trùng. Email, username đã chuẩn hoá. */
  create(email: string, username: string | null, passwordHash: string): Promise<UserRecord>;
  /** Đặt/đổi tên đăng nhập (đã chuẩn hoá). Ném UsernameTakenError nếu trùng. */
  setUsername(userId: string, username: string): Promise<void>;
}

export interface SessionRecord {
  userId: string;
  email: string;
  username: string | null;
}

export interface SessionRepository {
  /** Tạo phiên; giữ tối đa `maxPerUser` phiên mới nhất của người đó (xoá phiên cũ nhất). */
  create(userId: string, tokenHash: Buffer, expiresAt: Date, maxPerUser: number): Promise<void>;
  /** Phiên còn hạn theo băm token, kèm người dùng; null nếu không có/hết hạn. */
  findValid(tokenHash: Buffer, now: Date): Promise<SessionRecord | null>;
  deleteByTokenHash(tokenHash: Buffer): Promise<void>;
  /** Dọn phiên hết hạn (theo lô); trả số dòng xoá. */
  deleteExpired(now: Date, limit: number): Promise<number>;
}
