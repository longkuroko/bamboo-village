import { describe, expect, it } from 'vitest';
import type { ApiErrorCode } from '../src/core/account-api';
import {
  AUTH_MESSAGES, accountChip, authErrorMessage, fieldForError, logoutNotice, maskEmail, validateAuthForm,
} from '../src/ui/auth-logic';

describe('validateAuthForm', () => {
  it('hợp lệ → không lỗi', () => {
    expect(validateAuthForm('register', ' a@x.vn ', 'mat-khau-dai-du')).toEqual({});
    expect(validateAuthForm('login', 'a@x.vn', 'x')).toEqual({}); // đăng nhập không ép độ dài
  });
  it('đăng nhập: ô đầu nhận email HOẶC tên đăng nhập; có @ thì phải đúng dạng email', () => {
    expect(validateAuthForm('login', '', 'x').email).toMatch(/chưa nhập/);
    expect(validateAuthForm('login', 'nguoi.choi_1', 'x')).toEqual({});
    expect(validateAuthForm('login', 'a@b', 'x').email).toBe(AUTH_MESSAGES.invalid_email);
    expect(validateAuthForm('login', `${'a'.repeat(250)}@x.vn`, 'x').email).toBe(AUTH_MESSAGES.invalid_email);
  });
  it('đăng ký: email bắt buộc đúng dạng; tên đăng nhập tuỳ chọn nhưng nếu nhập phải đúng luật 3–20 ký tự a-z 0-9 _ .', () => {
    expect(validateAuthForm('register', 'abc', 'mat-khau-dai-du').email).toBe(AUTH_MESSAGES.invalid_email);
    expect(validateAuthForm('register', 'a@x.vn', 'mat-khau-dai-du', '')).toEqual({});
    expect(validateAuthForm('register', 'a@x.vn', 'mat-khau-dai-du', ' Nguoi.Choi_1 ')).toEqual({});
    for (const bad of ['ab', 'a'.repeat(21), 'co@at', 'có dấu', 'a b', 'a-b-c']) {
      expect(validateAuthForm('register', 'a@x.vn', 'mat-khau-dai-du', bad).username, bad).toBe(AUTH_MESSAGES.invalid_username);
    }
    expect(validateAuthForm('login', 'a@x.vn', 'x', 'ab').username).toBeUndefined(); // đăng nhập không có ô tên riêng
  });
  it('mật khẩu: đăng ký cần ≥ 8 ký tự; quá 128 thì chặn ở cả hai chế độ', () => {
    expect(validateAuthForm('register', 'a@x.vn', '1234567').password).toBe(AUTH_MESSAGES.password_too_short);
    expect(validateAuthForm('register', 'a@x.vn', '12345678').password).toBeUndefined();
    expect(validateAuthForm('login', 'a@x.vn', 'a'.repeat(129)).password).toBe(AUTH_MESSAGES.password_too_long);
    expect(validateAuthForm('login', 'a@x.vn', '').password).toMatch(/chưa nhập/);
  });
});

describe('thông báo lỗi tiếng Việt', () => {
  const codes = Object.keys(AUTH_MESSAGES) as ApiErrorCode[];
  it.each(codes)('mã %s có câu tiếng Việt, không lộ mã kỹ thuật', (code) => {
    const m = authErrorMessage(code);
    expect(m.length).toBeGreaterThan(10);
    expect(m).not.toMatch(/_/);
  });
  it('rate_limited kèm thời gian chờ làm tròn lên theo phút', () => {
    expect(authErrorMessage('rate_limited', 61)).toContain('2 phút');
    expect(authErrorMessage('rate_limited')).not.toContain('phút)');
  });
  it('focus đúng ô khi lỗi', () => {
    expect(fieldForError('email_taken')).toBe('email');
    expect(fieldForError('invalid_credentials')).toBe('email');
    expect(fieldForError('password_too_short')).toBe('password');
    expect(fieldForError('username_taken')).toBe('username');
    expect(fieldForError('invalid_username')).toBe('username');
  });
});

describe('maskEmail / nhãn tài khoản', () => {
  it('ẩn phần giữa, giữ ký tự đầu và tên miền', () => {
    expect(maskEmail('lang.tre@gmail.com')).toBe('l***@gmail.com');
    expect(maskEmail('a@x.vn')).toBe('a***@x.vn');
    expect(maskEmail('khong-hop-le')).toBe('***');
  });
  it('không lộ phần tên đầy đủ', () => {
    expect(maskEmail('lang.tre@gmail.com')).not.toContain('ang.tr');
  });
  it('chip: Khách nhắc đăng nhập; đã đăng nhập hiện email che + trạng thái đồng bộ', () => {
    expect(accountChip({ kind: 'guest' }, 'idle')).toEqual({ text: expect.stringContaining('Khách'), sync: 'guest' });
    const v = accountChip({ kind: 'user', email: 'langtre@x.vn', username: null }, 'synced');
    expect(v.text).toBe('Đã đăng nhập: l***@x.vn · Đã đồng bộ');
    expect(accountChip({ kind: 'user', email: 'langtre@x.vn', username: null }, 'idle').text).toBe('Đã đăng nhập: l***@x.vn');
    expect(accountChip({ kind: 'user', email: 'a@x.vn', username: null }, 'offline').text).toContain('sẽ thử lại');
    // có tên đăng nhập thì hiện tên, không hiện email
    expect(accountChip({ kind: 'user', email: 'a@x.vn', username: 'nguoi_choi' }, 'idle').text).toBe('Đã đăng nhập: nguoi_choi');
  });
});

describe('logoutNotice', () => {
  it('chỉ "done" mới nói đã đăng xuất; hai kết quả còn lại nói rõ vẫn đang đăng nhập/chưa xoá', () => {
    expect(logoutNotice('done', true)).toContain('Đã đăng xuất');
    expect(logoutNotice('done', false)).toContain('xoá bản trên máy');
    expect(logoutNotice('server-unreachable', true)).toContain('vẫn đang đăng nhập');
    expect(logoutNotice('server-unreachable', true)).not.toContain('Đã đăng xuất');
    expect(logoutNotice('blocked-unsynced', false)).toContain('chưa lưu lên máy chủ');
  });
});
