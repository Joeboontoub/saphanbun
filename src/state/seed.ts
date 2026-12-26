import { baht } from '../domain/format';
import type { World } from '../domain/flow';
import type { LedgerEntry, Role, SpendRequest, User } from '../domain/types';

export const DEMO_USERS: { phone: string; name: string; role: Role; label: string; duty: string }[] = [
  { phone: '0800000001', name: 'สมศรี', role: 'donor', label: 'ผู้ร่วมบุญ', duty: 'ร่วมบุญ โหวต ดูใบเสร็จ และขอเงินคืน' },
  { phone: '0800000002', name: 'วิชัย', role: 'staff', label: 'เจ้าหน้าที่มูลนิธิ', duty: 'ขอใช้เงิน โอนเงิน และส่งใบเสร็จ' },
  { phone: '0800000003', name: 'มาลี', role: 'board', label: 'กรรมการ คนที่ 1', duty: 'อนุมัติการใช้เงินและการคืนเงิน' },
  { phone: '0800000004', name: 'ประเสริฐ', role: 'board', label: 'กรรมการ คนที่ 2', duty: 'ต้องอนุมัติครบ 2 คน เงินจึงออกได้' },
  { phone: '0800000005', name: 'อรุณ', role: 'auditor', label: 'ผู้ตรวจสอบ', duty: 'เทียบใบเสร็จกับเงินที่โอน' },
];
export const uidOf = (phone: string): string => `demo-${phone}`;
const DONOR = uidOf('0800000001');
const STAFF = uidOf('0800000002');
const BOARD = [uidOf('0800000003'), uidOf('0800000004')];

