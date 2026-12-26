// กติกาว่าใครทำอะไรได้ เมื่อไร รวมไว้ที่เดียว ไม่ผูกกับหน้าจอหรือฐานข้อมูล
// ทุกคำสั่งรับโลกเดิม คืนโลกใหม่ ถ้าผิดกติกาจะโยน RuleError และไม่เปลี่ยนอะไรเลย
import { money } from './format';
import { parseEmail } from './key';
import { totals } from './ledger';
import { parsePhone } from './phone';
import type {
  ConsentMode, Donation, Evidence, LedgerEntry, Notice, Project, ProjectId, Refund, RefundReason, Report, Role, Satang, SpendRequest, Uid, User, VoteChoice,
} from './types';
import { isVotingOpen, tally } from './vote';

export const APPROVALS_NEEDED = 2;
export const VOTING_DAYS = 7;

export interface World {
  users: User[];
  projects: Project[];
  book: LedgerEntry[];
  donations: Donation[];
  refunds: Refund[];
  consent: Record<Uid, Record<ProjectId, ConsentMode>>;
  requests: SpendRequest[];
  evidence: Evidence[];
  notices: Notice[];
  reports: Report[];
}

export class RuleError extends Error {}
const must = (ok: unknown, message: string): void => {
  if (!ok) throw new RuleError(message);
};

function actor(w: World, uid: Uid | null, ...roles: Role[]): User {
  const u = w.users.find((x) => x.uid === uid);
  if (!u) throw new RuleError('กรุณาเปิดบุญของคุณก่อน');
  must(roles.includes(u.role), 'บัญชีของคุณทำรายการนี้ไม่ได้');
  return u;
}
function project(w: World, id: ProjectId): Project {
  const p = w.projects.find((x) => x.id === id);
  if (!p) throw new RuleError('ไม่พบงานบุญนี้');
  return p;
}
function request(w: World, id: string, status: SpendRequest['status']): SpendRequest {
  const r = w.requests.find((x) => x.id === id);
  if (!r) throw new RuleError('ไม่พบคำขอนี้');
  must(r.status === status, 'คำขอนี้ไม่ได้อยู่ในขั้นที่ทำรายการนี้ได้');
  return r;
}
const swap = (w: World, r: SpendRequest): SpendRequest[] => w.requests.map((x) => (x.id === r.id ? r : x));
const tell = (w: World, now: Date, n: Omit<Notice, 'id' | 'at'>): Notice[] => [
  ...w.notices,
  { ...n, id: `N${w.notices.length + 1}`, at: now.toISOString() },
];
const entryId = (w: World): string => `L${String(w.book.length + 1).padStart(2, '0')}`;
const isWhole = (n: Satang): boolean => Number.isSafeInteger(n) && n > 0;

export const isActive = (r: SpendRequest): boolean => r.status !== 'done' && r.status !== 'rejected';
export const balanceOf = (w: World, id: ProjectId): Satang => totals(w.book.filter((e) => e.projectId === id)).balance;

const isPending = (x: Refund): boolean => x.status === 'approving' || x.status === 'paying';
const pendingRefunds = (w: World, id: ProjectId): Satang => w.refunds.filter((x) => x.projectId === id && isPending(x)).reduce((a, x) => a + x.amount, 0);
/** เงินที่ใช้ได้จริง หักเงินที่กันไว้คืนแล้ว */
export const availableOf = (w: World, id: ProjectId): Satang => balanceOf(w, id) - pendingRefunds(w, id);
export const isRefunded = (w: World, donationId: string): boolean => w.refunds.some((x) => x.donationId === donationId && x.status === 'paid');
/** การบริจาคที่ยังไม่ได้คืนเงิน ใช้ตัดสินว่าใครมีสิทธิ์โหวต */
const gifts = (w: World, id: ProjectId): Donation[] => w.donations.filter((d) => d.projectId === id && !isRefunded(w, d.id));

/** งบที่ยังขอได้ของแต่ละรายการในแผน */
export function budgetLeft(w: World, p: Project, itemId: string): Satang {
  const item = p.budget.find((b) => b.id === itemId);
  if (!item) return 0;
  const used = w.requests.filter((r) => r.projectId === p.id && r.budgetItemId === itemId && r.status !== 'rejected').reduce((a, r) => a + r.amount, 0);
  return Math.max(0, item.amount - used);
}

