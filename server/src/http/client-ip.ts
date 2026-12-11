import type { Context } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';

/** IP của client: X-Real-IP do nginx đặt (khi trustProxy), nếu không thì địa chỉ socket. Chỉ dùng làm khoá giới hạn tần suất, không lưu DB. */
export function clientIp(c: Context, trustProxy: boolean): string {
  if (trustProxy) {
    const real = c.req.header('x-real-ip')?.trim();
    if (real) return real.slice(0, 64);
  }
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}
