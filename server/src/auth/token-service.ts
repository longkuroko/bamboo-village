import { createHmac, randomBytes } from 'node:crypto';

/** Sinh token phiên và băm nó để lưu DB: DB bị lộ cũng không dùng được để giả cookie. */
export interface TokenService {
  generate(): string;
  /** 32 byte, lưu ở auth.session.token_hash */
  hash(token: string): Buffer;
}

const TOKEN_BYTES = 32; // 256 bit

export class HmacTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  generate(): string {
    return randomBytes(TOKEN_BYTES).toString('base64url');
  }

  hash(token: string): Buffer {
    return createHmac('sha256', this.secret).update(token).digest();
  }
}