export interface Contact {
  name: string;
  phone: string;
  email: string;
}
function contact(c: Contact): Contact {
  const name = c.name.trim();
  must(name.length >= 2, 'กรุณาใส่ชื่อ');
  const phone = parsePhone(c.phone);
  if (!phone) throw new RuleError('เบอร์มือถือต้องมี 10 ตัว ขึ้นต้นด้วย 06 08 หรือ 09');
  const email = c.email.trim() && parseEmail(c.email);
  if (email === null) throw new RuleError('อีเมลไม่ถูกต้อง ลองดูอีกครั้ง');
  return { name, phone, email };
}

/** เบอร์ซ้ำกันได้ เพราะไม่ได้ยืนยัน และไม่บอกว่าเบอร์นี้เคยใช้แล้ว เพื่อไม่ให้ใครใช้ตรวจว่าคนอื่นทำบุญไหม */
export function register(w: World, u: Contact & { uid: Uid; key: string }, accepted: boolean, now: Date): World {
  must(accepted, 'ต้องกดยินยอมให้เก็บชื่อและเบอร์ก่อน');
  must(!w.users.some((x) => x.uid === u.uid || x.key === u.key), 'สร้างบัญชีไม่สำเร็จ ลองใหม่อีกครั้ง');
  // คนที่เริ่มเองเป็นผู้บริจาคเสมอ บทบาทอื่นต้องให้ผู้ดูแลตั้งให้
  return { ...w, users: [...w.users, { ...contact(u), uid: u.uid, key: u.key, role: 'donor', edits: [], acceptedAt: now.toISOString() }] };
}

export function editContact(w: World, uid: Uid | null, c: Contact, now: Date): World {
  const u = actor(w, uid, 'donor', 'staff', 'board', 'auditor');
  const next = contact(c);
  const fields = ([['ชื่อ', 'name'], ['เบอร์', 'phone'], ['อีเมล', 'email']] as const).filter(([, k]) => next[k] !== u[k]).map(([label]) => label);
  if (fields.length === 0) return w;
  return {
    ...w,
    users: w.users.map((x) => (x.uid === u.uid ? { ...x, ...next, edits: [...x.edits, { at: now.toISOString(), fields }] } : x)),
    notices: tell(w, now, { projectId: null, uid: u.uid, icon: 'user', title: 'แก้ข้อมูลของคุณแล้ว', detail: `แก้${fields.join(' ')} ถ้าคุณไม่ได้แก้เอง โปรดแจ้งมูลนิธิ` }),
  };
}

export function donate(w: World, uid: Uid | null, a: { projectId: ProjectId; amount: Satang; consent: ConsentMode; payer?: string }, now: Date): World {
  const u = actor(w, uid, 'donor');
  const p = project(w, a.projectId);
  must(p.status === 'open', 'งานบุญนี้ปิดรับเงินแล้ว');
  must(isWhole(a.amount), 'จำนวนเงินไม่ถูกต้อง');
  const { received } = totals(w.book.filter((e) => e.projectId === p.id));
  must(a.amount <= p.goal - received, 'เงินเกินที่งานบุญนี้ต้องการ');
  const first = !gifts(w, p.id).some((d) => d.uid === u.uid);
  const before = first ? undefined : w.consent[u.uid]?.[p.id];
  const plan = Number(a.consent === 'plan') - Number(before === 'plan');
  const id = `D-${9000 + w.donations.length}`;
  const at = now.toISOString();
  return {
    ...w,
    projects: w.projects.map((x) => (x.id === p.id ? { ...x, donorCount: x.donorCount + Number(first), planDonors: x.planDonors + plan } : x)),
    donations: [...w.donations, { id, uid: u.uid, projectId: p.id, amount: a.amount, at, payer: a.payer ?? 'บัญชีธนาคารตัวอย่าง' }],
    consent: { ...w.consent, [u.uid]: { ...w.consent[u.uid], [p.id]: a.consent } },
    // ไม่ใส่ชื่อหรือเบอร์ในบัญชีที่ทุกคนเห็น
    book: [...w.book, { id: entryId(w), projectId: p.id, at, kind: 'donation', label: 'เงินบริจาคเข้า', detail: `เลขรายการ ${id}`, amount: a.amount }],
    notices: tell(w, now, { projectId: p.id, uid: u.uid, icon: 'in', title: 'ได้รับเงินของคุณแล้ว', detail: `${money(a.amount)} บาท เลขรายการ ${id}` }),
  };
}

