import { describe, expect, it } from 'vitest';
import { seed } from '../state/seed';
import * as flow from './flow';
import { baht } from './format';
import { totals } from './ledger';
import type { Role } from './types';
import { tally } from './vote';

const NOW = new Date('2026-12-26T08:00:00+07:00');
const LATER = new Date('2027-01-20T08:00:00+07:00');
const id = (n: number) => `demo-080000000${n}`;
const [DONOR, STAFF, BOARD1, BOARD2, AUDITOR] = [id(1), id(2), id(3), id(4), id(5)];
const WHO: Record<string, string> = { donor: DONOR!, staff: STAFF!, board: BOARD1!, auditor: AUDITOR! };
const start = () => seed(NOW);
const R = 'water-2';
const get = (w: flow.World, r = R) => w.requests.find((x) => x.id === r)!;

/** พาคำขอไปถึงขั้นที่ต้องการ */
function until(status: string): flow.World {
  let w = start();
  w = { ...w, requests: w.requests.map((r) => (r.id === R ? { ...r, yes: r.yes + 11 } : r)) };
  const steps: [string, (w: flow.World) => flow.World][] = [
    ['voting', (x) => flow.settle(x, LATER)],
    ['approving', (x) => flow.approve(flow.approve(x, BOARD1!, R, LATER), BOARD2!, R, LATER)],
    ['paying', (x) => flow.recordPayment(x, STAFF!, R, LATER)],
    ['evidence', (x) => flow.submitEvidence(x, STAFF!, { requestId: R, receipt: baht(24500) }, LATER)],
    ['checking', (x) => flow.verify(x, AUDITOR!, R, LATER)],
  ];
  for (const [at, go] of steps) {
    if (get(w).status === status) return w;
    expect(get(w).status).toBe(at);
    w = go(w);
  }
  expect(get(w).status).toBe(status);
  return w;
}

