import { describe, expect, it } from 'vitest';
import { LEVEL_COUNT, defaultSave } from '../../src/core/save';
import { HasherBusyError } from '../src/auth/password-hasher';
import { MemoryRateLimiter, TestRig, makeRig } from './support/memory';

const JSON_H = { 'content-type': 'application/json' };

function post(rig: TestRig, path: string, body: unknown, cookie?: string, extra: Record<string, string> = {}): Promise<Response> {
  return Promise.resolve(rig.app.request(path, {
    method: 'POST', headers: { ...JSON_H, ...(cookie ? { cookie } : {}), ...extra }, body: JSON.stringify(body),
  }));
}

function cookieOf(res: Response): string {
  const raw = res.headers.get('set-cookie') ?? '';
  return raw.split(';')[0];
}

async function signUp(rig: TestRig, email = 'nguoi@choi.vn', password = 'mat-khau-dai-du'): Promise<string> {
  const res = await post(rig, '/api/v1/auth/register', { email, password });
  expect(res.status).toBe(201);
  return cookieOf(res);
}

function putProgress(rig: TestRig, cookie: string, body: unknown): Promise<Response> {
  return Promise.resolve(rig.app.request('/api/v1/progress', { method: 'PUT', headers: { ...JSON_H, cookie }, body: JSON.stringify(body) }));
}

const withStars = (normal: number[], extra: Record<string, unknown> = {}) => {
  const d = defaultSave();
  d.stars.normal = normal;
  return { ...d, ...extra };
};

/** Pads a per-level array with zeros up to LEVEL_COUNT, as the server does for older saves. */
const padLevels = (a: number[]): number[] => [...a, ...Array<number>(Math.max(0, LEVEL_COUNT - a.length)).fill(0)];