export interface NewRequest {
  projectId: ProjectId;
  budgetItemId: string | null;
  purpose: string;
  amount: Satang;
  payee: string;
  documents: string;
}

export function createRequest(w: World, uid: Uid | null, a: NewRequest, now: Date): World {
  const u = actor(w, uid, 'staff');
  const p = project(w, a.projectId);
  must(p.status === 'open', 'งานบุญนี้ปิดแล้ว');
  must(!w.requests.some((r) => r.projectId === p.id && isActive(r)), 'ต้องทำคำขอเดิมให้เสร็จก่อน จึงขอใหม่ได้');
  must(a.purpose.trim() && a.payee.trim() && a.documents.trim(), 'กรุณากรอกให้ครบทุกช่อง');
  must(isWhole(a.amount), 'จำนวนเงินไม่ถูกต้อง');
  must(a.amount <= availableOf(w, p.id), 'เงินที่เหลืออยู่ไม่พอ');
  must(p.donorCount > 0, 'ยังไม่มีผู้ร่วมบุญ');
  const inPlan = a.budgetItemId !== null && a.amount <= budgetLeft(w, p, a.budgetItemId);
  const uids = [...new Set(gifts(w, p.id).map((d) => d.uid))];
  const round = w.requests.filter((r) => r.projectId === p.id).length + 1;
  const r: SpendRequest = {
    id: `${p.id}-${round}`, projectId: p.id, round, purpose: a.purpose.trim(), amount: a.amount, payee: a.payee.trim(), documents: a.documents.trim(),
    budgetItemId: a.budgetItemId, inPlan, closesAt: new Date(now.getTime() + VOTING_DAYS * 86_400_000).toISOString(), status: 'voting', createdBy: u.uid,
    eligible: p.donorCount, eligibleUids: uids,
    planYes: inPlan ? p.planDonors : 0,
    planUids: inPlan ? uids.filter((x) => w.consent[x]?.[p.id] === 'plan') : [],
    yes: 0, no: 0, votes: {}, approvals: [], note: '',
  };
  return {
    ...w,
    requests: [...w.requests, r],
    notices: tell(w, now, { projectId: p.id, icon: 'vote', title: `มูลนิธิขอใช้เงินครั้งที่ ${round}`, detail: `${money(a.amount)} บาท สำหรับ${r.purpose}` }),
  };
}

export function vote(w: World, uid: Uid | null, a: { requestId: string; choice: VoteChoice }, now: Date): World {
  const u = actor(w, uid, 'donor');
  const r = request(w, a.requestId, 'voting');
  must(isVotingOpen(r, now), 'ปิดโหวตแล้ว');
  must(r.eligibleUids.includes(u.uid), 'ตอบได้เฉพาะคนที่ร่วมบุญก่อนเปิดโหวต');
  if (r.votes[u.uid] === a.choice) return w;
  return {
    ...w,
    requests: swap(w, { ...r, votes: { ...r.votes, [u.uid]: a.choice } }),
    notices: tell(w, now, { projectId: r.projectId, uid: u.uid, icon: 'vote', title: `คุณโหวต${a.choice === 'yes' ? 'ยินยอม' : 'ไม่ยินยอม'}`, detail: `คำขอใช้เงินครั้งที่ ${r.round}` }),
  };
}

/** ปิดโหวตที่หมดเวลา ระบบทำเอง ไม่มีใครสั่งปิดก่อนเวลาได้ */
export function settle(w: World, now: Date): World {
  let out = w;
  for (const r of w.requests) {
    if (r.status !== 'voting' || isVotingOpen(r, now)) continue;
    const t = tally(r);
    out = {
      ...out,
      requests: swap(out, { ...r, status: t.passed ? 'approving' : 'rejected', note: t.passed ? '' : 'เสียงยินยอมไม่เกิน 60%' }),
      notices: tell(out, now, {
        projectId: r.projectId, icon: t.passed ? 'check' : 'flag',
        title: t.passed ? 'โหวตผ่าน' : 'โหวตไม่ผ่าน ไม่มีการใช้เงิน',
        detail: `ยินยอม ${t.yes} คน ต้องได้ ${t.needed} คน (คำขอครั้งที่ ${r.round})`,
      }),
    };
  }
  return out;
}

