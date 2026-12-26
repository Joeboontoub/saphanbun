import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from '../App';
import { Icon } from '../components/Icon';
import { TopBar } from '../components/Layout';
import { RequireUser } from '../components/RequireUser';
import { Row, Section } from '../components/Section';
import * as flow from '../domain/flow';
import { longDate, money } from '../domain/format';
import type { RefundReason, RefundStatus, User } from '../domain/types';
import { useStore } from '../state/store';

export const REASONS: Record<RefundReason, string> = { wrong: 'โอนผิดจำนวนหรือผิดงานบุญ', twice: 'โอนซ้ำ', other: 'เหตุผลอื่น' };
const STEPS: { status: RefundStatus; now: string; past: string }[] = [
  { status: 'approving', now: 'รอกรรมการ 2 คนอนุมัติ', past: 'กรรมการ 2 คนอนุมัติ' },
  { status: 'paying', now: 'รอเจ้าหน้าที่โอนคืน', past: 'โอนเงินคืนแล้ว' },
];

export const RefundPage = () => <RequireUser>{(me) => <Refund me={me} />}</RequireUser>;

function Refund({ me }: { me: User }) {
  const { id = '' } = useParams();
  const { state, run } = useStore();
  const [reason, setReason] = useState<RefundReason | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const d = state.donations.find((x) => x.id === id && x.uid === me.uid);
  const p = state.projects.find((x) => x.id === d?.projectId);
  if (!d || !p) return <NotFound />;
  const last = state.refunds.filter((x) => x.donationId === d.id).at(-1);
  const active = last && last.status !== 'cancelled' && last.status !== 'rejected' ? last : undefined;
  const block = flow.refundBlock(state, d);
  const step = STEPS.findIndex((s) => s.status === active?.status);
  const go = async (c: Parameters<typeof run>[0]) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await run(c);
      setAsking(false);
    } catch (e) {
      setError(e instanceof flow.RuleError ? e.message : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <TopBar title="ขอเงินคืน" back="/mine" />
      <main className="page">
        <Section title="รายการที่คุณทำบุญ">
          <div className="ask"><span>จำนวนเงิน</span><strong>{money(d.amount)} บาท</strong></div>
          <dl className="facts">
            <Row label="งานบุญ" value={p.title} />
            <Row label="วันที่" value={longDate(d.at)} />
            <Row label="เลขรายการ" value={d.id} />
          </dl>
        </Section>
        <Section title="เงินจะคืนไปที่ไหน">
          <p className="answer"><b>{d.payer}</b><br />คืนเข้าบัญชีเดิมที่โอนมาเท่านั้น เปลี่ยนไม่ได้ เพื่อกันคนอื่นรับเงินแทน</p>
        </Section>
        {active ? (
          <Section title="ตอนนี้ถึงขั้นไหนแล้ว">
            <ol className="track">
              {STEPS.map((s, i) => {
                const at = active.status === 'paid' || i < step ? 'past' : i === step ? 'now' : 'next';
                return <li key={s.status} className={at}><span>{at === 'past' ? <Icon name="check" size={22} weight={3} /> : i + 1}</span><b>{at === 'past' ? s.past : s.now}{at === 'now' && <em>ตอนนี้</em>}</b></li>;
              })}
            </ol>
            {active.status === 'approving' && <button className="btn vote wide" disabled={busy} onClick={() => void go((w, u, n) => flow.cancelRefund(w, u, active.id, n))}>ยกเลิกคำขอ เก็บเงินไว้ทำบุญต่อ</button>}
          </Section>
        ) : block ? (
          <Section title="ขอเงินคืนได้ไหม">
            <p className="answer"><b>รายการนี้ขอเงินคืนไม่ได้</b><br />{block}</p>
            <Link className="btn navy wide" to={`/project/${p.id}`}>ดูว่าเงินไปไหน</Link>
          </Section>
        ) : (
          <Section title="ขอคืนเพราะอะไร">
            {last?.status === 'rejected' && <p className="minus"><b>ครั้งก่อนกรรมการไม่อนุมัติ: {last.note}</b></p>}
            {(Object.keys(REASONS) as RefundReason[]).map((k) => (
              <button key={k} className="choice" aria-pressed={reason === k} onClick={() => setReason(k)}>
                <span className="radio">{reason === k && <Icon name="check" size={22} weight={3} />}</span><span><b>{REASONS[k]}</b></span>
              </button>
            ))}
            <p className="hint">เมื่อได้เงินคืนครบทุกรายการของงานบุญนี้ คุณจะไม่มีสิทธิ์โหวตในงานนี้</p>
            {asking && reason ? (
              <div className="stack">
                <p><b>ยืนยันขอเงินคืน {money(d.amount)} บาท ใช่ไหม</b></p>
                <button className="btn navy wide" disabled={busy} onClick={() => void go((w, u, n) => flow.askRefund(w, u, { donationId: d.id, reason }, n))}>ใช่ ขอเงินคืน</button>
                <button className="btn vote wide" onClick={() => setAsking(false)}>ไม่ขอคืน</button>
              </div>
            ) : (
              <button className="btn gold wide" disabled={!reason} onClick={() => setAsking(true)}>{reason ? 'ขอเงินคืน' : 'เลือกเหตุผลก่อน'}</button>
            )}
          </Section>
        )}
        <p className="minus" role="alert">{error && <b>{error}</b>}</p>
      </main>
    </>
  );
}
