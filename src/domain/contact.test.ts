import { describe, expect, it } from 'vitest';
import { newKey, parseEmail, parseKey, showKey } from './key';
import { maskPhone, parsePhone, showPhone } from './phone';

describe('เบอร์โทร', () => {
  it('รับได้หลายรูปแบบ รวมเลขไทย', () => {
    for (const x of ['0812345678', '081-234-5678', '081 234 5678', '+66812345678', '66812345678', '๐๘๑๒๓๔๕๖๗๘']) expect(parsePhone(x), x).toBe('0812345678');
  });
  it('ไม่รับเบอร์บ้าน เบอร์ไม่ครบ หรือยาวเกิน', () => {
    for (const x of ['', '021234567', '081234567', '08123456789', '0512345678', 'abc']) expect(parsePhone(x), x).toBeNull();
  });
  it('แสดงและปิดเบอร์', () => {
    expect([showPhone('0812345678'), maskPhone('0812345678')]).toEqual(['081-234-5678', '081-xxx-5678']);
  });
});

describe('กุญแจบุญ', () => {
  it('สุ่มไม่ซ้ำ ไม่มีตัวที่อ่านสับสน และอ่านกลับได้', () => {
    const keys = Array.from({ length: 500 }, newKey);
    expect(new Set(keys).size).toBe(500);
    for (const k of keys) {
      expect(k).toMatch(/^[A-HJ-NP-Z2-9]{12}$/);
      expect(parseKey(` ${showKey(k).toLowerCase()} `)).toBe(k);
    }
  });
  it('ไม่รับกุญแจที่ผิดรูปแบบหรือเบอร์โทร', () => {
    for (const x of ['', '0812345678', 'ABCD-EFGH', 'ABCD-EFGH-JKL0', 'ABCD-EFGH-JKLMN']) expect(parseKey(x), x).toBeNull();
  });
});

it('อีเมล', () => {
  expect(parseEmail(' a.b@mail.co.th ')).toBe('a.b@mail.co.th');
  for (const x of ['', 'a', 'a@', 'a@b', 'a b@c.co', 'a@b..co', '@b.co']) expect(parseEmail(x), x).toBeNull();
});