describe('đăng ký / đăng nhập / đăng xuất', () => {
  it('đăng ký tạo phiên: cookie HttpOnly + SameSite=Lax, /me trả email', async () => {
    const rig = makeRig();
    const res = await post(rig, '/api/v1/auth/register', { email: ' Nguoi@Choi.VN ', password: 'mat-khau-dai-du' });
    expect(res.status).toBe(201);
    const sc = res.headers.get('set-cookie') ?? '';
    expect(sc).toMatch(/ttlt_session=/);
    expect(sc).toMatch(/HttpOnly/i);
    expect(sc).toMatch(/SameSite=Lax/i);
    expect(sc).not.toMatch(/Secure/i);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const me = await rig.app.request('/api/v1/auth/me', { headers: { cookie: cookieOf(res) } });
    expect(await me.json()).toEqual({ user: { email: 'nguoi@choi.vn', username: null } });
  });

  it('không lưu mật khẩu thô; email lưu chữ thường', async () => {
    const rig = makeRig();
    await signUp(rig, 'A@X.com', 'bi-mat-khong-lo');
    expect(rig.users.rows[0].email).toBe('a@x.com');
    expect(rig.users.rows[0].passwordHash).not.toBe('bi-mat-khong-lo');
  });

  it('đăng ký trùng email (khác hoa thường) → 409; dữ liệu sai → 422', async () => {
    const rig = makeRig();
    await signUp(rig, 'a@x.com');
    expect((await post(rig, '/api/v1/auth/register', { email: 'A@x.com', password: 'mat-khau-dai-du' })).status).toBe(409);
    expect((await post(rig, '/api/v1/auth/register', { email: 'khong-phai-email', password: 'mat-khau-dai-du' })).status).toBe(422);
    const short = await post(rig, '/api/v1/auth/register', { email: 'b@x.com', password: '123' });
    expect(short.status).toBe(422);
    expect(await short.json()).toEqual({ error: 'password_too_short' });
    expect((await post(rig, '/api/v1/auth/register', [])).status).toBe(422);
  });

  it('đăng nhập sai email và sai mật khẩu cho phản hồi GIỐNG HỆT (chống dò email)', async () => {
    const rig = makeRig();
    await signUp(rig, 'co@x.com', 'mat-khau-dai-du');
    const wrongPw = await post(rig, '/api/v1/auth/login', { email: 'co@x.com', password: 'sai-mat-khau-1' });
    const noUser = await post(rig, '/api/v1/auth/login', { email: 'khong@x.com', password: 'sai-mat-khau-1' });
    expect(wrongPw.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(await wrongPw.text()).toBe(await noUser.text());
    expect(wrongPw.headers.get('set-cookie')).toBeNull();
  });

  it('băm giả lỗi ở lần đầu không bị nhớ: lần sau đăng nhập email lạ vẫn 401 chứ không kẹt 503 (m1)', async () => {
    const rig = makeRig();
    await signUp(rig, 'co@x.com');
    const realHash = rig.hasher.hash.bind(rig.hasher);
    let fail = true;
    rig.hasher.hash = async (pw: string) => {
      if (fail) throw new HasherBusyError('đầy');
      return realHash(pw);
    };
    const first = await post(rig, '/api/v1/auth/login', { email: 'la@x.com', password: 'sai-mat-khau-1' });
    expect(first.status).toBe(503);
    fail = false;
    for (let i = 0; i < 2; i++) {
      expect((await post(rig, '/api/v1/auth/login', { email: 'la@x.com', password: 'sai-mat-khau-1' })).status).toBe(401);
    }
  });

  it('đăng nhập đúng cấp phiên mới; /me chưa đăng nhập → 401', async () => {
    const rig = makeRig();
    await signUp(rig, 'co@x.com', 'mat-khau-dai-du');
    const ok = await post(rig, '/api/v1/auth/login', { email: 'CO@x.com', password: 'mat-khau-dai-du' });
    expect(ok.status).toBe(200);
    expect((await rig.app.request('/api/v1/auth/me')).status).toBe(401);
    expect((await rig.app.request('/api/v1/auth/me', { headers: { cookie: 'ttlt_session=rac' } })).status).toBe(401);
  });

  it('đăng xuất thu hồi phiên phía server (cookie cũ hết dùng được)', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const out = await post(rig, '/api/v1/auth/logout', {}, cookie);
    expect(out.status).toBe(204);
    expect((await rig.app.request('/api/v1/auth/me', { headers: { cookie } })).status).toBe(401);
  });

  it('tối đa N phiên mỗi người: phiên cũ nhất bị loại', async () => {
    const rig = makeRig(); // maxSessionsPerUser = 3
    await signUp(rig, 'a@x.com');
    const cookies: string[] = [];
    for (let i = 0; i < 4; i++) cookies.push(cookieOf(await post(rig, '/api/v1/auth/login', { email: 'a@x.com', password: 'mat-khau-dai-du' })));
    expect(rig.sessions.rows).toHaveLength(3);
    expect((await rig.app.request('/api/v1/auth/me', { headers: { cookie: cookies[0] } })).status).toBe(401);
    expect((await rig.app.request('/api/v1/auth/me', { headers: { cookie: cookies[3] } })).status).toBe(200);
  });

  it('giới hạn tốc độ đăng nhập theo email → 429 + Retry-After, không băm thêm', async () => {
    const rig = makeRig({ limits: { loginByEmail: new MemoryRateLimiter({ limit: 2, windowMs: 60_000 }) } });
    await signUp(rig, 'a@x.com');
    const before = rig.hasher.calls;
    for (let i = 0; i < 2; i++) await post(rig, '/api/v1/auth/login', { email: 'a@x.com', password: 'sai-mat-khau-1' });
    const res = await post(rig, '/api/v1/auth/login', { email: 'a@x.com', password: 'mat-khau-dai-du' });
    expect(res.status).toBe(429);
    expect(Number(res.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(rig.hasher.calls - before).toBe(2);
  });

  it('khoá giới hạn dùng cùng chuẩn hoá với đăng nhập: biến thể Unicode/hoa thường không né được (M1)', async () => {
    const rig = makeRig({ limits: { loginByEmail: new MemoryRateLimiter({ limit: 3, windowMs: 60_000 }) } });
    await signUp(rig, 'alice@x.vn');
    const variants = ['alice@x.vn', 'ALICE@x.vn', ' Alice@X.vn ', '\uFF41lice@x.vn', 'a\uFF4Cice@x.vn'];
    const statuses: number[] = [];
    for (const email of variants) statuses.push((await post(rig, '/api/v1/auth/login', { email, password: 'sai-mat-khau-1' })).status);
    expect(statuses).toEqual([401, 401, 401, 429, 429]);
  });

  it('định danh không hợp lệ đếm theo IP chứ không dùng chung một khoá rỗng', async () => {
    const rig = makeRig({ limits: { loginByEmail: new MemoryRateLimiter({ limit: 2, windowMs: 60_000 }) } });
    const ipA = { 'x-real-ip': '10.0.0.1' };
    const ipB = { 'x-real-ip': '10.0.0.2' };
    const send = (extra: Record<string, string>, body: unknown): Promise<Response> => post(rig, '/api/v1/auth/login', body, undefined, extra);
    for (let i = 0; i < 2; i++) await send(ipA, { email: 42, password: 'x' });
    expect((await send(ipA, { email: 42, password: 'x' })).status).toBe(429);
    expect((await send(ipB, { email: 42, password: 'x' })).status).toBe(401);
  });

  it('log không chứa email, mật khẩu hay token', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig, 'bi-mat@x.com', 'mat-khau-rat-rieng');
    await post(rig, '/api/v1/auth/login', { email: 'bi-mat@x.com', password: 'sai-mat-khau-1' });
    await rig.app.request('/api/v1/auth/me', { headers: { cookie } });
    const all = rig.logs.join('\n');
    expect(all).not.toContain('bi-mat@x.com');
    expect(all).not.toContain('mat-khau');
    expect(all).not.toContain(cookie.split('=')[1]);
  });
});