export function approve(w: World, uid: Uid | null, requestId: string, now: Date): World {
  const u = actor(w, uid, 'board');
  const r = request(w, requestId, 'approving');
  must(!r.approvals.includes(u.uid), 'คุณอนุมัติไปแล้ว ต้องให้กรรมการอีกคน');
  const approvals = [...r.approvals, u.uid];
  const full = approvals.length >= APPROVALS_NEEDED;
  return {
    ...w,
    requests: swap(w, { ...r, approvals, status: full ? 'paying' : 'approving' }),
    notices: tell(w, now, { projectId: r.projectId, icon: 'sign', title: full ? 'กรรมการอนุมัติครบแล้ว' : `กรรมการอนุมัติแล้ว ${approvals.length} จาก ${APPROVALS_NEEDED} คน`, detail: `คำขอใช้เงินครั้งที่ ${r.round}` }),
  };
}

export function reject(w: World, uid: Uid | null, a: { requestId: string; reason: string }, now: Date): World {
  actor(w, uid, 'board');
  const r = request(w, a.requestId, 'approving');
  must(a.reason.trim(), 'กรุณาบอกเหตุผล ผู้ร่วมบุญจะเห็นข้อความนี้');
  return {
    ...w,
    requests: swap(w, { ...r, status: 'rejected', note: a.reason.trim() }),
    notices: tell(w, now, { projectId: r.projectId, icon: 'flag', title: 'กรรมการไม่อนุมัติ ไม่มีการใช้เงิน', detail: a.reason.trim() }),
  };
}

export function recordPayment(w: World, uid: Uid | null, requestId: string, now: Date): World {
  actor(w, uid, 'staff');
  const r = request(w, requestId, 'paying');
  must(r.amount <= availableOf(w, r.projectId), 'เงินที่เหลืออยู่ไม่พอ');
  return {
    ...w,
    requests: swap(w, { ...r, status: 'evidence' }),
    book: [...w.book, { id: entryId(w), projectId: r.projectId, at: now.toISOString(), kind: 'payout', label: `จ่ายค่า${r.purpose}`, detail: `จ่ายให้${r.payee}`, amount: -r.amount, requestId: r.id }],
    notices: tell(w, now, { projectId: r.projectId, icon: 'out', title: 'โอนให้ผู้ขายแล้ว', detail: `${money(r.amount)} บาท ให้${r.payee}` }),
  };
}

export function submitEvidence(w: World, uid: Uid | null, a: { requestId: string; receipt: Satang }, now: Date): World {
  const u = actor(w, uid, 'staff');
  const r = request(w, a.requestId, 'evidence');
  must(isWhole(a.receipt), 'ยอดในใบเสร็จไม่ถูกต้อง');
  const ev: Evidence = { requestId: r.id, approved: r.amount, paid: r.amount, receipt: a.receipt, submittedAt: now.toISOString(), submittedBy: u.uid, verifiedAt: null };
  return {
    ...w,
    evidence: [...w.evidence.filter((e) => e.requestId !== r.id), ev],
    requests: swap(w, { ...r, status: 'checking', note: '' }),
    notices: tell(w, now, { projectId: r.projectId, icon: 'paper', title: 'ส่งใบเสร็จแล้ว รอตรวจ', detail: `ยอดในใบเสร็จ ${money(a.receipt)} บาท` }),
  };
}

export function verify(w: World, uid: Uid | null, requestId: string, now: Date): World {
  actor(w, uid, 'auditor');
  const r = request(w, requestId, 'checking');
  const ev = w.evidence.find((e) => e.requestId === r.id);
  must(ev, 'ยังไม่มีใบเสร็จ');
  must(ev!.approved === ev!.paid && ev!.paid === ev!.receipt, 'ยอดเงินไม่ตรงกัน ต้องส่งกลับให้แก้');
  return {
    ...w,
    evidence: w.evidence.map((e) => (e.requestId === r.id ? { ...e, verifiedAt: now.toISOString() } : e)),
    requests: swap(w, { ...r, status: 'done' }),
    notices: tell(w, now, { projectId: r.projectId, icon: 'check', title: 'ตรวจยอดผ่าน', detail: 'ใบเสร็จตรงกับเงินที่โอน' }),
  };
}

