import { describe, expect, it } from 'vitest';
import { baht, money } from './format';
import { findTampered, sealAll, totals, withBalance } from './ledger';
import { isVotingOpen, tally, votesNeeded, type Ballot } from './vote';
import { seed } from '../state/seed';

const ballot = (b: Partial<Ballot>): Ballot => ({ eligible: 100, planYes: 0, planUids: [], yes: 0, no: 0, votes: {}, ...b });

describe('กติกาโหวตเกิน 60%', () => {
  it('60% พอดีไม่ผ่าน ต้องเกินเท่านั้น', () => {
    expect(tally(ballot({ yes: 60 })).passed).toBe(false);
    expect(tally(ballot({ yes: 61 })).passed).toBe(true);
  });
  it('คำนวณเสียงที่ต้องได้ถูกต้องทุกจำนวน 1 ถึง 5,000 คน', () => {
    for (let n = 1; n <= 5000; n++) {
      const k = votesNeeded(n);
      expect(k * 100 > n * 60 && (k - 1) * 100 <= n * 60, `n=${n}`).toBe(true);
    }
  });
  it('คนที่ยังไม่โหวตไม่นับว่ายินยอม', () => {
    const t = tally(ballot({ eligible: 214, planYes: 97, yes: 21, no: 6 }));
    expect([t.yes, t.waiting, t.needed, t.missing, t.passed]).toEqual([118, 90, 129, 11, false]);
  });
  it('คนที่ยินยอมตามแผนแล้วกดเอง ถูกนับเสียงเดียว และถอนได้', () => {
    const r = ballot({ eligible: 10, planYes: 5, planUids: ['a'] });
    expect(tally({ ...r, votes: { a: 'yes' } })).toMatchObject({ yes: 5, no: 0, waiting: 5 });
    expect(tally({ ...r, votes: { a: 'no' } })).toMatchObject({ yes: 4, no: 1, waiting: 5 });
  });
  it('เสียงเกินจำนวนผู้มีสิทธิ์ต้องแจ้งข้อผิดพลาด', () => {
    expect(() => tally(ballot({ eligible: 2, planYes: 2, yes: 1 }))).toThrow();
  });
  it('ไม่มีผู้มีสิทธิ์ถือว่าไม่ผ่าน', () => {
    expect(tally(ballot({ eligible: 0 })).passed).toBe(false);
  });
  it('ปิดโหวตตรงเวลา', () => {
    const r = { status: 'voting' as const, closesAt: '2026-12-30T10:00:00.000Z' };
    expect(isVotingOpen(r, new Date('2026-12-30T09:59:59Z'))).toBe(true);
    expect(isVotingOpen(r, new Date('2026-12-30T10:00:00Z'))).toBe(false);
  });
});

describe('สมุดบัญชี', () => {
  const s = seed(new Date('2026-12-26T08:00:00+07:00'));
  const water = s.book.filter((e) => e.projectId === 'water');

  it('ยอดเข้า ออก และคงเหลือตรงกัน', () => {
    expect(totals(water)).toEqual({ received: baht(86400), spent: baht(32000), balance: baht(54400) });
    expect(withBalance(water).at(-1)?.balance).toBe(baht(54400));
  });
  it('ไม่มีโปรเจกต์ใดยอดติดลบระหว่างทาง', () => {
    for (const p of s.projects) {
      const rows = withBalance(s.book.filter((e) => e.projectId === p.id));
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every((r) => r.balance >= 0)).toBe(true);
    }
  });
  it('งบรวมของทุกโปรเจกต์เท่ากับเป้าหมาย', () => {
    for (const p of s.projects) expect(p.budget.reduce((a, b) => a + b.amount, 0)).toBe(p.goal);
  });
  it('แก้ยอด ลบ หรือสลับรายการย้อนหลัง ต้องตรวจพบ', async () => {
    const book = await sealAll(s.book);
    expect(await findTampered(book)).toBeNull();
    expect(await findTampered(book.map((e, i) => (i === 2 ? { ...e, amount: e.amount + 1 } : e)))).toBe(book[2]!.id);
    expect(await findTampered(book.filter((_, i) => i !== 1))).toBe(book[2]!.id);
    expect(await findTampered([book[1]!, book[0]!, ...book.slice(2)])).toBe(book[1]!.id);
  });
  it('แสดงจำนวนเงินมีสตางค์เมื่อจำเป็น', () => {
    expect([money(baht(24500)), money(baht(20.5))]).toEqual(['24,500', '20.50']);
  });
});