describe('đăng nhập bằng email HOẶC tên đăng nhập', () => {
  const PW = 'mat-khau-dai-du';
  const withUser = async (rig: TestRig, email = 'an@x.vn', username = 'An.Nguyen_9'): Promise<void> => {
    const res = await post(rig, '/api/v1/auth/register', { email, username, password: PW });
    expect(res.status).toBe(201);
  };

  it('đăng ký có tên đăng nhập: lưu dạng chuẩn hoá, /me trả về; không có tên thì null', async () => {
    const rig = makeRig();
    const res = await post(rig, '/api/v1/auth/register', { email: 'an@x.vn', username: ' An.Nguyen_9 ', password: PW });
    expect(await res.json()).toEqual({ user: { email: 'an@x.vn', username: 'an.nguyen_9' } });
    expect(rig.users.rows[0].username).toBe('an.nguyen_9');
    const me = await rig.app.request('/api/v1/auth/me', { headers: { cookie: cookieOf(res) } });
    expect(await me.json()).toEqual({ user: { email: 'an@x.vn', username: 'an.nguyen_9' } });
    for (const empty of [undefined, null, '']) {
      const r2 = await post(rig, '/api/v1/auth/register', { email: `k${String(empty)}@x.vn`, username: empty, password: PW });
      expect(r2.status).toBe(201);
    }
  });

  it('đăng nhập bằng tên (không phân biệt hoa thường/Unicode) và bằng email đều vào được cùng một tài khoản', async () => {
    const rig = makeRig();
    await withUser(rig);
    for (const identifier of ['an.nguyen_9', 'AN.NGUYEN_9', ' An.Nguyen_9 ', '\uFF21n.nguyen_9', 'an@x.vn', 'AN@X.VN']) {
      const res = await post(rig, '/api/v1/auth/login', { identifier, password: PW });
      expect(res.status, identifier).toBe(200);
      expect((await res.json() as { user: { email: string } }).user.email).toBe('an@x.vn');
    }
    // trường `email` cũ vẫn dùng được
    expect((await post(rig, '/api/v1/auth/login', { email: 'an@x.vn', password: PW })).status).toBe(200);
  });

  it('không lộ định danh có tồn tại hay không: phản hồi y hệt và đều băm đúng một lần', async () => {
    const rig = makeRig();
    await withUser(rig);
    const wrongPw = await post(rig, '/api/v1/auth/login', { identifier: 'an.nguyen_9', password: 'sai-mat-khau-1' });
    const wrongPwEmail = await post(rig, '/api/v1/auth/login', { identifier: 'an@x.vn', password: 'sai-mat-khau-1' });
    await post(rig, '/api/v1/auth/login', { identifier: 'khoi.dong', password: 'sai-mat-khau-1' }); // lần đầu còn tính băm giả
    const before = rig.hasher.calls;
    const noUser = await post(rig, '/api/v1/auth/login', { identifier: 'khong.ai_co', password: 'sai-mat-khau-1' });
    expect(rig.hasher.calls - before).toBe(1);
    const noEmail = await post(rig, '/api/v1/auth/login', { identifier: 'khong@ai.co', password: 'sai-mat-khau-1' });
    const garbage = await post(rig, '/api/v1/auth/login', { identifier: 'a', password: 'sai-mat-khau-1' });
    const bodies = await Promise.all([wrongPw, wrongPwEmail, noUser, noEmail, garbage].map(async (r) => [r.status, await r.text()]));
    for (const b of bodies) expect(b).toEqual([401, bodies[0][1]]);
  });

  it('giới hạn tốc độ tính theo định danh ĐÃ chuẩn hoá: tên và biến thể của nó dùng chung một bộ đếm', async () => {
    const rig = makeRig({ limits: { loginByEmail: new MemoryRateLimiter({ limit: 2, windowMs: 60_000 }) } });
    await withUser(rig);
    const st: number[] = [];
    for (const identifier of ['an.nguyen_9', 'AN.nguyen_9', '\uFF41n.nguyen_9', 'An.Nguyen_9']) {
      st.push((await post(rig, '/api/v1/auth/login', { identifier, password: 'sai-mat-khau-1' })).status);
    }
    expect(st).toEqual([401, 401, 429, 429]);
  });

  it('đăng ký trùng tên (khác hoa thường) → 409 username_taken; trùng email vẫn 409 email_taken; tên sai dạng → 422', async () => {
    const rig = makeRig();
    await withUser(rig);
    const dupName = await post(rig, '/api/v1/auth/register', { email: 'khac@x.vn', username: 'AN.NGUYEN_9', password: PW });
    expect(dupName.status).toBe(409);
    expect(await dupName.json()).toEqual({ error: 'username_taken' });
    const dupMail = await post(rig, '/api/v1/auth/register', { email: 'AN@x.vn', username: 'ten.moi', password: PW });
    expect(dupMail.status).toBe(409);
    expect(await dupMail.json()).toEqual({ error: 'email_taken' });
    for (const bad of ['ab', 'a'.repeat(21), 'co@at', 'có dấu', 'a b c', 7, {}]) {
      const res = await post(rig, '/api/v1/auth/register', { email: 'z@x.vn', username: bad, password: PW });
      expect(res.status, JSON.stringify(bad)).toBe(422);
      expect(await res.json()).toEqual({ error: 'invalid_username' });
    }
    expect(rig.users.rows).toHaveLength(1);
  });

  it('tên đăng nhập không thể trùng khoá với email: có @ luôn là email', async () => {
    const rig = makeRig();
    await withUser(rig, 'an@x.vn', 'bob');
    // đặt username trông giống email của người khác bị từ chối ngay ở bước kiểm dạng
    const res = await post(rig, '/api/v1/auth/register', { email: 'bob@x.vn', username: 'an@x.vn', password: PW });
    expect(res.status).toBe(422);
    // 'bob' là tên đăng nhập, không phải email: không đăng nhập được bằng "bob@..." của người khác
    expect((await post(rig, '/api/v1/auth/login', { identifier: 'bob@x.vn', password: PW })).status).toBe(401);
  });

  it('tài khoản cũ (chưa có tên) đăng nhập bằng email, rồi đặt tên đăng nhập sau', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig, 'cu@x.vn');
    expect(rig.users.rows[0].username).toBeNull();
    const unauth = await post(rig, '/api/v1/auth/username', { username: 'ten.moi' });
    expect(unauth.status).toBe(401);
    const set = await post(rig, '/api/v1/auth/username', { username: ' Ten.Moi ' }, cookie);
    expect(set.status).toBe(200);
    expect(await set.json()).toEqual({ user: { email: 'cu@x.vn', username: 'ten.moi' } });
    const login = await post(rig, '/api/v1/auth/login', { identifier: 'TEN.MOI', password: 'mat-khau-dai-du' });
    expect(login.status).toBe(200);
  });

  it('đặt tên: sai dạng → 422, trùng người khác → 409, giữ nguyên tên của chính mình → 200', async () => {
    const rig = makeRig();
    await withUser(rig, 'an@x.vn', 'an_1');
    const cookie = await signUp(rig, 'be@x.vn');
    expect((await post(rig, '/api/v1/auth/username', { username: 'x' }, cookie)).status).toBe(422);
    const taken = await post(rig, '/api/v1/auth/username', { username: 'AN_1' }, cookie);
    expect(taken.status).toBe(409);
    expect(await taken.json()).toEqual({ error: 'username_taken' });
    expect((await post(rig, '/api/v1/auth/username', { username: 'be_1' }, cookie)).status).toBe(200);
    expect((await post(rig, '/api/v1/auth/username', { username: 'be_1' }, cookie)).status).toBe(200);
  });
});

