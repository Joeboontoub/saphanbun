import type { SpendRequest } from './types';

export interface Tally {
  eligible: number;
  plan: number;
  pressed: number;
  yes: number;
  no: number;
  waiting: number;
  percent: number;
  needed: number;
  missing: number;
  passed: boolean;
}

/** จำนวนเสียงน้อยที่สุดที่ "เกิน" 60% ของผู้มีสิทธิ์ทั้งหมด (60% พอดีถือว่าไม่ผ่าน) */
export function votesNeeded(eligible: number): number {
  return Math.floor((eligible * 60) / 100) + 1;
}

export type Ballot = Pick<SpendRequest, 'eligible' | 'planYes' | 'planUids' | 'yes' | 'no' | 'votes'>;

/**
 * นับคะแนน คนที่ยังไม่โหวตไม่นับว่ายินยอม แต่ยังอยู่ในฐานผู้มีสิทธิ์
 * คนที่ยินยอมตามแผนแล้วกดโหวตเอง ให้ใช้เสียงที่กดแทน จึงไม่ถูกนับสองครั้ง
 */
export function tally(r: Ballot): Tally {
  const cast = Object.entries(r.votes);
  const plan = r.planYes - cast.filter(([uid]) => r.planUids.includes(uid)).length;
  const pressed = r.yes + cast.filter(([, v]) => v === 'yes').length;
  const no = r.no + cast.filter(([, v]) => v === 'no').length;
  const yes = plan + pressed;
  if (yes + no > r.eligible) throw new Error('จำนวนเสียงมากกว่าผู้มีสิทธิ์');
  const needed = votesNeeded(r.eligible);
  return {
    eligible: r.eligible,
    plan,
    pressed,
    yes,
    no,
    waiting: r.eligible - yes - no,
    percent: r.eligible === 0 ? 0 : (yes / r.eligible) * 100,
    needed,
    missing: Math.max(0, needed - yes),
    passed: r.eligible > 0 && yes >= needed,
  };
}

export function isVotingOpen(r: Pick<SpendRequest, 'status' | 'closesAt'>, now: Date): boolean {
  return r.status === 'voting' && now.getTime() < new Date(r.closesAt).getTime();
}