export function sendBack(w: World, uid: Uid | null, a: { requestId: string; reason: string }, now: Date): World {
  actor(w, uid, 'auditor');
  const r = request(w, a.requestId, 'checking');
  must(a.reason.trim(), 'กรุณาบอกว่าต้องแก้อะไร');
  return {
    ...w,
    requests: swap(w, { ...r, status: 'evidence', note: a.reason.trim() }),
    notices: tell(w, now, { projectId: r.projectId, icon: 'flag', title: 'ผู้ตรวจสอบส่งใบเสร็จกลับ', detail: a.reason.trim() }),
  };
}

export function report(w: World, uid: Uid | null, a: { requestId: string; text: string }, now: Date): World {
  const u = actor(w, uid, 'donor', 'staff', 'board', 'auditor');
  const r = w.requests.find((x) => x.id === a.requestId);
  if (!r) throw new RuleError('ไม่พบคำขอนี้');
  must(a.text.trim(), 'กรุณาพิมพ์สิ่งที่พบ');
  return {
    ...w,
    reports: [...w.reports, { requestId: r.id, uid: u.uid, text: a.text.trim().slice(0, 500), at: now.toISOString() }],
    notices: tell(w, now, { projectId: r.projectId, uid: u.uid, icon: 'flag', title: 'รับเรื่องที่คุณแจ้งแล้ว', detail: `การใช้เงินครั้งที่ ${r.round}` }),
  };
}

/** เหตุผลที่ขอเงินคืนไม่ได้ หรือ null ถ้าขอได้ */
export function refundBlock(w: World, d: Donation): string | null {
  if (w.refunds.some((x) => x.donationId === d.id && (isPending(x) || x.status === 'paid'))) return 'รายการนี้ขอเงินคืนไปแล้ว';
  if (w.book.some((e) => e.projectId === d.projectId && e.kind === 'payout' && e.at > d.at)) return 'เงินถูกใช้กับงานบุญไปแล้ว ตามที่ผู้ร่วมบุญโหวตผ่าน';
  const held = w.requests.filter((r) => r.projectId === d.projectId && ['voting', 'approving', 'paying'].includes(r.status)).reduce((a, r) => a + r.amount, 0);
  if (d.amount > availableOf(w, d.projectId) - held) return 'เงินที่เหลือถูกกันไว้สำหรับคำขอใช้เงินที่กำลังดำเนินการ';
  return null;
}

function refund(w: World, id: string, status: Refund['status']): Refund {
  const x = w.refunds.find((r) => r.id === id);
  if (!x) throw new RuleError('ไม่พบคำขอคืนเงินนี้');
  must(x.status === status, 'คำขอนี้ไม่ได้อยู่ในขั้นที่ทำรายการนี้ได้');
  return x;
}
const swapRefund = (w: World, x: Refund): Refund[] => w.refunds.map((r) => (r.id === x.id ? x : r));

export function askRefund(w: World, uid: Uid | null, a: { donationId: string; reason: RefundReason }, now: Date): World {
  const u = actor(w, uid, 'donor');
  const d = w.donations.find((x) => x.id === a.donationId && x.uid === u.uid);
  if (!d) throw new RuleError('ไม่พบรายการบริจาคนี้');
  const block = refundBlock(w, d);
  must(!block, block ?? '');
  const x: Refund = { id: `R-${w.refunds.length + 1}`, donationId: d.id, projectId: d.projectId, uid: u.uid, amount: d.amount, reason: a.reason, payTo: d.payer, status: 'approving', approvals: [], note: '', at: now.toISOString() };
  return { ...w, refunds: [...w.refunds, x], notices: tell(w, now, { projectId: d.projectId, uid: u.uid, icon: 'vote', title: 'รับคำขอคืนเงินแล้ว', detail: `${money(d.amount)} บาท รอกรรมการ ${APPROVALS_NEEDED} คนอนุมัติ` }) };
}

