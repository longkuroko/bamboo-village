/**
 * Kiểm tích hợp trên stack THẬT (nginx → api → Postgres): chỉ chạy khi đặt INTEGRATION_BASE_URL,
 * ví dụ INTEGRATION_BASE_URL=http://127.0.0.1:18080 npx vitest run tests/integration.test.ts
 * (stack do docker compose dựng; tạo tài khoản ngẫu nhiên mỗi lần chạy).
 */
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { defaultSave } from '../../src/core/save';

const BASE = process.env.INTEGRATION_BASE_URL;
const run = BASE ? describe : describe.skip;

interface Reply {
  status: number;
  body: any;
  cookie: string | null;
}

async function call(method: string, path: string, body?: unknown, cookie?: string | null): Promise<Reply> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const sc = res.headers.get('set-cookie');
  return { status: res.status, body: text ? JSON.parse(text) : null, cookie: sc ? sc.split(';')[0] : null };
}

const newEmail = (): string => `kiem-thu-${randomUUID()}@example.test`;
const PASSWORD = `mk-${randomUUID()}`;
const save = (normal: number[], over: Record<string, unknown> = {}) => {
  const d = defaultSave();
  d.stars.normal = normal;
  return { ...d, ...over };
};
const put = (cookie: string | null, epoch: number, data: unknown, settingsDirty = false) =>
  call('PUT', '/api/v1/progress', { schemaVersion: 2, epoch, settingsDirty, data }, cookie);

run('api thật qua nginx + Postgres', () => {
  it('health: api nói chuyện được với DB', async () => {
    const r = await call('GET', '/api/v1/health');
    expect(r).toMatchObject({ status: 200, body: { status: 'ok' } });
  });

  it('đăng ký → /me → đăng xuất → đăng nhập lại; trùng email 409; sai mật khẩu 401', async () => {
    const email = newEmail();
    const username = `kt_${randomUUID().slice(0, 8)}`;
    const reg = await call('POST', '/api/v1/auth/register', { email, username, password: PASSWORD });
    expect(reg.status).toBe(201);
    expect(reg.cookie).toMatch(/^ttlt_session=/);
    // tên đăng nhập: duy nhất không phân biệt hoa thường (ràng buộc UNIQUE thật trong Postgres), đăng nhập bằng tên được
    const dup = await call('POST', '/api/v1/auth/register', { email: newEmail(), username: username.toUpperCase(), password: PASSWORD });
    expect(dup).toMatchObject({ status: 409, body: { error: 'username_taken' } });
    expect((await call('POST', '/api/v1/auth/login', { identifier: username.toUpperCase(), password: PASSWORD })).status).toBe(200);
    expect((await call('GET', '/api/v1/auth/me', undefined, reg.cookie)).body.user.email).toBe(email);
    expect((await call('POST', '/api/v1/auth/register', { email: email.toUpperCase(), password: PASSWORD })).status).toBe(409);
    expect((await call('POST', '/api/v1/auth/logout', {}, reg.cookie)).status).toBe(204);
    expect((await call('GET', '/api/v1/auth/me', undefined, reg.cookie)).status).toBe(401);
    expect((await call('POST', '/api/v1/auth/login', { email, password: 'sai-' + PASSWORD })).status).toBe(401);
    const login = await call('POST', '/api/v1/auth/login', { email, password: PASSWORD });
    expect(login.status).toBe(200);
    expect((await call('GET', '/api/v1/auth/me', undefined, login.cookie)).status).toBe(200);
  });

  it('tiến trình: hai "thiết bị" (hai phiên) gộp max; đăng nhập lại vẫn thấy; T5 song song; T4 reset/epoch', async () => {
    const email = newEmail();
    const a = (await call('POST', '/api/v1/auth/register', { email, password: PASSWORD })).cookie;
    const b = (await call('POST', '/api/v1/auth/login', { email, password: PASSWORD })).cookie;
    expect((await call('GET', '/api/v1/progress', undefined, a)).body.data).toBeNull();

    expect((await put(a, 0, save([3, 1, 0, 0], { unlocked: 2 }))).status).toBe(200);
    const merged = await put(b, 0, save([1, 3, 2, 0], { unlocked: 3 }));
    expect(merged.body.data.stars.normal).toEqual([3, 3, 2, 0]);
    expect(merged.body.rev).toBe(2);

    const fresh = (await call('POST', '/api/v1/auth/login', { email, password: PASSWORD })).cookie;
    expect((await call('GET', '/api/v1/progress', undefined, fresh)).body.data.stars.normal).toEqual([3, 3, 2, 0]);

    const [p1, p2] = await Promise.all([put(a, 0, save([0, 0, 0, 3])), put(b, 0, save([0, 0, 3, 0]))]);
    expect([p1.status, p2.status]).toEqual([200, 200]);
    const after = (await call('GET', '/api/v1/progress', undefined, a)).body;
    expect(after.rev).toBe(4);
    expect(after.data.stars.normal).toEqual([3, 3, 3, 3]);

    const reset = await call('POST', '/api/v1/progress/reset', { epoch: 0 }, a);
    expect(reset.body.epoch).toBe(1);
    expect(reset.body.data.stars.normal).toEqual([0, 0, 0, 0]);
    const stale = await put(b, 0, save([3, 3, 3, 3]));
    expect(stale.status).toBe(409);
    expect(stale.body.data.stars.normal).toEqual([0, 0, 0, 0]);
  });

  it('T7 trên stack thật: dữ liệu sai 422, quá 8 KB 413 (nginx hoặc api), thiếu đăng nhập 401', async () => {
    const email = newEmail();
    const a = (await call('POST', '/api/v1/auth/register', { email, password: PASSWORD })).cookie;
    expect((await put(a, 0, { version: 2, stars: { normal: [9, 9, 9, 9] } })).status).toBe(422);
    expect((await put(a, 0, { ...defaultSave(), pad: 'x'.repeat(9000) })).status).toBe(413);
    expect((await put(null, 0, defaultSave())).status).toBe(401);
  });

  it('mật khẩu thô không xuất hiện ở phản hồi; cookie phiên HttpOnly + SameSite=Lax', async () => {
    const res = await fetch(`${BASE}/api/v1/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: newEmail(), password: PASSWORD }),
    });
    const sc = res.headers.get('set-cookie') ?? '';
    expect(sc).toMatch(/HttpOnly/i);
    expect(sc).toMatch(/SameSite=Lax/i);
    expect(await res.text()).not.toContain(PASSWORD);
  });
});
