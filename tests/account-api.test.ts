import { describe, expect, it } from 'vitest';
import { ApiError, HttpAccountApi } from '../src/core/account-api';
import { defaultSave } from '../src/core/save';

interface Call { url: string; init: RequestInit }

function apiWith(reply: () => Response | Promise<Response>): { api: HttpAccountApi; calls: Call[] } {
  const calls: Call[] = [];
  const fetchFn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return reply();
  }) as unknown as typeof fetch;
  return { api: new HttpAccountApi(fetchFn, '/api/v1'), calls };
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

describe('HttpAccountApi', () => {
  it('gửi cùng origin kèm cookie, body JSON', async () => {
    const { api, calls } = apiWith(() => json({ user: { email: 'a@x.vn' } }, 201));
    await api.register('a@x.vn', 'mat-khau-dai-du');
    expect(calls[0].url).toBe('/api/v1/auth/register');
    expect(calls[0].init.credentials).toBe('same-origin');
    expect((calls[0].init.headers as Record<string, string>)['content-type']).toBe('application/json');
  });

  it('đăng nhập gửi `identifier`; đăng ký chỉ kèm username khi có; đặt tên gọi /auth/username', async () => {
    const { api, calls } = apiWith(() => json({ user: { email: 'a@x.vn', username: 'ten' } }));
    await api.login('ten', 'mat-khau-dai-du');
    await api.register('a@x.vn', 'mat-khau-dai-du');
    await api.register('a@x.vn', 'mat-khau-dai-du', 'ten');
    await api.setUsername('ten');
    const bodies = calls.map((c) => JSON.parse(c.init.body as string));
    expect(bodies[0]).toEqual({ identifier: 'ten', password: 'mat-khau-dai-du' });
    expect(bodies[1]).toEqual({ email: 'a@x.vn', password: 'mat-khau-dai-du' });
    expect(bodies[2]).toEqual({ email: 'a@x.vn', password: 'mat-khau-dai-du', username: 'ten' });
    expect(calls[3].url).toBe('/api/v1/auth/username');
    expect(bodies[3]).toEqual({ username: 'ten' });
  });

  it('me(): 401 → null; lỗi mạng → ApiError network', async () => {
    expect(await apiWith(() => json({ error: 'unauthenticated' }, 401)).api.me()).toBeNull();
    const { api } = apiWith(() => { throw new TypeError('fetch failed'); });
    await expect(api.me()).rejects.toMatchObject({ code: 'network' });
  });

  it('mã lỗi của api được giữ nguyên; 429 mang retryAfter', async () => {
    const { api } = apiWith(() => json({ error: 'invalid_credentials' }, 401));
    await expect(api.login('a@x.vn', 'x')).rejects.toMatchObject({ code: 'invalid_credentials', status: 401 });
    const lim = apiWith(() => json({ error: 'rate_limited' }, 429, { 'retry-after': '42' })).api;
    await expect(lim.login('a@x.vn', 'x')).rejects.toMatchObject({ code: 'rate_limited', retryAfterSec: 42 });
  });

  it('không có api phía sau (404/502 từ nginx, HTML) → unavailable', async () => {
    const html = (status: number): Response => new Response('<html>', { status });
    await expect(apiWith(() => html(404)).api.login('a', 'b')).rejects.toMatchObject({ code: 'unavailable' });
    await expect(apiWith(() => html(502)).api.login('a', 'b')).rejects.toBeInstanceOf(ApiError);
  });

  it('409 stale_epoch là kết quả hợp lệ kèm bản server, không phải lỗi', async () => {
    const snapshot = { epoch: 3, rev: 9, data: defaultSave() };
    const { api } = apiWith(() => json({ error: 'stale_epoch', ...snapshot }, 409));
    const res = await api.putProgress({ epoch: 1, settingsDirty: false, data: defaultSave() });
    expect(res.kind).toBe('stale_epoch');
    expect(res.snapshot.epoch).toBe(3);
  });

  it('PUT mang schemaVersion 2 và keepalive (đẩy nốt khi đóng tab)', async () => {
    const { api, calls } = apiWith(() => json({ epoch: 0, rev: 1, data: defaultSave() }));
    await api.putProgress({ epoch: 0, settingsDirty: true, data: defaultSave() });
    const body = JSON.parse(calls[0].init.body as string);
    expect(body).toMatchObject({ schemaVersion: 2, epoch: 0, settingsDirty: true });
    expect(calls[0].init.keepalive).toBe(true);
  });
});