export function cancelRefund(w: World, uid: Uid | null, id: string, now: Date): World {
  const u = actor(w, uid, 'donor');
  const x = refund(w, id, 'approving');
  must(x.uid === u.uid, 'ไม่พบคำขอคืนเงินนี้');
  return { ...w, refunds: swapRefund(w, { ...x, status: 'cancelled' }), notices: tell(w, now, { projectId: x.projectId, uid: u.uid, icon: 'check', title: 'ยกเลิกคำขอคืนเงินแล้ว', detail: 'เงินของคุณยังอยู่กับงานบุญ' }) };
}

export function approveRefund(w: World, uid: Uid | null, id: string, now: Date): World {
  const u = actor(w, uid, 'board');
  const x = refund(w, id, 'approving');
  must(!x.approvals.includes(u.uid), 'คุณอนุมัติไปแล้ว ต้องให้กรรมการอีกคน');
  const approvals = [...x.approvals, u.uid];
  const full = approvals.length >= APPROVALS_NEEDED;
  return {
    ...w,
    refunds: swapRefund(w, { ...x, approvals, status: full ? 'paying' : 'approving' }),
    notices: tell(w, now, { projectId: x.projectId, uid: x.uid, icon: 'sign', title: full ? 'อนุมัติคืนเงินแล้ว รอโอน' : `กรรมการอนุมัติคืนเงิน ${approvals.length} จาก ${APPROVALS_NEEDED} คน`, detail: `${money(x.amount)} บาท` }),
  };
}

export function rejectRefund(w: World, uid: Uid | null, a: { id: string; reason: string }, now: Date): World {
  actor(w, uid, 'board');
  const x = refund(w, a.id, 'approving');
  must(a.reason.trim(), 'กรุณาบอกเหตุผล ผู้ขอจะเห็นข้อความนี้');
  return { ...w, refunds: swapRefund(w, { ...x, status: 'rejected', note: a.reason.trim() }), notices: tell(w, now, { projectId: x.projectId, uid: x.uid, icon: 'flag', title: 'คืนเงินไม่ได้', detail: a.reason.trim() }) };
}

export function payRefund(w: World, uid: Uid | null, id: string, now: Date): World {
  actor(w, uid, 'staff');
  const x = refund(w, id, 'paying');
  must(x.amount <= balanceOf(w, x.projectId), 'เงินที่เหลืออยู่ไม่พอ');
  let out: World = {
    ...w,
    refunds: swapRefund(w, { ...x, status: 'paid' }),
    // เพิ่มบรรทัดใหม่ ไม่ลบบรรทัดเดิม
    book: [...w.book, { id: entryId(w), projectId: x.projectId, at: now.toISOString(), kind: 'refund', label: 'คืนเงินบริจาค', detail: `เลขรายการ ${x.donationId}`, amount: -x.amount }],
    notices: tell(w, now, { projectId: x.projectId, uid: x.uid, icon: 'in', title: 'โอนเงินคืนแล้ว', detail: `${money(x.amount)} บาท เข้า${x.payTo}` }),
  };
  if (gifts(out, x.projectId).some((d) => d.uid === x.uid)) return out;

  // ได้เงินคืนครบแล้ว จึงไม่ใช่ผู้ร่วมบุญของงานนี้ และเสียงที่ยังนับอยู่ต้องถูกตัดออก
  const { [x.projectId]: mode, ...rest } = out.consent[x.uid] ?? {};
  out = {
    ...out,
    consent: { ...out.consent, [x.uid]: rest },
    projects: out.projects.map((p) => (p.id === x.projectId ? { ...p, donorCount: p.donorCount - 1, planDonors: p.planDonors - Number(mode === 'plan') } : p)),
    requests: out.requests.map((r) => {
      if (r.projectId !== x.projectId || r.status !== 'voting' || !r.eligibleUids.includes(x.uid)) return r;
      const { [x.uid]: _gone, ...votes } = r.votes;
      const others = (list: Uid[]) => list.filter((y) => y !== x.uid);
      return { ...r, eligible: r.eligible - 1, eligibleUids: others(r.eligibleUids), planYes: r.planYes - Number(r.planUids.includes(x.uid)), planUids: others(r.planUids), votes };
    }),
  };
  return out;
}
