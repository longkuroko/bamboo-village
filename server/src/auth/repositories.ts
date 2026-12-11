export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
}

/** Email đã có người dùng (vi phạm UNIQUE). */
export class EmailTakenError extends Error {}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  /** Ném EmailTakenError nếu email đã tồn tại. */
  create(email: string, passwordHash: string): Promise<UserRecord>;
}

export interface SessionRecord {
  userId: string;
  email: string;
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