/** ข้อมูลสมมติทั้งหมด วันที่อ้างอิงจากวันที่เปิดใช้ครั้งแรก ตัวอย่างจึงไม่หมดอายุ */
export function seed(now: Date): World {
  const at = (days: number, h = 9, m = 0): string => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  };
  const gift = (id: string, projectId: string, d: number, n: number, b: number): LedgerEntry => ({
    id, projectId, at: at(d, 18), kind: 'donation', label: 'เงินบริจาคเข้า', detail: `${n} รายการ`, amount: baht(b),
  });
  const pay = (id: string, projectId: string, d: number, label: string, b: number, requestId: string): LedgerEntry => ({
    id, projectId, at: at(d, 11, 20), kind: 'payout', label, detail: 'มีใบเสร็จ', amount: -baht(b), requestId,
  });

  const req = (r: Omit<SpendRequest, 'inPlan' | 'createdBy' | 'eligibleUids' | 'planUids' | 'votes' | 'approvals' | 'note'>): SpendRequest => ({
    ...r, inPlan: true, createdBy: STAFF, eligibleUids: r.projectId === 'water' ? [DONOR] : [], planUids: [], votes: {}, approvals: r.status === 'done' ? BOARD : [], note: '',
  });
  const users: User[] = DEMO_USERS.map(({ phone, name, role }) => ({ uid: uidOf(phone), phone, name, role, email: '', key: `DEMQ${phone.slice(-1).repeat(8)}`.replaceAll('1', '7'), edits: [], acceptedAt: at(-90) }));

  return {
    users,
    reports: [],
    refunds: [],
    donations: [{ id: 'D-0148', uid: DONOR, projectId: 'water', amount: baht(100), at: at(-16, 18), payer: 'ธนาคารตัวอย่าง ลงท้าย 4417' }],
    consent: { [DONOR]: { water: 'self' } },
    projects: [
      {
        id: 'water', title: 'เครื่องกรองน้ำให้โรงเรียนบนเกาะ', art: 'island', goal: baht(120000), donorCount: 214, planDonors: 97, status: 'open',
        budget: [
          { id: 'w1', name: 'ถังและไส้กรอง', amount: baht(32000) },
          { id: 'w2', name: 'ท่อและอุปกรณ์', amount: baht(24500) },
          { id: 'w3', name: 'ติดตั้งและดูแล 1 ปี', amount: baht(63500) },
        ],
      },
      {
        id: 'boat', title: 'ชุดปฐมพยาบาลเรือประมงเล็ก', art: 'boat', goal: baht(60000), donorCount: 58, planDonors: 26, status: 'open',
        budget: [
          { id: 'b1', name: 'ชุดปฐมพยาบาล 40 ชุด', amount: baht(48000) },
          { id: 'b2', name: 'อบรมการใช้งาน', amount: baht(12000) },
        ],
      },
      {
        id: 'pavilion', title: 'ซ่อมหลังคาศาลาชุมชนริมทะเล', art: 'pavilion', goal: baht(45000), donorCount: 96, planDonors: 41, status: 'closed',
        budget: [
          { id: 'p1', name: 'กระเบื้องและไม้', amount: baht(30000) },
          { id: 'p2', name: 'ค่าแรงช่าง', amount: baht(15000) },
        ],
      },
    ],
    book: [
      gift('L01', 'pavilion', -60, 96, 45000),
      pay('L02', 'pavilion', -45, 'จ่ายค่ากระเบื้องและไม้', 30000, 'pavilion-1'),
      pay('L03', 'pavilion', -30, 'จ่ายค่าแรงช่าง', 15000, 'pavilion-2'),
      gift('L04', 'water', -16, 163, 79000),
      gift('L05', 'water', -13, 15, 3100),
      pay('L06', 'water', -9, 'จ่ายค่าถังและไส้กรอง', 32000, 'water-1'),
      gift('L07', 'boat', -6, 58, 21000),
      gift('L08', 'water', -4, 15, 1900),
      gift('L09', 'water', -2, 21, 2400),
    ],
    requests: [
      req({ id: 'pavilion-1', projectId: 'pavilion', round: 1, purpose: 'กระเบื้องและไม้', amount: baht(30000), payee: 'ร้านตัวอย่างวัสดุ', documents: 'ใบเสนอราคา 3 ร้าน', budgetItemId: 'p1', closesAt: at(-47), status: 'done', eligible: 96, planYes: 41, yes: 30, no: 2 }),
      req({ id: 'pavilion-2', projectId: 'pavilion', round: 2, purpose: 'ค่าแรงช่าง', amount: baht(15000), payee: 'ช่างตัวอย่าง', documents: 'สัญญาจ้าง', budgetItemId: 'p2', closesAt: at(-32), status: 'done', eligible: 96, planYes: 41, yes: 27, no: 3 }),
      req({ id: 'water-1', projectId: 'water', round: 1, purpose: 'ถังและไส้กรอง', amount: baht(32000), payee: 'ร้านตัวอย่างเครื่องกรอง', documents: 'ใบเสนอราคา 3 ร้าน', budgetItemId: 'w1', closesAt: at(-11), status: 'done', eligible: 178, planYes: 82, yes: 39, no: 5 }),
      req({ id: 'water-2', projectId: 'water', round: 2, purpose: 'ท่อและอุปกรณ์ต่อน้ำ', amount: baht(24500), payee: 'ร้านตัวอย่างวัสดุ', documents: 'ใบเสนอราคา 3 ร้าน', budgetItemId: 'w2', closesAt: at(4, 20), status: 'voting', eligible: 214, planYes: 97, yes: 21, no: 6 }),
    ],
    evidence: [
      { requestId: 'pavilion-1', approved: baht(30000), paid: baht(30000), receipt: baht(30000), submittedAt: at(-43, 15), submittedBy: STAFF, verifiedAt: at(-41, 10) },
      { requestId: 'pavilion-2', approved: baht(15000), paid: baht(15000), receipt: baht(15000), submittedAt: at(-28, 15), submittedBy: STAFF, verifiedAt: at(-26, 10) },
      { requestId: 'water-1', approved: baht(32000), paid: baht(32000), receipt: baht(32000), submittedAt: at(-6, 14, 10), submittedBy: STAFF, verifiedAt: at(-4, 9, 32) },
    ],
    notices: [
      { id: 'N1', uid: DONOR, projectId: 'water', at: at(-16, 18), icon: 'in', title: 'ได้รับเงินของคุณแล้ว', detail: '100 บาท เลขรายการ D-0148' },
      { id: 'N2', projectId: 'water', at: at(-11, 20), icon: 'vote', title: 'โหวตผ่านเกิน 60%', detail: 'ผู้บริจาคยินยอมให้ใช้เงินครั้งที่ 1' },
      { id: 'N3', projectId: 'water', at: at(-10, 10), icon: 'sign', title: 'กรรมการ 2 คนอนุมัติ', detail: 'หลังผลโหวตผ่าน' },
      { id: 'N4', projectId: 'water', at: at(-9, 11, 20), icon: 'out', title: 'โอนให้ผู้ขายแล้ว', detail: '32,000 บาท' },
      { id: 'N5', projectId: 'water', at: at(-6, 14, 10), icon: 'paper', title: 'ส่งหลักฐานแล้ว', detail: 'ใบเสร็จ 1 ใบ รูป 2 รูป' },
      { id: 'N6', projectId: 'water', at: at(-4, 9, 32), icon: 'check', title: 'ตรวจยอดผ่าน', detail: 'ใบเสร็จตรงกับเงินที่โอน' },
    ],
  };
}