describe('สิทธิ์ของแต่ละบทบาท', () => {
  const actions: [string, string, Role, (w: flow.World, uid: string | null) => flow.World][] = [
    ['ร่วมบุญ', 'voting', 'donor', (w, u) => flow.donate(w, u, { projectId: 'boat', amount: baht(20), consent: 'self' }, NOW)],
    ['โหวต', 'voting', 'donor', (w, u) => flow.vote(w, u, { requestId: R, choice: 'yes' }, NOW)],
    ['ขอใช้เงิน', 'voting', 'staff', (w, u) => flow.createRequest(w, u, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุด', amount: baht(100), payee: 'ร้าน', documents: 'ใบเสนอราคา' }, NOW)],
    ['อนุมัติ', 'approving', 'board', (w, u) => flow.approve(w, u, R, LATER)],
    ['ไม่อนุมัติ', 'approving', 'board', (w, u) => flow.reject(w, u, { requestId: R, reason: 'แพงไป' }, LATER)],
    ['บันทึกการโอน', 'paying', 'staff', (w, u) => flow.recordPayment(w, u, R, LATER)],
    ['ส่งใบเสร็จ', 'evidence', 'staff', (w, u) => flow.submitEvidence(w, u, { requestId: R, receipt: baht(24500) }, LATER)],
    ['ตรวจผ่าน', 'checking', 'auditor', (w, u) => flow.verify(w, u, R, LATER)],
    ['ส่งกลับ', 'checking', 'auditor', (w, u) => flow.sendBack(w, u, { requestId: R, reason: 'ไม่ชัด' }, LATER)],
  ];
  for (const [name, status, allowed, act] of actions) {
    it(`${name}: ทำได้เฉพาะ ${allowed}`, () => {
      const w = until(status);
      expect(act(w, WHO[allowed]!)).not.toBe(w);
      for (const role of Object.keys(WHO).filter((r) => r !== allowed)) expect(() => act(w, WHO[role]!), role).toThrow(flow.RuleError);
      expect(() => act(w, null)).toThrow('เปิดบุญ');
      expect(() => act(w, 'ไม่มีคนนี้')).toThrow('เปิดบุญ');
    });
    it(`${name}: ข้ามขั้นไม่ได้`, () => {
      if (['ร่วมบุญ', 'ขอใช้เงิน'].includes(name)) return;
      for (const other of ['voting', 'approving', 'paying', 'evidence', 'checking', 'done'].filter((s) => s !== status)) {
        expect(() => act(until(other), WHO[allowed]!), other).toThrow(flow.RuleError);
      }
    });
  }
});

describe('เส้นทางเงินทั้งเส้น', () => {
  it('ครบทุกขั้นแล้วยอดเงินลดลงเท่าที่ขอพอดี', () => {
    const w = until('done');
    expect(flow.balanceOf(w, 'water')).toBe(baht(54400 - 24500));
    expect(w.evidence.find((e) => e.requestId === R)?.verifiedAt).toBeTruthy();
  });
  it('ก่อนกรรมการอนุมัติครบ เงินยังไม่ออก', () => {
    for (const s of ['voting', 'approving', 'paying']) expect(flow.balanceOf(until(s), 'water')).toBe(baht(54400));
  });
  it('แจ้งผู้ร่วมบุญทุกขั้น', () => {
    const titles = until('done').notices.slice(start().notices.length).filter((n) => !n.uid).map((n) => n.icon);
    expect(titles).toEqual(['check', 'sign', 'sign', 'out', 'paper', 'check']);
  });
  it('กรรมการคนเดียวอนุมัติสองครั้งไม่ได้', () => {
    const w = flow.approve(until('approving'), BOARD1!, R, LATER);
    expect(get(w).status).toBe('approving');
    expect(() => flow.approve(w, BOARD1!, R, LATER)).toThrow('อีกคน');
  });
  it('โหวตไม่ถึงเกณฑ์ เมื่อหมดเวลาถือว่าไม่ผ่าน', () => {
    const w = flow.settle(start(), LATER);
    expect(get(w).status).toBe('rejected');
    expect(flow.settle(w, LATER)).toBe(w);
  });
  it('เสียงครบแล้วแต่ยังไม่หมดเวลา ต้องรอให้คนเปลี่ยนใจได้', () => {
    const w = start();
    const full = { ...w, requests: w.requests.map((r) => (r.id === R ? { ...r, yes: r.yes + 50 } : r)) };
    expect(get(flow.settle(full, NOW)).status).toBe('voting');
  });
  it('ใบเสร็จยอดไม่ตรง ผู้ตรวจสอบกดผ่านไม่ได้ ต้องส่งกลับแล้วแก้', () => {
    let w = flow.submitEvidence(until('evidence'), STAFF!, { requestId: R, receipt: baht(24000) }, LATER);
    expect(() => flow.verify(w, AUDITOR!, R, LATER)).toThrow('ไม่ตรงกัน');
    w = flow.sendBack(w, AUDITOR!, { requestId: R, reason: 'ยอดขาด 500 บาท' }, LATER);
    w = flow.submitEvidence(w, STAFF!, { requestId: R, receipt: baht(24500) }, LATER);
    expect(get(flow.verify(w, AUDITOR!, R, LATER)).status).toBe('done');
    expect(w.evidence.filter((e) => e.requestId === R)).toHaveLength(1);
  });
});

describe('การขอใช้เงิน', () => {
  const ask = (w: flow.World, x: Partial<flow.NewRequest> = {}) =>
    flow.createRequest(w, STAFF!, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุดปฐมพยาบาล', amount: baht(10000), payee: 'ร้าน', documents: 'ใบเสนอราคา', ...x }, NOW);
  const last = (w: flow.World) => w.requests.at(-1)!;

  it('มีคำขอค้างอยู่ ขอใหม่ไม่ได้', () => {
    expect(() => ask(start(), { projectId: 'water', budgetItemId: 'w3' })).toThrow('คำขอเดิม');
  });
  it('ขอเกินเงินที่เหลือ หรือยอดผิดรูปแบบไม่ได้', () => {
    expect(() => ask(start(), { amount: baht(21000) + 1 })).toThrow('ไม่พอ');
    for (const amount of [0, -100, 1.5, NaN, Infinity]) expect(() => ask(start(), { amount }), String(amount)).toThrow('ไม่ถูกต้อง');
  });
  it('อยู่ในแผน นับเสียงยินยอมล่วงหน้า นอกแผนไม่นับ', () => {
    expect(last(ask(start()))).toMatchObject({ inPlan: true, planYes: 26, eligible: 58 });
    expect(last(ask(start(), { budgetItemId: null }))).toMatchObject({ inPlan: false, planYes: 0, eligible: 58 });
    expect(last(ask(start(), { budgetItemId: 'b2', amount: baht(12000) + 1 }))).toMatchObject({ inPlan: false, planYes: 0 });
  });
  it('แบ่งขอหลายครั้งเพื่อเลี่ยงงบไม่ได้', () => {
    const w = until('done');
    expect(flow.budgetLeft(w, w.projects[0]!, 'w2')).toBe(0);
    const again = flow.createRequest(w, STAFF!, { projectId: 'water', budgetItemId: 'w2', purpose: 'ท่อเพิ่ม', amount: baht(100), payee: 'ร้าน', documents: 'x' }, LATER);
    expect(last(again).inPlan).toBe(false);
  });
});

describe('การร่วมบุญและโหวต', () => {
  const give = (w: flow.World, consent: 'plan' | 'self', projectId = 'boat') => flow.donate(w, DONOR!, { projectId, amount: baht(20), consent }, NOW);

  it('ร่วมหลายครั้งนับเป็นคนเดียว และเปลี่ยนวิธียินยอมได้', () => {
    const p = (w: flow.World) => w.projects.find((x) => x.id === 'boat')!;
    let w = give(start(), 'plan');
    expect(p(w)).toMatchObject({ donorCount: 59, planDonors: 27 });
    w = give(w, 'plan');
    expect(p(w)).toMatchObject({ donorCount: 59, planDonors: 27 });
    w = give(w, 'self');
    expect(p(w)).toMatchObject({ donorCount: 59, planDonors: 26 });
  });
  it('ยินยอมตามแผนแล้วถอนได้ก่อนปิดโหวต', () => {
    let w = give(start(), 'plan');
    w = flow.createRequest(w, STAFF!, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุด', amount: baht(100), payee: 'ร้าน', documents: 'x' }, NOW);
    expect(tally(w.requests.at(-1)!)).toMatchObject({ yes: 27, no: 0 });
    w = flow.vote(w, DONOR!, { requestId: 'boat-1', choice: 'no' }, NOW);
    expect(tally(w.requests.at(-1)!)).toMatchObject({ yes: 26, no: 1 });
  });
  it('คนที่ร่วมบุญหลังเปิดโหวต ไม่มีสิทธิ์ในคำขอนั้น', () => {
    let w = flow.createRequest(start(), STAFF!, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุด', amount: baht(100), payee: 'ร้าน', documents: 'x' }, NOW);
    w = give(w, 'plan');
    expect(() => flow.vote(w, DONOR!, { requestId: 'boat-1', choice: 'yes' }, NOW)).toThrow('ก่อนเปิดโหวต');
    expect(w.requests.at(-1)!.eligible).toBe(58);
  });
  it('หมดเวลาแล้วโหวตไม่ได้ และรับเงินเกินเป้าไม่ได้', () => {
    expect(() => flow.vote(start(), DONOR!, { requestId: R, choice: 'yes' }, LATER)).toThrow('ปิดโหวต');
    expect(() => flow.donate(start(), DONOR!, { projectId: 'water', amount: baht(33600) + 1, consent: 'self' }, NOW)).toThrow('เกิน');
    expect(() => flow.donate(start(), DONOR!, { projectId: 'pavilion', amount: 100, consent: 'self' }, NOW)).toThrow('ปิดรับ');
  });
  it('บัญชีสาธารณะไม่มีชื่อหรือเบอร์ผู้ร่วมบุญ', () => {
    expect(JSON.stringify(give(start(), 'self').book)).not.toMatch(/สมศรี|0800000001/);
  });
});

describe('ข้อมูลผู้ร่วมบุญ', () => {
  const u = { uid: 'x', key: 'ABCDEFGHJKLM', phone: '089-999-9999', name: ' ก้อย ', email: '' };
  const reg = (x: object = {}, ok = true) => flow.register(start(), { ...u, ...x }, ok, NOW);
  it('เริ่มเองได้บทบาทผู้ร่วมบุญเท่านั้น แม้ส่งบทบาทอื่นมา', () => {
    expect(reg({ role: 'board' }).users.at(-1)).toMatchObject({ role: 'donor', name: 'ก้อย', phone: '0899999999', email: '' });
  });
  it('ต้องยินยอม มีชื่อ และเบอร์ถูก อีเมลไม่บังคับแต่ถ้าใส่ต้องถูก', () => {
    expect(() => reg({}, false)).toThrow('ยินยอม');
    expect(() => reg({ name: ' ' })).toThrow('ชื่อ');
    expect(() => reg({ phone: '021234567' })).toThrow('เบอร์');
    expect(() => reg({ email: 'koy@' })).toThrow('อีเมล');
    expect(reg({ email: 'koy@example.com' }).users.at(-1)!.email).toBe('koy@example.com');
  });
  it('เบอร์ซ้ำได้และไม่ปนกับบัญชีเดิม แต่ uid หรือกุญแจซ้ำไม่ได้', () => {
    const w = reg({ phone: '0800000001' });
    expect(w.users.filter((x) => x.phone === '0800000001').map((x) => x.uid)).toEqual([DONOR, 'x']);
    expect(() => flow.register(w, { ...u, uid: 'y' }, true, NOW)).toThrow('ไม่สำเร็จ');
    expect(() => reg({ uid: DONOR })).toThrow('ไม่สำเร็จ');
  });
  it('แก้ได้เฉพาะของตัวเอง บันทึกว่าแก้อะไร และแจ้งเจ้าของ', () => {
    const w = flow.editContact(start(), DONOR!, { name: 'สมศรี', phone: '0811111111', email: 'a@b.co' }, NOW);
    expect(w.users[0]).toMatchObject({ phone: '0811111111', email: 'a@b.co', edits: [{ fields: ['เบอร์', 'อีเมล'] }] });
    expect(w.users.slice(1)).toEqual(start().users.slice(1));
    expect(w.notices.at(-1)).toMatchObject({ uid: DONOR, projectId: null });
    expect(flow.editContact(w, DONOR!, { name: 'สมศรี', phone: '0811111111', email: 'a@b.co' }, NOW)).toBe(w);
    expect(() => flow.editContact(w, null, u, NOW)).toThrow('เปิดบุญ');
  });
});

describe('การคืนเงิน', () => {
  const LATE = new Date('2026-12-27T08:00:00+07:00');
  const give = (w: flow.World, projectId = 'boat', baht_ = 500, consent: 'plan' | 'self' = 'plan') => flow.donate(w, DONOR!, { projectId, amount: baht(baht_), consent, payer: 'ธนาคาร ก ลงท้าย 1234' }, NOW);
  const ask = (w: flow.World, donationId = w.donations.at(-1)!.id) => flow.askRefund(w, DONOR!, { donationId, reason: 'wrong' }, LATE);
  const ok2 = (w: flow.World) => flow.approveRefund(flow.approveRefund(w, BOARD1!, 'R-1', LATE), BOARD2!, 'R-1', LATE);
  const done = (w: flow.World) => flow.payRefund(ok2(ask(w)), STAFF!, 'R-1', LATE);
  const boat = (w: flow.World) => w.projects.find((p) => p.id === 'boat')!;

  it('คืนครบขั้นแล้ว ยอดเงินและจำนวนคนกลับไปเท่าเดิม แต่บัญชีเพิ่มบรรทัด ไม่ลบ', () => {
    const before = start();
    const given = give(before);
    const w = done(given);
    expect(flow.balanceOf(w, 'boat')).toBe(flow.balanceOf(before, 'boat'));
    expect(boat(w)).toMatchObject({ donorCount: 58, planDonors: 26 });
    expect(w.book.slice(0, given.book.length)).toEqual(given.book);
    expect(w.book.at(-1)).toMatchObject({ kind: 'refund', amount: -baht(500) });
    expect(totals(w.book.filter((e) => e.projectId === 'boat'))).toMatchObject({ received: baht(21000), spent: 0 });
  });
  it('คืนเข้าบัญชีเดิมที่โอนมาเท่านั้น แม้ส่งปลายทางอื่นมา', () => {
    const w = give(start());
    const x = flow.askRefund(w, DONOR!, { donationId: w.donations.at(-1)!.id, reason: 'wrong', payTo: 'บัญชีโจร' } as never, LATE);
    expect(x.refunds[0]!.payTo).toBe('ธนาคาร ก ลงท้าย 1234');
  });
  it('แก้เบอร์หรืออีเมลแล้ว ปลายทางเงินคืนไม่เปลี่ยน', () => {
    const w = flow.editContact(ask(give(start())), DONOR!, { name: 'คนอื่น', phone: '0899999999', email: 'x@y.co' }, LATE);
    expect(w.refunds[0]!.payTo).toBe('ธนาคาร ก ลงท้าย 1234');
  });
  it('ขอได้เฉพาะรายการของตัวเอง และขอซ้ำไม่ได้', () => {
    const w = flow.register(give(start()), { uid: 'x', key: 'ABCDEFGHJKLM', name: 'ก้อย', phone: '0899999999', email: '' }, true, NOW);
    expect(() => flow.askRefund(w, 'x', { donationId: w.donations.at(-1)!.id, reason: 'wrong' }, LATE)).toThrow('ไม่พบ');
    expect(() => ask(ask(w))).toThrow('ขอเงินคืนไปแล้ว');
    expect(() => ask(done(w))).toThrow('ขอเงินคืนไปแล้ว');
  });
  it('เงินที่ใช้ไปแล้วขอคืนไม่ได้', () => {
    expect(() => ask(start(), 'D-0148')).toThrow('ถูกใช้');
  });
  it('แต่ละขั้นทำได้เฉพาะหน้าที่ของตัวเอง กรรมการคนเดียวอนุมัติสองครั้งไม่ได้ ข้ามขั้นไม่ได้', () => {
    const w = ask(give(start()));
    for (const who of [DONOR, STAFF, AUDITOR]) expect(() => flow.approveRefund(w, who!, 'R-1', LATE)).toThrow(flow.RuleError);
    const one = flow.approveRefund(w, BOARD1!, 'R-1', LATE);
    expect(() => flow.approveRefund(one, BOARD1!, 'R-1', LATE)).toThrow('อีกคน');
    expect(() => flow.payRefund(one, STAFF!, 'R-1', LATE)).toThrow('ขั้น');
    for (const who of [DONOR, BOARD1, AUDITOR]) expect(() => flow.payRefund(ok2(w), who!, 'R-1', LATE)).toThrow(flow.RuleError);
    expect(() => flow.payRefund(flow.payRefund(ok2(w), STAFF!, 'R-1', LATE), STAFF!, 'R-1', LATE)).toThrow('ขั้น');
  });
  it('ยกเลิกหรือถูกปฏิเสธแล้วเงินอยู่ครบ และขอใหม่ได้', () => {
    const w = give(start());
    const c = flow.cancelRefund(ask(w), DONOR!, 'R-1', LATE);
    const no = flow.rejectRefund(ask(w), BOARD1!, { id: 'R-1', reason: 'หลักฐานไม่ตรง' }, LATE);
    for (const x of [c, no]) {
      expect(flow.balanceOf(x, 'boat')).toBe(flow.balanceOf(w, 'boat'));
      expect(ask(x).refunds).toHaveLength(2);
    }
    expect(() => flow.rejectRefund(ask(w), BOARD1!, { id: 'R-1', reason: ' ' }, LATE)).toThrow('เหตุผล');
  });
  it('เงินที่กันไว้คืน เอาไปขอใช้ไม่ได้', () => {
    const w = ask(give(start()));
    const req = (n: number) => flow.createRequest(w, STAFF!, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุด', amount: baht(n), payee: 'ร้าน', documents: 'x' }, LATE);
    expect(() => req(21001)).toThrow('ไม่พอ');
    expect(req(21000).requests).toHaveLength(5);
  });
  it('คืนครบระหว่างโหวต เสียงของคนนั้นถูกตัดออก แต่ถ้ายังมีรายการอื่นอยู่ให้คงไว้', () => {
    const vote = (w: flow.World) => flow.createRequest(w, STAFF!, { projectId: 'boat', budgetItemId: 'b1', purpose: 'ชุด', amount: baht(100), payee: 'ร้าน', documents: 'x' }, NOW);
    const once = done(vote(give(start())));
    expect(tally(once.requests.at(-1)!)).toMatchObject({ eligible: 58, yes: 26 });
    expect(() => flow.vote(once, DONOR!, { requestId: 'boat-1', choice: 'yes' }, NOW)).toThrow('ก่อนเปิดโหวต');
    const pressed = done(flow.vote(vote(give(start())), DONOR!, { requestId: 'boat-1', choice: 'no' }, NOW));
    expect(tally(pressed.requests.at(-1)!)).toMatchObject({ eligible: 58, yes: 26, no: 0 });
    const twice = done(vote(give(give(start()))));
    expect(tally(twice.requests.at(-1)!)).toMatchObject({ eligible: 59, yes: 27 });
    expect(boat(twice).donorCount).toBe(59);
  });
  it('ร่วมบุญใหม่หลังคืนเงิน นับเป็นหนึ่งคนอีกครั้ง', () => {
    expect(boat(give(done(give(start()))))).toMatchObject({ donorCount: 59, planDonors: 27 });
  });
});
