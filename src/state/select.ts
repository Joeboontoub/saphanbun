import { isActive } from '../domain/flow';
import { totals } from '../domain/ledger';
import type { Notice, ProjectId, Refund, SpendRequest, User } from '../domain/types';
import { isVotingOpen } from '../domain/vote';
import type { AppState } from './store';

export const entriesOf = (s: AppState, id: ProjectId) => s.book.filter((e) => e.projectId === id);
export const totalsOf = (s: AppState, id: ProjectId) => totals(entriesOf(s, id));
export const activeRequest = (s: AppState, id: ProjectId): SpendRequest | undefined =>
  s.requests.find((r) => r.projectId === id && isActive(r));

/** คำขอที่รอเสียงของฉัน ไม่รวมที่ฉันยินยอมตามแผนไว้แล้ว */
export const waitingForMe = (s: AppState, me: User | null): SpendRequest[] =>
  me?.role !== 'donor'
    ? []
    : s.requests.filter((r) => isVotingOpen(r, new Date()) && r.eligibleUids.includes(me.uid) && !r.planUids.includes(me.uid) && !r.votes[me.uid]);

/** งานที่รอบทบาทนี้ทำ */
export const tasksFor = (s: AppState, me: User | null): SpendRequest[] =>
  s.requests.filter((r) =>
    me?.role === 'staff' ? r.status === 'paying' || r.status === 'evidence'
    : me?.role === 'board' ? r.status === 'approving' && !r.approvals.includes(me.uid)
    : me?.role === 'auditor' ? r.status === 'checking'
    : false,
  );

/** คำขอคืนเงินที่รอบทบาทนี้ทำ */
export const refundsFor = (s: AppState, me: User | null): Refund[] =>
  s.refunds.filter((x) => (me?.role === 'board' ? x.status === 'approving' && !x.approvals.includes(me.uid) : me?.role === 'staff' ? x.status === 'paying' : false));

/** ผู้ร่วมบุญเห็นเรื่องของงานบุญที่ตัวเองช่วย คนของมูลนิธิเห็นทุกงาน */
export const noticesFor = (s: AppState, me: User | null): Notice[] =>
  !me ? [] : s.notices.filter((n) =>
    n.uid ? n.uid === me.uid : me.role !== 'donor' || s.donations.some((d) => d.uid === me.uid && d.projectId === n.projectId),
  );
export const unread = (s: AppState, me: User | null): number =>
  me ? noticesFor(s, me).filter((n) => n.at > (s.readAt[me.uid] ?? me.acceptedAt)).length : 0;