describe('lỗi DB tạm thời', () => {
  it.each([['55P03'], ['57014'], ['57P01']])('mã Postgres %s (lock/statement timeout, shutdown) → 503 + Retry-After, không phải 500 (m5)', async (code) => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    rig.progress.update = async () => {
      throw Object.assign(new Error('pg'), { code });
    };
    const res = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: defaultSave() });
    expect(res.status).toBe(503);
    expect(res.headers.get('retry-after')).toBeTruthy();
    expect(await res.json()).toEqual({ error: 'busy' });
  });
});

describe('dòng tiến trình hỏng trong DB (m4)', () => {
  it('GET/PUT báo lỗi 500 và KHÔNG ghi đè dòng hỏng bằng bản mặc định', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const userId = rig.users.rows[0].id;
    const corrupt = { epoch: 0, rev: 5, progress: { unlocked: 'không phải số' }, settings: { difficulty: 'x' }, updatedAt: new Date() };
    rig.progress.rows.set(userId, corrupt);
    expect((await rig.app.request('/api/v1/progress', { headers: { cookie } })).status).toBe(500);
    const put = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: defaultSave() });
    expect(put.status).toBe(500);
    expect(rig.progress.rows.get(userId)).toBe(corrupt); // nguyên vẹn, cùng đối tượng
  });

  it('dòng mới tạo (rỗng) vẫn dùng bình thường như tài khoản chưa có tiến trình', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    rig.progress.rows.set(rig.users.rows[0].id, { epoch: 0, rev: 0, progress: {}, settings: {}, updatedAt: new Date() });
    const res = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 0, 0, 0]) });
    expect(res.status).toBe(200);
  });
});

