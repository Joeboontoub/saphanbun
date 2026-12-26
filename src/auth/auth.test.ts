import { describe, expect, it } from 'vitest';
import { maskPhone, parseCode, parsePhone, toE164 } from '../domain/phone';
import { CODE_LIFE_MS, demoAuth, MAX_TRIES } from './demo';

describe('เบอร์โทร', () => {
  it('รับได้หลายรูปแบบ รวมเลขไทย', () => {
    for (const x of ['0812345678', '081-234-5678', '081 234 5678', '+66812345678', '66812345678', '๐๘๑๒๓๔๕๖๗๘']) expect(parsePhone(x), x).toBe('0812345678');
  });
  it('ไม่รับเบอร์บ้าน เบอร์ไม่ครบ หรือยาวเกิน', () => {
    for (const x of ['', '021234567', '081234567', '08123456789', '0512345678', 'abc']) expect(parsePhone(x), x).toBeNull();
  });
  it('แปลงรูปแบบและปิดเบอร์', () => {
    expect([toE164('0812345678'), maskPhone('0812345678'), parseCode('๑๒๓ 45-6789')]).toEqual(['+66812345678', '081-xxx-5678', '123456']);
  });
});

describe('รหัส OTP ทดลอง', () => {
  const bad = (code: string) => (code === '000000' ? '111111' : '000000');
  it('รหัสถูกเข้าได้ และใช้ซ้ำไม่ได้', async () => {
    const p = await demoAuth().sendCode('0812345678');
    expect(p.demoCode).toMatch(/^\d{6}$/);
    expect((await p.confirm(p.demoCode!)).phone).toBe('0812345678');
    await expect(p.confirm(p.demoCode!)).rejects.toThrow('หมดอายุ');
  });
  it('ผิดเกินกำหนดแล้ว ใส่ถูกก็เข้าไม่ได้', async () => {
    const p = await demoAuth().sendCode('0812345678');
    for (let i = 0; i < MAX_TRIES; i++) await expect(p.confirm(bad(p.demoCode!))).rejects.toThrow('ไม่ถูกต้อง');
    await expect(p.confirm(p.demoCode!)).rejects.toThrow('หลายครั้ง');
  });
  it('หมดอายุตามเวลา', async () => {
    let t = 0;
    const p = await demoAuth(() => t).sendCode('0812345678');
    t = CODE_LIFE_MS + 1;
    await expect(p.confirm(p.demoCode!)).rejects.toThrow('หมดอายุ');
  });
});
