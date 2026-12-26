// จำนวนเงินทุกช่องเก็บเป็น "สตางค์" จำนวนเต็ม เพื่อไม่ให้ทศนิยมคลาดเคลื่อน
export type Satang = number;
export type ProjectId = string;
export type Uid = string;

/** ผู้บริจาค เจ้าหน้าที่ กรรมการ ผู้ตรวจสอบ หนึ่งบัญชีมีบทบาทเดียว */
export type Role = 'donor' | 'staff' | 'board' | 'auditor';

export interface User {
  uid: Uid;
  /** รูปแบบ 0812345678 */
  phone: string;
  name: string;
  role: Role;
  /** เวลาที่ยินยอมให้เก็บชื่อและเบอร์ */
  acceptedAt: string;
}

/** วิธียินยอมที่ผู้บริจาคเลือกเอง: ตามงบที่ประกาศ หรือโหวตเองทุกครั้ง */
export type ConsentMode = 'plan' | 'self';
export type VoteChoice = 'yes' | 'no';

export interface BudgetItem {
  id: string;
  name: string;
  amount: Satang;
}

export interface Project {
  id: ProjectId;
  title: string;
  art: 'island' | 'boat' | 'pavilion';
  goal: Satang;
  donorCount: number;
  /** จำนวนผู้บริจาคที่เลือกยินยอมตามแผน */
  planDonors: number;
  status: 'open' | 'closed';
  budget: BudgetItem[];
}

export interface Donation {
  id: string;
  uid: Uid;
  projectId: ProjectId;
  amount: Satang;
  at: string;
}

/** หนึ่งบรรทัดในสมุดบัญชี เงินเข้าเป็นบวก เงินออกเป็นลบ */
export interface LedgerEntry {
  id: string;
  projectId: ProjectId;
  at: string;
  kind: 'donation' | 'payout';
  label: string;
  detail: string;
  amount: Satang;
  requestId?: string;
}

/** บรรทัดบัญชีที่ผูกรหัสต่อจากบรรทัดก่อนหน้าแล้ว */
export interface SealedEntry extends LedgerEntry {
  prevHash: string;
  hash: string;
}

/** ลำดับ: โหวต → กรรมการอนุมัติ → โอนเงิน → ส่งใบเสร็จ → ตรวจ → เสร็จ */
export type RequestStatus = 'voting' | 'approving' | 'paying' | 'evidence' | 'checking' | 'done' | 'rejected';

export interface SpendRequest {
  id: string;
  projectId: ProjectId;
  round: number;
  purpose: string;
  amount: Satang;
  payee: string;
  documents: string;
  budgetItemId: string | null;
  inPlan: boolean;
  closesAt: string;
  status: RequestStatus;
  createdBy: Uid;
  /** จำนวนผู้มีสิทธิ์ ตรึงไว้ตอนเปิดโหวต */
  eligible: number;
  eligibleUids: Uid[];
  /** ยินยอมล่วงหน้าตามแผน ตรึงไว้ตอนเปิดโหวต (รวมคนใน planUids) */
  planYes: number;
  planUids: Uid[];
  /** เสียงของผู้บริจาคสมมติที่ไม่มีบัญชีในรุ่นทดลอง */
  yes: number;
  no: number;
  /** เสียงของบัญชีจริง คนละหนึ่งเสียง */
  votes: Record<Uid, VoteChoice>;
  approvals: Uid[];
  note: string;
}

export interface Evidence {
  requestId: string;
  approved: Satang;
  paid: Satang;
  receipt: Satang;
  submittedAt: string;
  submittedBy: Uid;
  verifiedAt: string | null;
}

export type NoticeIcon = 'in' | 'out' | 'vote' | 'sign' | 'paper' | 'check' | 'flag';
export interface Notice {
  id: string;
  projectId: ProjectId;
  /** ถ้ามี แปลว่าแจ้งเฉพาะคนนี้ */
  uid?: Uid;
  at: string;
  icon: NoticeIcon;
  title: string;
  detail: string;
}

export interface Report {
  requestId: string;
  uid: Uid;
  text: string;
  at: string;
}