describe('bảo vệ request', () => {
  it('CSRF: Origin lạ hoặc cross-site bị 403; cùng origin và không có Origin thì qua', async () => {
    const rig = makeRig();
    const body = { email: 'a@x.com', password: 'mat-khau-dai-du' };
    const evil = await post(rig, '/api/v1/auth/register', body, undefined, { origin: 'https://evil.example', host: 'localhost:8080' });
    expect(evil.status).toBe(403);
    const site = await post(rig, '/api/v1/auth/register', body, undefined, { 'sec-fetch-site': 'cross-site' });
    expect(site.status).toBe(403);
    const same = await post(rig, '/api/v1/auth/register', body, undefined, { origin: 'http://localhost:8080', host: 'localhost:8080' });
    expect(same.status).toBe(201);
  });

  it('Content-Type không phải JSON → 415; JSON hỏng → 400; body quá lớn → 413', async () => {
    const rig = makeRig();
    const form = await rig.app.request('/api/v1/auth/login', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' });
    expect(form.status).toBe(415);
    const bad = await rig.app.request('/api/v1/auth/login', { method: 'POST', headers: JSON_H, body: '{khong-phai-json' });
    expect(bad.status).toBe(400);
    const big = await rig.app.request('/api/v1/auth/login', { method: 'POST', headers: JSON_H, body: JSON.stringify({ email: 'a@x.com', password: 'x'.repeat(5000) }) });
    expect(big.status).toBe(413);
  });

  it('health: 200 khi DB ổn, 503 khi DB lỗi; đường lạ → 404 JSON', async () => {
    expect((await makeRig().app.request('/healthz')).status).toBe(200);
    expect((await makeRig({ healthy: false }).app.request('/api/v1/health')).status).toBe(503);
    expect((await makeRig().app.request('/api/v1/khong-co')).status).toBe(404);
  });
});

describe('tiến trình: GET/PUT/reset', () => {
  it('chưa đăng nhập → 401 ở mọi endpoint tiến trình', async () => {
    const rig = makeRig();
    expect((await rig.app.request('/api/v1/progress')).status).toBe(401);
    expect((await rig.app.request('/api/v1/progress', { method: 'PUT', headers: JSON_H, body: '{}' })).status).toBe(401);
    expect((await post(rig, '/api/v1/progress/reset', { epoch: 0 })).status).toBe(401);
  });

  it('GET lần đầu: data null, epoch 0; PUT đầu tiên tạo dòng (tiến trình Khách thành khởi đầu)', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const first = await (await rig.app.request('/api/v1/progress', { headers: { cookie } })).json();
    expect(first).toMatchObject({ epoch: 0, rev: 0, data: null });
    const res = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 1, 0, 0], { unlocked: 2 }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.rev).toBe(1);
    expect(body.data.stars.normal).toEqual(padLevels([3, 1, 0, 0]));
    const again = await (await rig.app.request('/api/v1/progress', { headers: { cookie } })).json();
    expect(again.data.stars.normal).toEqual(padLevels([3, 1, 0, 0]));
  });

  it('T1: hai thiết bị gửi sao khác nhau → server giữ max và trả bản đã gộp', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 1, 0, 0]) });
    const res = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([1, 3, 2, 0]) });
    expect((await res.json()).data.stars.normal).toEqual(padLevels([3, 3, 2, 0]));
  });

  it('T3: tuỳ chọn chỉ đổi khi settingsDirty', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: true, data: { ...defaultSave(), muted: true } });
    const b = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { ...defaultSave(), muted: false } });
    expect((await b.json()).data.muted).toBe(true);
  });

  it('T4: epoch lỗi thời → 409 stale_epoch kèm bản server; reset giữ tuỳ chọn và lưu bản trước', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: true, data: { ...withStars([3, 3, 3, 3], { unlocked: 4 }), muted: true } });
    const reset = await post(rig, '/api/v1/progress/reset', { epoch: 0 }, cookie);
    expect(reset.status).toBe(200);
    const r = await reset.json();
    expect(r.epoch).toBe(1);
    expect(r.data.stars.normal).toEqual(padLevels([0, 0, 0, 0]));
    expect(r.data.unlocked).toBe(1);
    expect(r.data.muted).toBe(true);
    expect([...rig.progress.rows.values()][0].prevProgress).toBeTruthy();
    // máy cũ (epoch 0, offline) gửi dữ liệu cũ: không được hồi sinh
    const stale = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 3, 3, 3], { unlocked: 4 }) });
    expect(stale.status).toBe(409);
    const s = await stale.json();
    expect(s.error).toBe('stale_epoch');
    expect(s.epoch).toBe(1);
    expect(s.data.stars.normal).toEqual(padLevels([0, 0, 0, 0]));
    expect((await post(rig, '/api/v1/progress/reset', { epoch: 0 }, cookie)).status).toBe(409);
  });

  it('T5: hai PUT song song cùng người → rev tăng đúng 2 và kết quả là hợp nhất cả hai', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const [a, b] = await Promise.all([
      putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 0, 0, 0]) }),
      putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([0, 2, 0, 0]) }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    const final = await (await rig.app.request('/api/v1/progress', { headers: { cookie } })).json();
    expect(final.rev).toBe(2);
    expect(final.data.stars.normal).toEqual(padLevels([3, 2, 0, 0]));
  });

  it('T6: gửi lại cùng một save nhiều lần không đổi kết quả', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const body = { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { ...withStars([2, 0, 0, 0], { unlocked: 2 }), attempts: { easy: [0, 0, 0, 0], normal: [4, 0, 0, 0], nightmare: [0, 0, 0, 0] } } };
    await putProgress(rig, cookie, body);
    const second = await (await putProgress(rig, cookie, body)).json();
    expect(second.data.attempts.normal).toEqual(padLevels([4, 0, 0, 0]));
  });

  it('T7: dữ liệu sai → 422, quá 8 KB → 413, JSON lạ → bỏ trường lạ; không ghi gì', async () => {
    const rig = makeRig();
    const cookie = await signUp(rig);
    const bads: unknown[] = [
      { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { version: 2, stars: { normal: [9, 0, 0, 0] } } },
      { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { version: 2, stars: { normal: [1, 2] } } },
      { schemaVersion: 2, epoch: -1, settingsDirty: false, data: defaultSave() },
      { schemaVersion: 2, epoch: 0, settingsDirty: 'có', data: defaultSave() },
      { schemaVersion: 2, epoch: 0, settingsDirty: false },
      'chuoi',
    ];
    for (const b of bads) expect((await putProgress(rig, cookie, b)).status).toBe(422);
    expect((await putProgress(rig, cookie, { schemaVersion: 1, epoch: 0, settingsDirty: false, data: defaultSave() })).status).toBe(409);
    const huge = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { ...defaultSave(), pad: 'x'.repeat(9000) } });
    expect(huge.status).toBe(413);
    expect(rig.progress.rows.size).toBe(0); // chưa ghi/tạo dòng nào
    const odd = await putProgress(rig, cookie, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: { ...defaultSave(), admin: true } });
    expect(odd.status).toBe(200);
    expect(JSON.stringify([...rig.progress.rows.values()][0])).not.toContain('admin');
  });

  it('giới hạn ghi theo người dùng → 429', async () => {
    const rig = makeRig({ limits: { progressWrite: new MemoryRateLimiter({ limit: 1, windowMs: 60_000 }) } });
    const cookie = await signUp(rig);
    const body = { schemaVersion: 2, epoch: 0, settingsDirty: false, data: defaultSave() };
    expect((await putProgress(rig, cookie, body)).status).toBe(200);
    expect((await putProgress(rig, cookie, body)).status).toBe(429);
  });

  it('người này không đọc/ghi được tiến trình của người kia', async () => {
    const rig = makeRig();
    const a = await signUp(rig, 'a@x.com');
    const b = await signUp(rig, 'b@x.com');
    await putProgress(rig, a, { schemaVersion: 2, epoch: 0, settingsDirty: false, data: withStars([3, 0, 0, 0]) });
    const mine = await (await rig.app.request('/api/v1/progress', { headers: { cookie: b } })).json();
    expect(mine.data).toBeNull();
  });
});
