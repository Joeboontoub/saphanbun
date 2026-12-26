import { describe, expect, it } from 'vitest';
import { seed } from '../state/seed';
import * as flow from './flow';
import { baht } from './format';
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
      expect(() => act(w, null)).toThrow('เข้าสู่ระบบ');
      expect(() => act(w, 'ไม่มีคนนี้')).toThrow('เข้าสู่ระบบ');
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

describe('การสมัคร', () => {
  const u = { uid: 'x', phone: '0899999999', name: ' ก้อย ' };
  it('สมัครเองได้บทบาทผู้ร่วมบุญเท่านั้น แม้ส่งบทบาทอื่นมา', () => {
    const w = flow.register(start(), { ...u, role: 'board' } as typeof u, true, NOW);
    expect(w.users.at(-1)).toMatchObject({ role: 'donor', name: 'ก้อย' });
  });
  it('ต้องยินยอม ต้องมีชื่อ และเบอร์ซ้ำไม่ได้', () => {
    expect(() => flow.register(start(), u, false, NOW)).toThrow('ยินยอม');
    expect(() => flow.register(start(), { ...u, name: ' ' }, true, NOW)).toThrow('ชื่อ');
    expect(() => flow.register(start(), { ...u, phone: '0800000001' }, true, NOW)).toThrow('มีบัญชีแล้ว');
  });
});
